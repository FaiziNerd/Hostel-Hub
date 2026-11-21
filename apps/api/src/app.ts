import express from "express";
import cors from "cors";
import helmet from "helmet";
import path from "node:path";
import { env } from "./config/env.js";
import { errorHandler } from "./shared/http.js";
import { publicWriteLimiter, writeLimiter } from "./shared/rate-limits.js";
import { authRouter } from "./modules/auth/auth.routes.js";
import { hostelsOwnerRouter, hostelsPublicRouter } from "./modules/hostels/hostel.routes.js";
import { locationsRouter } from "./modules/locations/locations.routes.js";
import { adminRouter } from "./modules/admin/admin.routes.js";

export function createApp() {
  const app = express();

  // Behind Railway/Render the socket peer is the platform proxy. Trusting one hop
  // makes req.ip the real client, which the per-IP rate limits depend on.
  app.set("trust proxy", env.TRUST_PROXY ?? (env.NODE_ENV === "production" ? 1 : false));

  app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
  app.use(
    cors({
      origin: env.CORS_ORIGIN.split(",").map((s) => s.trim()),
      credentials: true,
    }),
  );
  app.use(express.json({ limit: "1mb" }));
  app.use("/uploads", express.static(path.resolve(env.UPLOAD_DIR)));

  app.get("/health", (_req, res) => {
    res.json({ ok: true, service: "hostel-hub-api" });
  });

  const api = express.Router();
  api.use("/auth", writeLimiter, authRouter);
  api.use("/locations", locationsRouter);
  api.use("/hostels", publicWriteLimiter, hostelsPublicRouter);
  api.use("/owner/hostels", writeLimiter, hostelsOwnerRouter);
  api.use("/admin", writeLimiter, adminRouter);

  app.use("/api/v1", api);
  app.use(errorHandler);
  return app;
}
