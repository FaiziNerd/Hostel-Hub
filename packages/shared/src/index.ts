import { z } from "zod";

export const GenderPolicySchema = z.enum(["male", "female", "mixed"]);
export type GenderPolicy = z.infer<typeof GenderPolicySchema>;

export const LaunchStatusSchema = z.enum(["planned", "beta", "live"]);
export type LaunchStatus = z.infer<typeof LaunchStatusSchema>;

export const OwnerRoleSchema = z.enum(["owner", "moderator", "admin"]);
export type OwnerRole = z.infer<typeof OwnerRoleSchema>;

export const ReportReasonSchema = z.enum([
  "fake",
  "wrong_price",
  "wrong_location",
  "inappropriate",
  "other",
]);
export type ReportReason = z.infer<typeof ReportReasonSchema>;

export const InquiryChannelSchema = z.enum(["call", "whatsapp", "form"]);
export type InquiryChannel = z.infer<typeof InquiryChannelSchema>;

export const ApiSuccessSchema = z.object({
  success: z.literal(true),
  data: z.unknown(),
  meta: z.record(z.string(), z.unknown()).optional(),
});

export const ApiErrorSchema = z.object({
  success: z.literal(false),
  error: z.object({
    code: z.string(),
    message: z.string(),
    details: z.unknown().optional(),
  }),
});

export const NearbyQuerySchema = z.object({
  lat: z.coerce.number().min(-90).max(90),
  lng: z.coerce.number().min(-180).max(180),
  radius: z.coerce.number().min(0.5).max(25).default(5),
  cityId: z.coerce.number().int().positive().optional(),
  gender: GenderPolicySchema.optional(),
  priceMin: z.coerce.number().nonnegative().optional(),
  priceMax: z.coerce.number().positive().optional(),
  sort: z.enum(["distance", "price", "rating"]).default("distance"),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});
export type NearbyQuery = z.infer<typeof NearbyQuerySchema>;

export const HostelSearchQuerySchema = z.object({
  cityId: z.coerce.number().int().positive().optional(),
  /** Single slug, or comma-separated twin group (e.g. `islamabad,rawalpindi`). */
  citySlug: z.string().min(1).optional(),
  universityId: z.coerce.number().int().positive().optional(),
  areaId: z.coerce.number().int().positive().optional(),
  gender: GenderPolicySchema.optional(),
  priceMin: z.coerce.number().nonnegative().optional(),
  priceMax: z.coerce.number().positive().optional(),
  q: z.string().max(100).optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  sort: z.enum(["price", "rating", "newest"]).default("rating"),
});
export type HostelSearchQuery = z.infer<typeof HostelSearchQuerySchema>;

export const OwnerRegisterSchema = z.object({
  email: z.email(),
  password: z.string().min(8).max(128),
  name: z.string().min(2).max(120),
  phone: z.string().min(10).max(20),
});
export type OwnerRegister = z.infer<typeof OwnerRegisterSchema>;

export const OwnerLoginSchema = z.object({
  email: z.email(),
  password: z.string().min(1),
});
export type OwnerLogin = z.infer<typeof OwnerLoginSchema>;

export const RefreshTokenSchema = z.object({
  refreshToken: z.string().min(1),
});
export type RefreshTokenInput = z.infer<typeof RefreshTokenSchema>;

/**
 * Field definitions without `.default()`. Zod keeps defaults through
 * `.partial()`, so a PATCH built from a defaulted schema would silently
 * rewrite every omitted field. Defaults live on the create schema only.
 */
const HostelFieldsSchema = z.object({
  name: z.string().min(2).max(200),
  description: z.string().max(5000).optional(),
  address: z.string().min(5).max(500),
  cityId: z.number().int().positive(),
  areaId: z.number().int().positive().optional(),
  phone: z.string().min(10).max(20),
  whatsapp: z.string().min(10).max(20).optional(),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  pricePerBed: z.number().positive(),
  totalBeds: z.number().int().positive(),
  availableBeds: z.number().int().nonnegative(),
  genderPolicy: GenderPolicySchema,
  amenityIds: z.array(z.number().int().positive()),
  universityIds: z.array(z.number().int().positive()),
  checkInTime: z.string(),
  checkOutTime: z.string(),
});

export const CreateHostelSchema = HostelFieldsSchema.extend({
  genderPolicy: GenderPolicySchema.default("mixed"),
  amenityIds: z.array(z.number().int().positive()).default([]),
  universityIds: z.array(z.number().int().positive()).default([]),
  checkInTime: z.string().default("14:00"),
  checkOutTime: z.string().default("11:00"),
});
export type CreateHostel = z.infer<typeof CreateHostelSchema>;

export const UpdateHostelSchema = HostelFieldsSchema.partial().omit({
  cityId: true,
});
export type UpdateHostel = z.infer<typeof UpdateHostelSchema>;

export const MAX_HOSTEL_IMAGES = 12;
export const MAX_HOSTEL_IMAGE_BYTES = 5 * 1024 * 1024;
export const ALLOWED_IMAGE_MIMES = ["image/jpeg", "image/png", "image/webp"] as const;

export const ReorderHostelImagesSchema = z.object({
  imageIds: z.array(z.number().int().positive()).min(1).max(MAX_HOSTEL_IMAGES),
});
export type ReorderHostelImages = z.infer<typeof ReorderHostelImagesSchema>;

export const UpdateHostelImageSchema = z.object({
  altText: z.string().trim().max(200).nullable(),
});
export type UpdateHostelImage = z.infer<typeof UpdateHostelImageSchema>;

export const CreateReviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  comment: z.string().max(2000).optional(),
  authorName: z.string().min(2).max(120),
  authorEmail: z.email(),
});
export type CreateReview = z.infer<typeof CreateReviewSchema>;

export const CreateInquirySchema = z.object({
  channel: InquiryChannelSchema,
  sessionId: z.string().min(8).max(128),
  message: z.string().max(1000).optional(),
});
export type CreateInquiry = z.infer<typeof CreateInquirySchema>;

export const CreateReportSchema = z.object({
  reason: ReportReasonSchema,
  note: z.string().max(1000).optional(),
  sessionId: z.string().min(8).max(128),
});
export type CreateReport = z.infer<typeof CreateReportSchema>;

export const MAX_NEARBY_RADIUS_KM = 25;
