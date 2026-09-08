import { prisma } from "../../infrastructure/prisma.js";
import { AppError } from "../../shared/http.js";
import type { NearbyQuery, HostelSearchQuery } from "@hostel-hub/shared";
import { Prisma } from "@prisma/client";

export type NearbyRow = {
  id: number;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  price_per_bed: Prisma.Decimal;
  available_beds: number;
  rating: Prisma.Decimal;
  total_reviews: number;
  gender_policy: string;
  is_verified: boolean;
  city_slug: string;
  distance_km: number;
  primary_image: string | null;
};

export async function findNearby(query: NearbyQuery): Promise<{ rows: NearbyRow[]; total: number }> {
  const offset = (query.page - 1) * query.limit;
  // Haversine in km — works without PostGIS (Docker-free local). Swap to ST_DWithin when PostGIS is available.
  const distanceSql = Prisma.sql`(
    6371 * acos(
      least(1.0, greatest(-1.0,
        cos(radians(${query.lat})) * cos(radians(h.latitude))
        * cos(radians(h.longitude) - radians(${query.lng}))
        + sin(radians(${query.lat})) * sin(radians(h.latitude))
      ))
    )
  )`;

  const filters: Prisma.Sql[] = [
    Prisma.sql`h.is_active = true`,
    Prisma.sql`${distanceSql} <= ${query.radius}`,
  ];

  if (query.cityId) filters.push(Prisma.sql`h.city_id = ${query.cityId}`);
  if (query.gender) filters.push(Prisma.sql`h.gender_policy = ${query.gender}::"GenderPolicy"`);
  if (query.priceMin != null) filters.push(Prisma.sql`h.price_per_bed >= ${query.priceMin}`);
  if (query.priceMax != null) filters.push(Prisma.sql`h.price_per_bed <= ${query.priceMax}`);

  const whereSql = Prisma.sql`WHERE ${Prisma.join(filters, " AND ")}`;

  const orderSql =
    query.sort === "price"
      ? Prisma.sql`ORDER BY h.price_per_bed ASC`
      : query.sort === "rating"
        ? Prisma.sql`ORDER BY h.rating DESC`
        : Prisma.sql`ORDER BY distance_km ASC`;

  const rows = await prisma.$queryRaw<NearbyRow[]>`
    SELECT
      h.id,
      h.name,
      h.address,
      h.latitude,
      h.longitude,
      h.price_per_bed,
      h.available_beds,
      h.rating,
      h.total_reviews,
      h.gender_policy::text,
      h.is_verified,
      c.slug AS city_slug,
      ${distanceSql} AS distance_km,
      (
        SELECT hi.image_url FROM hostel_images hi
        WHERE hi.hostel_id = h.id
        ORDER BY hi.is_primary DESC, hi.order_index ASC
        LIMIT 1
      ) AS primary_image
    FROM hostels h
    JOIN cities c ON c.id = h.city_id
    ${whereSql}
    ${orderSql}
    LIMIT ${query.limit} OFFSET ${offset}
  `;

  const countRows = await prisma.$queryRaw<Array<{ count: bigint }>>`
    SELECT COUNT(*)::bigint AS count
    FROM hostels h
    ${whereSql}
  `;

  return { rows, total: Number(countRows[0]?.count ?? 0) };
}

export async function searchHostels(query: HostelSearchQuery) {
  let cityIds: number[] | undefined;
  if (query.cityId) {
    cityIds = [query.cityId];
  } else if (query.citySlug) {
    const slugs = query.citySlug
      .split(",")
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);
    const cities = await prisma.city.findMany({ where: { slug: { in: slugs } } });
    if (!cities.length) throw new AppError(404, "CITY_NOT_FOUND", "City not found");
    cityIds = cities.map((c) => c.id);
  }

  const where: Prisma.HostelWhereInput = {
    isActive: true,
    ...(cityIds?.length === 1
      ? { cityId: cityIds[0] }
      : cityIds?.length
        ? { cityId: { in: cityIds } }
        : {}),
    ...(query.areaId ? { areaId: query.areaId } : {}),
    ...(query.gender ? { genderPolicy: query.gender } : {}),
    ...(query.priceMin != null || query.priceMax != null
      ? {
          pricePerBed: {
            ...(query.priceMin != null ? { gte: query.priceMin } : {}),
            ...(query.priceMax != null ? { lte: query.priceMax } : {}),
          },
        }
      : {}),
    ...(query.universityId
      ? { universities: { some: { universityId: query.universityId } } }
      : {}),
    ...(query.q
      ? {
          OR: [
            { name: { contains: query.q, mode: "insensitive" } },
            { address: { contains: query.q, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const orderBy: Prisma.HostelOrderByWithRelationInput =
    query.sort === "price"
      ? { pricePerBed: "asc" }
      : query.sort === "newest"
        ? { createdAt: "desc" }
        : { rating: "desc" };

  const [total, hostels] = await Promise.all([
    prisma.hostel.count({ where }),
    prisma.hostel.findMany({
      where,
      orderBy,
      skip: (query.page - 1) * query.limit,
      take: query.limit,
      include: {
        city: true,
        area: true,
        images: { orderBy: [{ isPrimary: "desc" }, { orderIndex: "asc" }], take: 1 },
        amenities: { include: { amenity: true } },
      },
    }),
  ]);

  return { total, hostels };
}

export async function getHostelById(id: number) {
  const hostel = await prisma.hostel.findFirst({
    where: { id, isActive: true },
    include: {
      city: true,
      area: true,
      owner: { select: { id: true, name: true, phone: true, email: true } },
      images: { orderBy: [{ isPrimary: "desc" }, { orderIndex: "asc" }] },
      amenities: { include: { amenity: true } },
      universities: { include: { university: true } },
      reviews: {
        where: { isApproved: true },
        orderBy: { createdAt: "desc" },
        take: 20,
      },
    },
  });
  if (!hostel) throw new AppError(404, "HOSTEL_NOT_FOUND", "Hostel not found");
  return hostel;
}

export async function syncHostelGeo(hostelId: number, longitude: number, latitude: number) {
  // Keep lat/lng columns as source of truth; PostGIS helpers use MakePoint on those columns.
  // Optional geography column can be added later via raw SQL migration.
  await prisma.hostel.update({
    where: { id: hostelId },
    data: { longitude, latitude },
  });
}
