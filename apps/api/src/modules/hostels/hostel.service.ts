import { prisma } from "../../infrastructure/prisma.js";
import { AppError } from "../../shared/http.js";
import type { CreateHostel, UpdateHostel, NearbyQuery, HostelSearchQuery } from "@hostel-hub/shared";
import { findNearby, getHostelById, searchHostels } from "./hostel.repository.js";
import { normalizePkPhone } from "../auth/auth.service.js";
import { cache } from "../../infrastructure/cache/cache-port.js";
import { CacheKeys, getOrSet, normalizeCityScope } from "../../infrastructure/cache/cache-keys.js";

export async function invalidateHostelCache(hostelId: number, citySlug?: string | null) {
  try {
    await cache.del(CacheKeys.hostelDetail(hostelId));
    if (citySlug) {
      await cache.delByPattern(`hostels:city:*${citySlug.toLowerCase()}*`);
    } else {
      await cache.delByPattern("hostels:*");
    }
  } catch {
    // Non-fatal cache invalidation error
  }
}

function mapNearby(row: Awaited<ReturnType<typeof findNearby>>["rows"][number]) {
  return {
    id: row.id,
    name: row.name,
    address: row.address,
    distanceKm: Number(row.distance_km),
    pricePerBed: Number(row.price_per_bed),
    availableBeds: row.available_beds,
    rating: Number(row.rating),
    totalReviews: row.total_reviews,
    genderPolicy: row.gender_policy,
    isVerified: row.is_verified,
    citySlug: row.city_slug,
    image: row.primary_image,
    coordinates: { lat: row.latitude, lng: row.longitude },
  };
}

export async function listNearby(query: NearbyQuery) {
  const { rows, total } = await findNearby(query);
  return {
    items: rows.map(mapNearby),
    pagination: { total, page: query.page, limit: query.limit },
  };
}

export async function listHostels(query: HostelSearchQuery) {
  let scope = query.citySlug;
  if (!scope && query.cityId) {
    const city = await prisma.city.findUnique({
      where: { id: query.cityId },
      select: { slug: true },
    });
    scope = city?.slug ?? `id-${query.cityId}`;
  }

  const effectiveScope = scope ? normalizeCityScope(scope) : "all";
  const cacheKey = CacheKeys.hostelsSearch(
    effectiveScope,
    query as unknown as Record<string, unknown>,
  );

  return getOrSet(cache, cacheKey, 120, async () => {
    const { hostels, total } = await searchHostels(query);
    return {
      items: hostels.map((h) => ({
        id: h.id,
        name: h.name,
        address: h.address,
        pricePerBed: Number(h.pricePerBed),
        availableBeds: h.availableBeds,
        rating: Number(h.rating),
        totalReviews: h.totalReviews,
        genderPolicy: h.genderPolicy,
        isVerified: h.isVerified,
        citySlug: h.city.slug,
        area: h.area?.name ?? null,
        image: h.images[0]?.imageUrl ?? null,
        amenities: h.amenities.map((a) => a.amenity.name),
        coordinates: { lat: h.latitude, lng: h.longitude },
      })),
      pagination: { total, page: query.page, limit: query.limit },
    };
  });
}

export async function getHostel(id: number) {
  const cacheKey = CacheKeys.hostelDetail(id);
  return getOrSet(cache, cacheKey, 300, async () => {
    const h = await getHostelById(id);
    return {
      id: h.id,
      name: h.name,
      description: h.description,
      address: h.address,
      phone: h.phone,
      whatsapp: h.whatsapp,
      genderPolicy: h.genderPolicy,
      pricing: { perBed: Number(h.pricePerBed), currency: "PKR" },
      capacity: { total: h.totalBeds, available: h.availableBeds },
      checkIn: h.checkInTime,
      checkOut: h.checkOutTime,
      isVerified: h.isVerified,
      rating: Number(h.rating),
      totalReviews: h.totalReviews,
      city: { id: h.city.id, name: h.city.name, slug: h.city.slug },
      area: h.area ? { id: h.area.id, name: h.area.name, slug: h.area.slug } : null,
      coordinates: { lat: h.latitude, lng: h.longitude },
      amenities: h.amenities.map((a) => ({
        id: a.amenity.id,
        name: a.amenity.name,
        icon: a.amenity.iconKey,
      })),
      universities: h.universities.map((u) => ({
        id: u.university.id,
        name: u.university.name,
        slug: u.university.slug,
      })),
      images: h.images.map((img) => ({
        url: img.imageUrl,
        alt: img.altText,
        isPrimary: img.isPrimary,
      })),
      reviews: h.reviews.map((r) => ({
        rating: r.rating,
        comment: r.comment,
        author: r.authorName,
        date: r.createdAt,
      })),
      owner: {
        name: h.owner.name,
        phone: h.owner.phone,
      },
    };
  });
}

export async function createHostel(ownerId: number, input: CreateHostel) {
  const city = await prisma.city.findUnique({ where: { id: input.cityId } });
  if (!city) throw new AppError(400, "INVALID_CITY", "City not found");

  if (input.availableBeds > input.totalBeds) {
    throw new AppError(400, "INVALID_BEDS", "availableBeds cannot exceed totalBeds");
  }

  const hostel = await prisma.hostel.create({
    data: {
      ownerId,
      cityId: input.cityId,
      areaId: input.areaId,
      name: input.name,
      description: input.description,
      address: input.address,
      phone: normalizePkPhone(input.phone),
      whatsapp: input.whatsapp ? normalizePkPhone(input.whatsapp) : normalizePkPhone(input.phone),
      latitude: input.latitude,
      longitude: input.longitude,
      pricePerBed: input.pricePerBed,
      totalBeds: input.totalBeds,
      availableBeds: input.availableBeds,
      genderPolicy: input.genderPolicy,
      checkInTime: input.checkInTime,
      checkOutTime: input.checkOutTime,
      isVerified: false,
      amenities: {
        create: input.amenityIds.map((amenityId) => ({ amenityId })),
      },
      universities: {
        create: input.universityIds.map((universityId) => ({ universityId })),
      },
    },
  });

  await invalidateHostelCache(hostel.id, city.slug);

  return { id: hostel.id, name: hostel.name, status: "pending_verification" };
}

export async function updateHostel(
  ownerId: number,
  hostelId: number,
  input: UpdateHostel,
  isAdmin = false,
) {
  const hostel = await prisma.hostel.findUnique({
    where: { id: hostelId },
    include: { city: true },
  });
  if (!hostel) throw new AppError(404, "HOSTEL_NOT_FOUND", "Hostel not found");
  if (!isAdmin && hostel.ownerId !== ownerId) {
    throw new AppError(403, "FORBIDDEN", "Not your hostel");
  }

  const updated = await prisma.hostel.update({
    where: { id: hostelId },
    data: {
      ...(input.name != null ? { name: input.name } : {}),
      ...(input.description != null ? { description: input.description } : {}),
      ...(input.address != null ? { address: input.address } : {}),
      ...(input.areaId != null ? { areaId: input.areaId } : {}),
      ...(input.phone != null ? { phone: normalizePkPhone(input.phone) } : {}),
      ...(input.whatsapp != null ? { whatsapp: normalizePkPhone(input.whatsapp) } : {}),
      ...(input.latitude != null ? { latitude: input.latitude } : {}),
      ...(input.longitude != null ? { longitude: input.longitude } : {}),
      ...(input.pricePerBed != null ? { pricePerBed: input.pricePerBed } : {}),
      ...(input.totalBeds != null ? { totalBeds: input.totalBeds } : {}),
      ...(input.availableBeds != null ? { availableBeds: input.availableBeds } : {}),
      ...(input.genderPolicy != null ? { genderPolicy: input.genderPolicy } : {}),
      ...(input.checkInTime != null ? { checkInTime: input.checkInTime } : {}),
      ...(input.checkOutTime != null ? { checkOutTime: input.checkOutTime } : {}),
    },
  });

  if (input.amenityIds) {
    await prisma.hostelAmenity.deleteMany({ where: { hostelId } });
    await prisma.hostelAmenity.createMany({
      data: input.amenityIds.map((amenityId) => ({ hostelId, amenityId })),
    });
  }

  if (input.universityIds) {
    await prisma.hostelUniversity.deleteMany({ where: { hostelId } });
    await prisma.hostelUniversity.createMany({
      data: input.universityIds.map((universityId) => ({ hostelId, universityId })),
    });
  }

  await invalidateHostelCache(hostel.id, hostel.city.slug);

  return { id: updated.id, name: updated.name };
}

export async function getOwnerHostel(ownerId: number, hostelId: number, isAdmin = false) {
  const hostel = await prisma.hostel.findUnique({
    where: { id: hostelId },
    include: {
      city: true,
      area: true,
      amenities: true,
      universities: true,
    },
  });
  if (!hostel) throw new AppError(404, "HOSTEL_NOT_FOUND", "Hostel not found");
  if (!isAdmin && hostel.ownerId !== ownerId) {
    throw new AppError(403, "FORBIDDEN", "Not your hostel");
  }

  return {
    id: hostel.id,
    name: hostel.name,
    description: hostel.description,
    address: hostel.address,
    phone: hostel.phone,
    whatsapp: hostel.whatsapp,
    pricePerBed: Number(hostel.pricePerBed),
    totalBeds: hostel.totalBeds,
    availableBeds: hostel.availableBeds,
    genderPolicy: hostel.genderPolicy,
    checkInTime: hostel.checkInTime,
    checkOutTime: hostel.checkOutTime,
    isVerified: hostel.isVerified,
    isActive: hostel.isActive,
    coordinates: { lat: hostel.latitude, lng: hostel.longitude },
    city: { id: hostel.city.id, name: hostel.city.name, slug: hostel.city.slug },
    areaId: hostel.areaId,
    amenityIds: hostel.amenities.map((a) => a.amenityId),
    universityIds: hostel.universities.map((u) => u.universityId),
  };
}

export async function listOwnerHostels(ownerId: number) {
  const hostels = await prisma.hostel.findMany({
    where: { ownerId },
    orderBy: { createdAt: "desc" },
    include: {
      _count: { select: { inquiries: true, pageviews: true } },
    },
  });

  return hostels.map((h) => ({
    id: h.id,
    name: h.name,
    rating: Number(h.rating),
    availableBeds: h.availableBeds,
    isVerified: h.isVerified,
    isActive: h.isActive,
    inquiries: h._count.inquiries,
    views: h._count.pageviews,
  }));
}
