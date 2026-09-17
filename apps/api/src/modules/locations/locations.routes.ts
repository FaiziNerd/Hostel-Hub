import { Router } from "express";
import { z } from "zod";
import { prisma } from "../../infrastructure/prisma.js";
import { AppError, ok, validate } from "../../shared/http.js";
import { LaunchStatusSchema } from "@hostel-hub/shared";
import {
  locationsListKey,
  locationsSlugKey,
  withCache,
} from "../../infrastructure/cache/cache-port.js";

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
      const scope = launchStatus ?? (includePlanned ? "all" : "live-beta");
      const cities = await withCache(locationsListKey("cities", scope), async () => {
        const rows = await prisma.city.findMany({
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
        return rows.map((c) => ({
          id: c.id,
          name: c.name,
          slug: c.slug,
          launchStatus: c.launchStatus,
          center: { lat: c.centerLat, lng: c.centerLng },
          province: c.province.name,
        }));
      });
      return ok(res, cities);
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
      const slug = res.locals.params.slug as string;
      const city = await withCache(locationsSlugKey(slug, "detail"), async () => {
        const row = await prisma.city.findUnique({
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
        if (!row) throw new AppError(404, "CITY_NOT_FOUND", "City not found");
        return {
          id: row.id,
          name: row.name,
          slug: row.slug,
          launchStatus: row.launchStatus,
          center: { lat: row.centerLat, lng: row.centerLng },
          province: row.province.name,
          counts: {
            universities: row._count.universities,
            areas: row._count.areas,
            hostels: row._count.hostels,
          },
        };
      });
      return ok(res, city);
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
      const slug = res.locals.params.slug as string;
      const universities = await withCache(locationsSlugKey(slug, "universities"), async () => {
        const city = await prisma.city.findUnique({ where: { slug } });
        if (!city) throw new AppError(404, "CITY_NOT_FOUND", "City not found");
        const rows = await prisma.university.findMany({
          where: { cityId: city.id },
          orderBy: { name: "asc" },
        });
        return rows.map((u) => ({
          id: u.id,
          name: u.name,
          slug: u.slug,
          coordinates:
            u.latitude != null && u.longitude != null
              ? { lat: u.latitude, lng: u.longitude }
              : null,
        }));
      });
      return ok(res, universities);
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
      const slug = res.locals.params.slug as string;
      const areas = await withCache(locationsSlugKey(slug, "areas"), async () => {
        const city = await prisma.city.findUnique({ where: { slug } });
        if (!city) throw new AppError(404, "CITY_NOT_FOUND", "City not found");
        const rows = await prisma.area.findMany({
          where: { cityId: city.id },
          orderBy: { name: "asc" },
        });
        return rows.map((a) => ({ id: a.id, name: a.name, slug: a.slug }));
      });
      return ok(res, areas);
    } catch (error) {
      next(error);
    }
  },
);

locationsRouter.get("/amenities", async (_req, res, next) => {
  try {
    const amenities = await withCache(locationsListKey("amenities", "all"), async () => {
      return prisma.amenity.findMany({ orderBy: { name: "asc" } });
    });
    return ok(res, amenities);
  } catch (error) {
    next(error);
  }
});
