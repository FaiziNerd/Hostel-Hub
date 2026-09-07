import { Router } from "express";
import { z } from "zod";
import { getAuth, requireAdmin, requireAuth } from "../auth/auth.middleware.js";
import { ok, validate } from "../../shared/http.js";
import { prisma } from "../../infrastructure/prisma.js";
import { AppError } from "../../shared/http.js";

export const adminRouter = Router();
adminRouter.use(requireAuth, requireAdmin);

adminRouter.get(
  "/hostels",
  validate({
    query: z.object({
      cityId: z.coerce.number().int().positive().optional(),
      verified: z.enum(["true", "false"]).optional(),
      active: z.enum(["true", "false"]).optional(),
    }),
  }),
  async (_req, res, next) => {
    try {
      const { cityId, verified, active } = res.locals.query as {
        cityId?: number;
        verified?: "true" | "false";
        active?: "true" | "false";
      };
      const hostels = await prisma.hostel.findMany({
        where: {
          ...(cityId ? { cityId } : {}),
          ...(verified != null ? { isVerified: verified === "true" } : {}),
          ...(active != null ? { isActive: active === "true" } : {}),
        },
        orderBy: [{ isVerified: "asc" }, { createdAt: "desc" }],
        take: 100,
        include: {
          city: { select: { id: true, name: true, slug: true } },
          owner: { select: { id: true, name: true, phone: true, email: true } },
          _count: { select: { images: true, reports: true } },
        },
      });
      return ok(
        res,
        hostels.map((h) => ({
          id: h.id,
          name: h.name,
          address: h.address,
          phone: h.phone,
          pricePerBed: Number(h.pricePerBed),
          genderPolicy: h.genderPolicy,
          isVerified: h.isVerified,
          isActive: h.isActive,
          city: h.city,
          owner: h.owner,
          imageCount: h._count.images,
          reportCount: h._count.reports,
          createdAt: h.createdAt,
        })),
      );
    } catch (error) {
      next(error);
    }
  },
);

adminRouter.get("/reports", async (_req, res, next) => {
  try {
    const reports = await prisma.report.findMany({
      where: { status: "open" },
      orderBy: { createdAt: "desc" },
      take: 100,
      include: {
        hostel: { select: { id: true, name: true, cityId: true, isActive: true } },
      },
    });
    return ok(res, reports);
  } catch (error) {
    next(error);
  }
});

adminRouter.post(
  "/hostels/:id/verify",
  validate({
    params: z.object({ id: z.coerce.number().int().positive() }),
    body: z.object({ verified: z.boolean().default(true) }),
  }),
  async (req, res, next) => {
    try {
      const hostel = await prisma.hostel.update({
        where: { id: res.locals.params.id },
        data: { isVerified: req.body.verified, isActive: true },
      });
      return ok(res, { id: hostel.id, isVerified: hostel.isVerified });
    } catch (error) {
      next(error);
    }
  },
);

adminRouter.post(
  "/reviews/:id/moderate",
  validate({
    params: z.object({ id: z.coerce.number().int().positive() }),
    body: z.object({ isApproved: z.boolean() }),
  }),
  async (req, res, next) => {
    try {
      const review = await prisma.review.update({
        where: { id: res.locals.params.id },
        data: { isApproved: req.body.isApproved },
      });

      const agg = await prisma.review.aggregate({
        where: { hostelId: review.hostelId, isApproved: true },
        _avg: { rating: true },
        _count: true,
      });
      await prisma.hostel.update({
        where: { id: review.hostelId },
        data: {
          rating: agg._avg.rating ?? 0,
          totalReviews: agg._count,
        },
      });

      return ok(res, { id: review.id, isApproved: review.isApproved });
    } catch (error) {
      next(error);
    }
  },
);

adminRouter.post(
  "/reports/:id/resolve",
  validate({
    params: z.object({ id: z.coerce.number().int().positive() }),
    body: z.object({
      status: z.enum(["resolved", "dismissed"]),
      unpublish: z.boolean().optional(),
    }),
  }),
  async (req, res, next) => {
    try {
      const report = await prisma.report.findUnique({ where: { id: res.locals.params.id } });
      if (!report) throw new AppError(404, "REPORT_NOT_FOUND", "Report not found");

      await prisma.report.update({
        where: { id: report.id },
        data: { status: req.body.status },
      });

      if (req.body.unpublish) {
        await prisma.hostel.update({
          where: { id: report.hostelId },
          data: { isActive: false },
        });
      }

      return ok(res, { id: report.id, status: req.body.status });
    } catch (error) {
      next(error);
    }
  },
);

// silence unused in case of tree shaking
void getAuth;
