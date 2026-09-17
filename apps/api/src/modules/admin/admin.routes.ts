import { Router } from "express";
import { z } from "zod";
import type { Prisma } from "@prisma/client";
import {
  getAuth,
  requireAdmin,
  requireAuth,
  requireModerator,
} from "../auth/auth.middleware.js";
import { ok, validate } from "../../shared/http.js";
import { AppError } from "../../shared/http.js";
import { prisma } from "../../infrastructure/prisma.js";
import { assertCityInScope, moderatedCityIds } from "./moderation.scope.js";
import { invalidateCity } from "../../infrastructure/cache/cache-port.js";

export const adminRouter = Router();
adminRouter.use(requireAuth);

// ---- Moderator management (global admins only) ----

const adminOnly = Router();
adminOnly.use(requireAdmin);

adminOnly.get("/", async (_req, res, next) => {
  try {
    const moderators = await prisma.owner.findMany({
      where: { role: "moderator" },
      select: {
        id: true,
        name: true,
        email: true,
        moderatorCities: {
          select: { city: { select: { id: true, name: true, slug: true } } },
        },
      },
      orderBy: { name: "asc" },
    });
    return ok(
      res,
      moderators.map((m) => ({
        ownerId: m.id,
        name: m.name,
        email: m.email,
        cities: m.moderatorCities.map((c) => c.city),
      })),
    );
  } catch (error) {
    next(error);
  }
});

adminOnly.post(
  "/",
  validate({
    body: z.object({
      ownerEmail: z.email().transform((v) => v.toLowerCase()),
      cityIds: z.array(z.number().int().positive()).min(1),
    }),
  }),
  async (req, res, next) => {
    try {
      const { ownerEmail, cityIds } = req.body as { ownerEmail: string; cityIds: number[] };

      const owner = await prisma.owner.findUnique({ where: { email: ownerEmail } });
      if (!owner) throw new AppError(404, "OWNER_NOT_FOUND", `No account found for ${ownerEmail}`);
      if (owner.role === "admin") {
        throw new AppError(400, "CANNOT_SCOPE_ADMIN", "A global admin cannot be scoped to a city");
      }

      const cityCount = await prisma.city.count({ where: { id: { in: cityIds } } });
      if (cityCount !== cityIds.length) {
        throw new AppError(400, "INVALID_CITY", "One or more city ids are invalid");
      }

      await prisma.$transaction([
        prisma.owner.update({ where: { id: owner.id }, data: { role: "moderator" } }),
        prisma.cityModerator.deleteMany({ where: { ownerId: owner.id } }),
        prisma.cityModerator.createMany({
          data: cityIds.map((cityId) => ({ ownerId: owner.id, cityId })),
        }),
      ]);

      return ok(res, { id: owner.id, name: owner.name, email: owner.email, cityIds });
    } catch (error) {
      next(error);
    }
  },
);

adminOnly.delete(
  "/:ownerId",
  validate({ params: z.object({ ownerId: z.coerce.number().int().positive() }) }),
  async (req, res, next) => {
    try {
      const ownerId = res.locals.params.ownerId;
      const owner = await prisma.owner.findUnique({ where: { id: ownerId } });
      if (!owner) throw new AppError(404, "OWNER_NOT_FOUND", "Owner not found");
      if (owner.role !== "moderator") {
        throw new AppError(400, "NOT_MODERATOR", "Account is not a city moderator");
      }

      await prisma.$transaction([
        prisma.cityModerator.deleteMany({ where: { ownerId } }),
        prisma.owner.update({ where: { id: ownerId }, data: { role: "owner" } }),
      ]);

      return ok(res, { id: ownerId, role: "owner" });
    } catch (error) {
      next(error);
    }
  },
);

adminRouter.use("/moderators", adminOnly);

// ---- Hostel queue (city moderators + admins, scoped) ----

adminRouter.get(
  "/hostels",
  requireModerator,
  validate({
    query: z.object({
      cityId: z.coerce.number().int().positive().optional(),
      verified: z.enum(["true", "false"]).optional(),
      active: z.enum(["true", "false"]).optional(),
    }),
  }),
  async (req, res, next) => {
    try {
      const auth = getAuth(req);
      const { cityId, verified, active } = res.locals.query as {
        cityId?: number;
        verified?: "true" | "false";
        active?: "true" | "false";
      };
      const scope = await moderatedCityIds(auth);
      const where: Prisma.HostelWhereInput = {
        ...(verified != null ? { isVerified: verified === "true" } : {}),
        ...(active != null ? { isActive: active === "true" } : {}),
      };
      if (scope !== null) {
        if (cityId) {
          if (!scope.includes(cityId)) {
            throw new AppError(403, "FORBIDDEN", "Not a moderator for this city");
          }
          where.cityId = cityId;
        } else {
          where.cityId = { in: scope };
        }
      } else if (cityId) {
        where.cityId = cityId;
      }

      const hostels = await prisma.hostel.findMany({
        where,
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
          isFeatured: h.isFeatured,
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

adminRouter.get("/reports", requireModerator, async (req, res, next) => {
  try {
    const auth = getAuth(req);
    const scope = await moderatedCityIds(auth);
    const reports = await prisma.report.findMany({
      where: {
        status: "open",
        ...(scope !== null ? { hostel: { cityId: { in: scope } } } : {}),
      },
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

adminRouter.get("/reviews", requireModerator, async (req, res, next) => {
  try {
    const auth = getAuth(req);
    const scope = await moderatedCityIds(auth);
    const reviews = await prisma.review.findMany({
      where: {
        ...(scope !== null ? { hostel: { cityId: { in: scope } } } : {}),
      },
      orderBy: { createdAt: "desc" },
      take: 100,
      include: {
        hostel: { select: { id: true, name: true, cityId: true } },
      },
    });
    return ok(res, reviews);
  } catch (error) {
    next(error);
  }
});

adminRouter.post(
  "/hostels/:id/verify",
  requireModerator,
  validate({
    params: z.object({ id: z.coerce.number().int().positive() }),
    body: z.object({ verified: z.boolean().default(true) }),
  }),
  async (req, res, next) => {
    try {
      const auth = getAuth(req);
      const hostel = await prisma.hostel.findUnique({ where: { id: res.locals.params.id } });
      if (!hostel) throw new AppError(404, "HOSTEL_NOT_FOUND", "Hostel not found");
      await assertCityInScope(auth, hostel.cityId);

      const updated = await prisma.hostel.update({
        where: { id: hostel.id },
        data: { isVerified: req.body.verified, isActive: true },
      });
      await invalidateCity(hostel.cityId);
      return ok(res, { id: updated.id, isVerified: updated.isVerified });
    } catch (error) {
      next(error);
    }
  },
);

adminRouter.post(
  "/hostels/:id/feature",
  requireModerator,
  validate({
    params: z.object({ id: z.coerce.number().int().positive() }),
    body: z.object({ featured: z.boolean() }),
  }),
  async (req, res, next) => {
    try {
      const auth = getAuth(req);
      const hostel = await prisma.hostel.findUnique({ where: { id: res.locals.params.id } });
      if (!hostel) throw new AppError(404, "HOSTEL_NOT_FOUND", "Hostel not found");
      await assertCityInScope(auth, hostel.cityId);
      const updated = await prisma.hostel.update({
        where: { id: hostel.id },
        data: { isFeatured: req.body.featured },
      });
      await invalidateCity(hostel.cityId);
      return ok(res, { id: updated.id, isFeatured: updated.isFeatured });
    } catch (error) {
      next(error);
    }
  },
);

adminRouter.post(
  "/reviews/:id/moderate",
  requireModerator,
  validate({
    params: z.object({ id: z.coerce.number().int().positive() }),
    body: z.object({ isApproved: z.boolean() }),
  }),
  async (req, res, next) => {
    try {
      const auth = getAuth(req);
      const existing = await prisma.review.findUnique({
        where: { id: res.locals.params.id },
        include: { hostel: { select: { cityId: true } } },
      });
      if (!existing) throw new AppError(404, "REVIEW_NOT_FOUND", "Review not found");
      await assertCityInScope(auth, existing.hostel.cityId);

      const review = await prisma.review.update({
        where: { id: existing.id },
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
      await invalidateCity(existing.hostel.cityId);

      return ok(res, { id: review.id, isApproved: review.isApproved });
    } catch (error) {
      next(error);
    }
  },
);

adminRouter.post(
  "/reports/:id/resolve",
  requireModerator,
  validate({
    params: z.object({ id: z.coerce.number().int().positive() }),
    body: z.object({
      status: z.enum(["resolved", "dismissed"]),
      unpublish: z.boolean().optional(),
    }),
  }),
  async (req, res, next) => {
    try {
      const auth = getAuth(req);
      const report = await prisma.report.findUnique({
        where: { id: res.locals.params.id },
        include: { hostel: { select: { cityId: true } } },
      });
      if (!report) throw new AppError(404, "REPORT_NOT_FOUND", "Report not found");
      await assertCityInScope(auth, report.hostel.cityId);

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
      await invalidateCity(report.hostel.cityId);

      return ok(res, { id: report.id, status: req.body.status });
    } catch (error) {
      next(error);
    }
  },
);