import "dotenv/config";
import { z } from "zod";

const optionalUrl = z.preprocess(
  (v) => (v === "" || v === undefined || v === null ? undefined : v),
  z.string().url().optional(),
);

const EnvSchema = z.object({
  DATABASE_URL: z.string().min(1),
  JWT_ACCESS_SECRET: z.string().min(32),
  JWT_REFRESH_SECRET: z.string().min(32),
  JWT_ACCESS_EXPIRES: z.string().default("15m"),
  JWT_REFRESH_EXPIRES: z.string().default("7d"),
  PORT: z.coerce.number().default(3001),
  CORS_ORIGIN: z.string().default("http://localhost:3000"),
  STORAGE_DRIVER: z.enum(["local", "s3"]).default("local"),
  UPLOAD_DIR: z.string().default("uploads"),
  CACHE_DRIVER: z.enum(["noop", "redis"]).default("noop"),
  REDIS_URL: optionalUrl,
  /** Absolute API origin for local upload URLs (e.g. https://api.example.com). */
  PUBLIC_BASE_URL: optionalUrl,
  S3_BUCKET: z.string().optional(),
  S3_REGION: z.string().default("auto"),
  S3_ENDPOINT: optionalUrl,
  S3_ACCESS_KEY_ID: z.string().optional(),
  S3_SECRET_ACCESS_KEY: z.string().optional(),
  S3_PUBLIC_URL: optionalUrl,
  SENTRY_DSN: optionalUrl,
  /** TTL for public list/nearby/location cache entries. */
  CACHE_TTL_SECONDS: z.coerce.number().int().min(0).default(300),
  ANALYTICS_RETENTION_DAYS: z.coerce.number().int().min(1).default(90),
  ADMIN_EMAIL: z.email(),
  ADMIN_PASSWORD: z.string().min(8),
  ADMIN_NAME: z.string().default("Platform Admin"),
  /** Proxy hops in front of the API. Unset: 1 in production, none otherwise. */
  TRUST_PROXY: z.coerce.number().int().min(0).optional(),
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
});

export const env = EnvSchema.parse(process.env);
