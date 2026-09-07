import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import path from "node:path";
import { env } from "./config/env.js";
import { errorHandler } from "./shared/http.js";
import { authRouter } from "./modules/auth/auth.routes.js";
import { hostelsOwnerRouter, hostelsPublicRouter } from "./modules/hostels/hostel.routes.js";
import { locationsRouter } from "./modules/locations/locations.routes.js";
import { adminRouter } from "./modules/admin/admin.routes.js";

export function createApp() {
  const app = express();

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

  // Only throttle mutating requests — GETs (admin/owner dashboards) must not share this budget.
  const writeLimiter = rateLimit({
    windowMs: 60_000,
    max: 60,
    standardHeaders: true,
    legacyHeaders: false,
    skip: (req) => req.method === "GET" || req.method === "HEAD" || req.method === "OPTIONS",
  });

  const api = express.Router();
  api.use("/auth", writeLimiter, authRouter);
  api.use("/locations", locationsRouter);
  api.use("/hostels", hostelsPublicRouter);
  api.use("/owner/hostels", writeLimiter, hostelsOwnerRouter);
  api.use("/admin", writeLimiter, adminRouter);

  app.use("/api/v1", api);
  app.use(errorHandler);
  return app;
}
