import { Router } from "express";
import { z } from "zod";
import { prisma } from "../../infrastructure/prisma.js";
import { AppError, ok, validate } from "../../shared/http.js";
import { LaunchStatusSchema } from "@hostel-hub/shared";

export const locationsRouter = Router();

locationsRouter.get(
  "/cities",
  validate({
    query: z.object({
      launchStatus: LaunchStatusSchema.optional(),
      /** Include planned cities (SEO index / rollout pages). Default stays live+beta only. */
      includePlanned: z
        .enum(["true", "false", "1", "0"])
        .optional()
        .transform((v) => v === "true" || v === "1"),
    }),
  }),
  async (req, res, next) => {
    try {
      const { launchStatus, includePlanned } = res.locals.query as {
        launchStatus?: "planned" | "beta" | "live";
        includePlanned?: boolean;
      };
      const cities = await prisma.city.findMany({
        where: {
          isActive: true,
          ...(launchStatus
            ? { launchStatus }
            : includePlanned
              ? {}
              : { launchStatus: { in: ["live", "beta"] } }),
        },
        orderBy: [{ launchStatus: "asc" }, { name: "asc" }],
        include: { province: true },
      });
      return ok(
        res,
        cities.map((c) => ({
          id: c.id,
          name: c.name,
          slug: c.slug,
          launchStatus: c.launchStatus,
          center: { lat: c.centerLat, lng: c.centerLng },
          province: c.province.name,
        })),
      );
    } catch (error) {
      next(error);
    }
  },
);

locationsRouter.get(
  "/cities/:slug",
  validate({ params: z.object({ slug: z.string().min(1) }) }),
  async (req, res, next) => {
    try {
      const city = await prisma.city.findUnique({
        where: { slug: res.locals.params.slug },
        include: {
          province: true,
          _count: {
            select: {
              universities: true,
              areas: true,
              hostels: { where: { isActive: true } },
            },
          },
        },
      });
      if (!city) throw new AppError(404, "CITY_NOT_FOUND", "City not found");
      return ok(res, {
        id: city.id,
        name: city.name,
        slug: city.slug,
        launchStatus: city.launchStatus,
        center: { lat: city.centerLat, lng: city.centerLng },
        province: city.province.name,
        counts: {
          universities: city._count.universities,
          areas: city._count.areas,
          hostels: city._count.hostels,
        },
      });
    } catch (error) {
      next(error);
    }
  },
);

locationsRouter.get(
  "/cities/:slug/universities",
  validate({ params: z.object({ slug: z.string().min(1) }) }),
  async (req, res, next) => {
    try {
      const city = await prisma.city.findUnique({ where: { slug: res.locals.params.slug } });
      if (!city) throw new AppError(404, "CITY_NOT_FOUND", "City not found");
      const universities = await prisma.university.findMany({
        where: { cityId: city.id },
        orderBy: { name: "asc" },
      });
      return ok(
        res,
        universities.map((u) => ({
          id: u.id,
          name: u.name,
          slug: u.slug,
          coordinates:
            u.latitude != null && u.longitude != null
              ? { lat: u.latitude, lng: u.longitude }
              : null,
        })),
      );
    } catch (error) {
      next(error);
    }
  },
);

locationsRouter.get(
  "/cities/:slug/areas",
  validate({ params: z.object({ slug: z.string().min(1) }) }),
  async (req, res, next) => {
    try {
      const city = await prisma.city.findUnique({ where: { slug: res.locals.params.slug } });
      if (!city) throw new AppError(404, "CITY_NOT_FOUND", "City not found");
      const areas = await prisma.area.findMany({
        where: { cityId: city.id },
        orderBy: { name: "asc" },
      });
      return ok(
        res,
        areas.map((a) => ({ id: a.id, name: a.name, slug: a.slug })),
      );
    } catch (error) {
      next(error);
    }
  },
);

locationsRouter.get("/amenities", async (_req, res, next) => {
  try {
    const amenities = await prisma.amenity.findMany({ orderBy: { name: "asc" } });
    return ok(res, amenities);
  } catch (error) {
    next(error);
  }
});
