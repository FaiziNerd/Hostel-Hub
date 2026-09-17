import sharp from "sharp";
import { AppError } from "../../shared/http.js";

const MAGIC = [
  { mime: "image/jpeg", bytes: [0xff, 0xd8, 0xff] },
  { mime: "image/png", bytes: [0x89, 0x50, 0x4e, 0x47] },
  { mime: "image/webp", bytes: [0x52, 0x49, 0x46, 0x46] },
] as const;

export function sniffImageMime(buffer: Buffer) {
  const match = MAGIC.find((entry) => entry.bytes.every((byte, index) => buffer[index] === byte));
  return match?.mime ?? null;
}

export async function prepareHostelImage(file: Express.Multer.File) {
  const sniffed = sniffImageMime(file.buffer);
  if (!sniffed) {
    throw new AppError(400, "INVALID_IMAGE_TYPE", "Upload a JPEG, PNG, or WebP photo");
  }
  // Reject polyglot/script payloads hiding behind a valid header.
  const asText = file.buffer.subarray(0, 512).toString("latin1");
  if (/<\s*script|<\?php|<svg/i.test(asText)) {
    throw new AppError(400, "UNSAFE_IMAGE", "This file did not pass image safety checks");
  }

  const webp = await sharp(file.buffer, { failOn: "truncated" })
    .rotate()
    .resize(1600, 1600, { fit: "inside", withoutEnlargement: true })
    .webp({ quality: 82 })
    .toBuffer();

  return {
    buffer: webp,
    originalname: file.originalname.replace(/\.[^.]+$/, "") + ".webp",
    mimetype: "image/webp",
  };
}
