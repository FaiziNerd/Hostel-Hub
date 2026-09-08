import { Router } from "express";
import { z } from "zod";
import { prisma } from "../../infrastructure/prisma.js";
import { AppError, ok, validate } from "../../shared/http.js";
import { LaunchStatusSchema } from "@hostel-hub/shared";
import { cache } from "../../infrastructure/cache/cache-port.js";
import { CacheKeys, getOrSet } from "../../infrastructure/cache/cache-keys.js";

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

      const cacheKey = CacheKeys.citiesList(
        includePlanned ? "all" : (launchStatus ?? "active"),
      );

      const data = await getOrSet(cache, cacheKey, 300, async () => {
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
        return cities.map((c) => ({
          id: c.id,
          name: c.name,
          slug: c.slug,
          launchStatus: c.launchStatus,
          center: { lat: c.centerLat, lng: c.centerLng },
          province: c.province.name,
        }));
      });

      return ok(res, data);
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
      const slug = res.locals.params.slug.toLowerCase().trim();
      const cacheKey = CacheKeys.cityDetail(slug);

      const data = await getOrSet(cache, cacheKey, 300, async () => {
        const city = await prisma.city.findUnique({
          where: { slug },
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
        return {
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
        };
      });

      return ok(res, data);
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
      const slug = res.locals.params.slug.toLowerCase().trim();
      const cacheKey = CacheKeys.cityUniversities(slug);

      const data = await getOrSet(cache, cacheKey, 3600, async () => {
        const city = await prisma.city.findUnique({ where: { slug } });
        if (!city) throw new AppError(404, "CITY_NOT_FOUND", "City not found");
        const universities = await prisma.university.findMany({
          where: { cityId: city.id },
          orderBy: { name: "asc" },
        });
        return universities.map((u) => ({
          id: u.id,
          name: u.name,
          slug: u.slug,
          coordinates:
            u.latitude != null && u.longitude != null
              ? { lat: u.latitude, lng: u.longitude }
              : null,
        }));
      });

      return ok(res, data);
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
      const slug = res.locals.params.slug.toLowerCase().trim();
      const cacheKey = CacheKeys.cityAreas(slug);

      const data = await getOrSet(cache, cacheKey, 3600, async () => {
        const city = await prisma.city.findUnique({ where: { slug } });
        if (!city) throw new AppError(404, "CITY_NOT_FOUND", "City not found");
        const areas = await prisma.area.findMany({
          where: { cityId: city.id },
          orderBy: { name: "asc" },
        });
        return areas.map((a) => ({ id: a.id, name: a.name, slug: a.slug }));
      });

      return ok(res, data);
    } catch (error) {
      next(error);
    }
  },
);

locationsRouter.get("/amenities", async (_req, res, next) => {
  try {
    const data = await getOrSet(cache, CacheKeys.amenities(), 3600, async () => {
      return prisma.amenity.findMany({ orderBy: { name: "asc" } });
    });
    return ok(res, data);
  } catch (error) {
    next(error);
  }
});
