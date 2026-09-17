import { prisma } from "../../infrastructure/prisma.js";
import { storage } from "../../infrastructure/storage/storage-port.js";
import { invalidateCity } from "../../infrastructure/cache/cache-port.js";
import { AppError } from "../../shared/http.js";
import { MAX_HOSTEL_IMAGES } from "@hostel-hub/shared";
import { prepareHostelImage } from "./image-pipeline.js";

type Actor = { ownerId: number; isAdmin: boolean };

async function ownedHostel(actor: Actor, hostelId: number) {
  const hostel = await prisma.hostel.findUnique({
    where: { id: hostelId },
    select: { id: true, ownerId: true, cityId: true },
  });
  if (!hostel) throw new AppError(404, "HOSTEL_NOT_FOUND", "Hostel not found");
  if (!actor.isAdmin && hostel.ownerId !== actor.ownerId) {
    throw new AppError(403, "FORBIDDEN", "Not your hostel");
  }
  return hostel;
}

async function orderedImages(hostelId: number) {
  const images = await prisma.hostelImage.findMany({
    where: { hostelId },
    orderBy: [{ isPrimary: "desc" }, { orderIndex: "asc" }],
  });
  return images.map((image) => ({
    id: image.id,
    url: image.imageUrl,
    altText: image.altText,
    isPrimary: image.isPrimary,
    orderIndex: image.orderIndex,
  }));
}

export async function listImages(actor: Actor, hostelId: number) {
  await ownedHostel(actor, hostelId);
  return orderedImages(hostelId);
}

export async function uploadImages(
  actor: Actor,
  hostelId: number,
  files: Express.Multer.File[],
  altText?: string,
) {
  const hostel = await ownedHostel(actor, hostelId);
  const count = await prisma.hostelImage.count({ where: { hostelId } });
  if (count + files.length > MAX_HOSTEL_IMAGES) {
    throw new AppError(
      400,
      "IMAGE_LIMIT_EXCEEDED",
      `A listing can have up to ${MAX_HOSTEL_IMAGES} photos`,
    );
  }

  const saved = [];
  try {
    for (const file of files) {
      saved.push(await storage.save(await prepareHostelImage(file), `hostels/${hostelId}`));
    }
    await prisma.$transaction(
      saved.map((object, index) =>
        prisma.hostelImage.create({
          data: {
            hostelId,
            imageUrl: object.url,
            storageKey: object.key,
            altText: altText?.trim() || null,
            isPrimary: count === 0 && index === 0,
            orderIndex: count + index,
          },
        }),
      ),
    );
  } catch (error) {
    await Promise.allSettled(saved.map((object) => storage.delete(object.key)));
    throw error;
  }
  await invalidateCity(hostel.cityId);
  return orderedImages(hostelId);
}

export async function setPrimary(actor: Actor, hostelId: number, imageId: number) {
  const hostel = await ownedHostel(actor, hostelId);
  const image = await prisma.hostelImage.findFirst({ where: { id: imageId, hostelId } });
  if (!image) throw new AppError(404, "IMAGE_NOT_FOUND", "Photo not found");
  await prisma.$transaction([
    prisma.hostelImage.updateMany({ where: { hostelId, isPrimary: true }, data: { isPrimary: false } }),
    prisma.hostelImage.update({ where: { id: imageId }, data: { isPrimary: true } }),
  ]);
  await invalidateCity(hostel.cityId);
  return orderedImages(hostelId);
}

export async function reorderImages(actor: Actor, hostelId: number, imageIds: number[]) {
  const hostel = await ownedHostel(actor, hostelId);
  const current = await prisma.hostelImage.findMany({
    where: { hostelId },
    select: { id: true },
  });
  const expected = current.map((image) => image.id).sort((a, b) => a - b);
  const received = [...new Set(imageIds)].sort((a, b) => a - b);
  if (
    expected.length !== imageIds.length ||
    expected.length !== received.length ||
    expected.some((id, index) => id !== received[index])
  ) {
    throw new AppError(400, "INVALID_REORDER", "Photo order must include every photo exactly once");
  }
  await prisma.$transaction(
    imageIds.map((id, orderIndex) =>
      prisma.hostelImage.update({ where: { id }, data: { orderIndex } }),
    ),
  );
  await invalidateCity(hostel.cityId);
  return orderedImages(hostelId);
}

export async function updateImage(
  actor: Actor,
  hostelId: number,
  imageId: number,
  altText: string | null,
) {
  const hostel = await ownedHostel(actor, hostelId);
  const image = await prisma.hostelImage.findFirst({ where: { id: imageId, hostelId } });
  if (!image) throw new AppError(404, "IMAGE_NOT_FOUND", "Photo not found");
  await prisma.hostelImage.update({
    where: { id: imageId },
    data: { altText: altText?.trim() || null },
  });
  await invalidateCity(hostel.cityId);
  return orderedImages(hostelId);
}

export async function deleteImage(actor: Actor, hostelId: number, imageId: number) {
  const hostel = await ownedHostel(actor, hostelId);
  const image = await prisma.hostelImage.findFirst({ where: { id: imageId, hostelId } });
  if (!image) throw new AppError(404, "IMAGE_NOT_FOUND", "Photo not found");

  await prisma.$transaction(async (tx) => {
    await tx.hostelImage.delete({ where: { id: imageId } });
    const remaining = await tx.hostelImage.findMany({
      where: { hostelId },
      orderBy: { orderIndex: "asc" },
      select: { id: true, isPrimary: true },
    });
    for (const [orderIndex, item] of remaining.entries()) {
      await tx.hostelImage.update({
        where: { id: item.id },
        data: {
          orderIndex,
          isPrimary: image.isPrimary ? orderIndex === 0 : item.isPrimary,
        },
      });
    }
  });

  if (image.storageKey) {
    await storage.delete(image.storageKey);
  }
  await invalidateCity(hostel.cityId);
  return orderedImages(hostelId);
}
