import { Router } from "express";
import { z } from "zod";
import {
  CreateHostelSchema,
  CreateInquirySchema,
  CreateReportSchema,
  CreateReviewSchema,
  HostelSearchQuerySchema,
  NearbyQuerySchema,
  UpdateHostelSchema,
} from "@hostel-hub/shared";
import { getAuth, requireAuth } from "../auth/auth.middleware.js";
import { ok, validate } from "../../shared/http.js";
import * as hostelService from "./hostel.service.js";
import { prisma } from "../../infrastructure/prisma.js";
import { AppError } from "../../shared/http.js";
import { storage } from "../../infrastructure/storage/storage-port.js";
import multer from "multer";

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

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
  validate({
    params: z.object({ id: z.coerce.number().int().positive() }),
    body: CreateReviewSchema,
  }),
  async (req, res, next) => {
    try {
      const hostelId = res.locals.params.id;
      const hostel = await prisma.hostel.findUnique({
        where: { id: hostelId },
        include: { city: true },
      });
      if (!hostel || !hostel.isActive) throw new AppError(404, "HOSTEL_NOT_FOUND", "Hostel not found");

      const review = await prisma.review.create({
        data: {
          hostelId,
          rating: req.body.rating,
          comment: req.body.comment,
          authorName: req.body.authorName,
          authorEmail: req.body.authorEmail.toLowerCase(),
        },
      });

      const agg = await prisma.review.aggregate({
        where: { hostelId, isApproved: true },
        _avg: { rating: true },
        _count: true,
      });

      await prisma.hostel.update({
        where: { id: hostelId },
        data: {
          rating: agg._avg.rating ?? 0,
          totalReviews: agg._count,
        },
      });

      await hostelService.invalidateHostelCache(hostelId, hostel.city.slug);

      return ok(res, { id: review.id }, 201);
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
      const hostel = await prisma.hostel.findUnique({
        where: { id: hostelId },
        include: { city: true },
      });
      if (!hostel) throw new AppError(404, "HOSTEL_NOT_FOUND", "Hostel not found");

      const report = await prisma.report.create({
        data: {
          hostelId,
          reason: req.body.reason,
          note: req.body.note,
          sessionId: req.body.sessionId,
        },
      });

      const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
      const recent = await prisma.report.count({
        where: { hostelId, createdAt: { gte: since } },
      });
      if (recent >= 5) {
        await prisma.hostel.update({
          where: { id: hostelId },
          data: { isActive: false },
        });
        await hostelService.invalidateHostelCache(hostelId, hostel.city.slug);
      }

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
  upload.single("image"),
  async (req, res, next) => {
    try {
      const auth = getAuth(req);
      const hostelId = res.locals.params.id;
      const hostel = await prisma.hostel.findUnique({
        where: { id: hostelId },
        include: { city: true },
      });
      if (!hostel) throw new AppError(404, "HOSTEL_NOT_FOUND", "Hostel not found");
      if (auth.role !== "admin" && hostel.ownerId !== auth.ownerId) {
        throw new AppError(403, "FORBIDDEN", "Not your hostel");
      }
      if (!req.file) throw new AppError(400, "NO_FILE", "Image file required");

      const stored = await storage.save(
        {
          buffer: req.file.buffer,
          originalname: req.file.originalname,
          mimetype: req.file.mimetype,
        },
        `hostels/${hostelId}`,
      );

      const count = await prisma.hostelImage.count({ where: { hostelId } });
      const image = await prisma.hostelImage.create({
        data: {
          hostelId,
          imageUrl: stored.url,
          altText: req.body.altText,
          isPrimary: count === 0,
          orderIndex: count,
        },
      });

      await hostelService.invalidateHostelCache(hostelId, hostel.city.slug);

      return ok(res, image, 201);
    } catch (error) {
      next(error);
    }
  },
);
