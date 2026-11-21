import { Router } from "express";
import { z } from "zod";
import {
  CreateHostelSchema,
  CreateInquirySchema,
  CreateReportSchema,
  CreateReviewSchema,
  HostelSearchQuerySchema,
  ALLOWED_IMAGE_MIMES,
  MAX_HOSTEL_IMAGE_BYTES,
  NearbyQuerySchema,
  ReorderHostelImagesSchema,
  UpdateHostelImageSchema,
  UpdateHostelSchema,
} from "@hostel-hub/shared";
import { getAuth, requireAuth } from "../auth/auth.middleware.js";
import { ok, validate } from "../../shared/http.js";
import * as hostelService from "./hostel.service.js";
import { prisma } from "../../infrastructure/prisma.js";
import { AppError } from "../../shared/http.js";
import { invalidateCity } from "../../infrastructure/cache/cache-port.js";
import multer from "multer";
import * as imageService from "./hostel-images.service.js";
import { recalculateHostelRating } from "./hostel.service.js";
import { decideReviewSubmission } from "./review-policy.js";
import { reviewLimiter } from "../../shared/rate-limits.js";

const ALLOWED_IMAGE_TYPES = new Set<string>(ALLOWED_IMAGE_MIMES);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_HOSTEL_IMAGE_BYTES, files: 12 },
  // Uploads are served from the static /uploads mount, so only accept raster
  // image types. SVG is excluded because it can carry markup.
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_IMAGE_TYPES.has(file.mimetype)) {
      cb(new AppError(400, "UNSUPPORTED_IMAGE_TYPE", "Upload a JPEG, PNG or WebP image"));
      return;
    }
    cb(null, true);
  },
});

export const hostelsPublicRouter = Router();
export const hostelsOwnerRouter = Router();

hostelsPublicRouter.get(
  "/nearby",
  validate({ query: NearbyQuerySchema }),
  async (req, res, next) => {
    try {
      const data = await hostelService.listNearby(res.locals.query);
      return ok(res, data.items, 200, { pagination: data.pagination });
    } catch (error) {
      next(error);
    }
  },
);

hostelsPublicRouter.get(
  "/",
  validate({ query: HostelSearchQuerySchema }),
  async (req, res, next) => {
    try {
      const data = await hostelService.listHostels(res.locals.query);
      return ok(res, data.items, 200, { pagination: data.pagination });
    } catch (error) {
      next(error);
    }
  },
);

hostelsPublicRouter.get(
  "/:id",
  validate({ params: z.object({ id: z.coerce.number().int().positive() }) }),
  async (req, res, next) => {
    try {
      const data = await hostelService.getHostel(res.locals.params.id);
      const sessionId = String(req.headers["x-session-id"] ?? "anonymous");
      await prisma.pageview.create({
        data: {
          hostelId: data.id,
          eventType: "view",
          userSessionId: sessionId.slice(0, 128),
        },
      });
      return ok(res, data);
    } catch (error) {
      next(error);
    }
  },
);

hostelsPublicRouter.post(
  "/:id/reviews",
  reviewLimiter,
  validate({
    params: z.object({ id: z.coerce.number().int().positive() }),
    body: CreateReviewSchema,
  }),
  async (req, res, next) => {
    try {
      const hostelId = res.locals.params.id;
      const hostel = await prisma.hostel.findUnique({ where: { id: hostelId } });
      if (!hostel || !hostel.isActive) throw new AppError(404, "HOSTEL_NOT_FOUND", "Hostel not found");

      const authorEmail = req.body.authorEmail.toLowerCase();
      const prior = await prisma.review.findFirst({
        where: { hostelId, authorEmail },
        orderBy: { createdAt: "desc" },
        select: { id: true, isApproved: true, createdAt: true },
      });
      const decision = decideReviewSubmission(prior, new Date());
      if (decision.action === "reject") {
        throw new AppError(409, "REVIEW_ALREADY_SUBMITTED", decision.message);
      }

      // New and edited reviews always wait for a moderator. The hostel's rating
      // is only recalculated when one is approved (admin.routes.ts), so a burst
      // of fake reviews cannot move the public score.
      const data = {
        rating: req.body.rating,
        comment: req.body.comment,
        authorName: req.body.authorName,
        isApproved: false,
      };
      const review =
        decision.action === "replace"
          ? await prisma.review.update({ where: { id: decision.reviewId }, data })
          : await prisma.review.create({ data: { ...data, hostelId, authorEmail } });

      if (decision.action === "replace" && prior?.isApproved) {
        await recalculateHostelRating(hostelId);
        await invalidateCity(hostel.cityId);
      }

      return ok(res, { id: review.id, status: "pending" }, 201);
    } catch (error) {
      next(error);
    }
  },
);

hostelsPublicRouter.post(
  "/:id/inquiries",
  validate({
    params: z.object({ id: z.coerce.number().int().positive() }),
    body: CreateInquirySchema,
  }),
  async (req, res, next) => {
    try {
      const hostelId = res.locals.params.id;
      const hostel = await prisma.hostel.findUnique({ where: { id: hostelId } });
      if (!hostel || !hostel.isActive) throw new AppError(404, "HOSTEL_NOT_FOUND", "Hostel not found");

      const inquiry = await prisma.inquiry.create({
        data: {
          hostelId,
          channel: req.body.channel,
          sessionId: req.body.sessionId,
          message: req.body.message,
        },
      });
      return ok(res, { id: inquiry.id }, 201);
    } catch (error) {
      next(error);
    }
  },
);

hostelsPublicRouter.post(
  "/:id/reports",
  validate({
    params: z.object({ id: z.coerce.number().int().positive() }),
    body: CreateReportSchema,
  }),
  async (req, res, next) => {
    try {
      const hostelId = res.locals.params.id;
      const hostel = await prisma.hostel.findUnique({ where: { id: hostelId } });
      if (!hostel) throw new AppError(404, "HOSTEL_NOT_FOUND", "Hostel not found");

      const report = await prisma.report.create({
        data: {
          hostelId,
          reason: req.body.reason,
          note: req.body.note,
          sessionId: req.body.sessionId,
        },
      });

      // Count distinct reporters, not raw rows — otherwise one session can
      // unpublish any listing by submitting five reports.
      const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
      const reporters = await prisma.report.findMany({
        where: { hostelId, createdAt: { gte: since } },
        distinct: ["sessionId"],
        select: { sessionId: true },
      });
      const recent = reporters.length;
      if (recent >= 5) {
        await prisma.hostel.update({
          where: { id: hostelId },
          data: { isActive: false },
        });
      }

      await invalidateCity(hostel.cityId);

      return ok(res, { id: report.id }, 201);
    } catch (error) {
      next(error);
    }
  },
);

hostelsOwnerRouter.use(requireAuth);

hostelsOwnerRouter.get("/", async (req, res, next) => {
  try {
    const auth = getAuth(req);
    const data = await hostelService.listOwnerHostels(auth.ownerId);
    return ok(res, data);
  } catch (error) {
    next(error);
  }
});

hostelsOwnerRouter.get(
  "/:id",
  validate({ params: z.object({ id: z.coerce.number().int().positive() }) }),
  async (req, res, next) => {
    try {
      const auth = getAuth(req);
      const data = await hostelService.getOwnerHostel(
        auth.ownerId,
        res.locals.params.id,
        auth.role === "admin",
      );
      return ok(res, data);
    } catch (error) {
      next(error);
    }
  },
);

hostelsOwnerRouter.post(
  "/",
  validate({ body: CreateHostelSchema }),
  async (req, res, next) => {
    try {
      const auth = getAuth(req);
      const data = await hostelService.createHostel(auth.ownerId, req.body);
      return ok(res, data, 201);
    } catch (error) {
      next(error);
    }
  },
);

hostelsOwnerRouter.patch(
  "/:id",
  validate({
    params: z.object({ id: z.coerce.number().int().positive() }),
    body: UpdateHostelSchema,
  }),
  async (req, res, next) => {
    try {
      const auth = getAuth(req);
      const data = await hostelService.updateHostel(
        auth.ownerId,
        res.locals.params.id,
        req.body,
        auth.role === "admin",
      );
      return ok(res, data);
    } catch (error) {
      next(error);
    }
  },
);

hostelsOwnerRouter.post(
  "/:id/images",
  validate({ params: z.object({ id: z.coerce.number().int().positive() }) }),
  upload.fields([{ name: "images", maxCount: 12 }, { name: "image", maxCount: 1 }]),
  async (req, res, next) => {
    try {
      const auth = getAuth(req);
      const hostelId = res.locals.params.id;
      const fields = req.files as Record<string, Express.Multer.File[]> | undefined;
      const files = [...(fields?.images ?? []), ...(fields?.image ?? [])];
      if (!files.length) throw new AppError(400, "NO_FILE", "At least one photo is required");
      const images = await imageService.uploadImages(
        { ownerId: auth.ownerId, isAdmin: auth.role === "admin" },
        hostelId,
        files,
        typeof req.body.altText === "string" ? req.body.altText : undefined,
      );
      return ok(res, images, 201);
    } catch (error) {
      next(error);
    }
  },
);

hostelsOwnerRouter.get(
  "/:id/images",
  validate({ params: z.object({ id: z.coerce.number().int().positive() }) }),
  async (req, res, next) => {
    try {
      const auth = getAuth(req);
      return ok(res, await imageService.listImages(
        { ownerId: auth.ownerId, isAdmin: auth.role === "admin" },
        res.locals.params.id,
      ));
    } catch (error) {
      next(error);
    }
  },
);

hostelsOwnerRouter.patch(
  "/:id/images/reorder",
  validate({
    params: z.object({ id: z.coerce.number().int().positive() }),
    body: ReorderHostelImagesSchema,
  }),
  async (req, res, next) => {
    try {
      const auth = getAuth(req);
      return ok(res, await imageService.reorderImages(
        { ownerId: auth.ownerId, isAdmin: auth.role === "admin" },
        res.locals.params.id,
        req.body.imageIds,
      ));
    } catch (error) {
      next(error);
    }
  },
);

hostelsOwnerRouter.post(
  "/:id/images/:imageId/primary",
  validate({ params: z.object({
    id: z.coerce.number().int().positive(),
    imageId: z.coerce.number().int().positive(),
  }) }),
  async (req, res, next) => {
    try {
      const auth = getAuth(req);
      return ok(res, await imageService.setPrimary(
        { ownerId: auth.ownerId, isAdmin: auth.role === "admin" },
        res.locals.params.id,
        res.locals.params.imageId,
      ));
    } catch (error) {
      next(error);
    }
  },
);

hostelsOwnerRouter.patch(
  "/:id/images/:imageId",
  validate({
    params: z.object({
      id: z.coerce.number().int().positive(),
      imageId: z.coerce.number().int().positive(),
    }),
    body: UpdateHostelImageSchema,
  }),
  async (req, res, next) => {
    try {
      const auth = getAuth(req);
      return ok(res, await imageService.updateImage(
        { ownerId: auth.ownerId, isAdmin: auth.role === "admin" },
        res.locals.params.id,
        res.locals.params.imageId,
        req.body.altText,
      ));
    } catch (error) {
      next(error);
    }
  },
);

hostelsOwnerRouter.delete(
  "/:id/images/:imageId",
  validate({ params: z.object({
    id: z.coerce.number().int().positive(),
    imageId: z.coerce.number().int().positive(),
  }) }),
  async (req, res, next) => {
    try {
      const auth = getAuth(req);
      return ok(res, await imageService.deleteImage(
        { ownerId: auth.ownerId, isAdmin: auth.role === "admin" },
        res.locals.params.id,
        res.locals.params.imageId,
      ));
    } catch (error) {
      next(error);
    }
  },
);
