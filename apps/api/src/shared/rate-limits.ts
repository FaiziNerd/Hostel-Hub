import rateLimit from "express-rate-limit";

const isRead = (method: string) => method === "GET" || method === "HEAD" || method === "OPTIONS";

/** Same envelope as errorHandler, so the web client can show the message. */
const limited = (code: string, message: string) => ({
  success: false,
  error: { code, message },
});

/**
 * Per-IP budget for authenticated writes (auth, owner, admin).
 * GETs are skipped so dashboards that poll do not burn the budget.
 * Relies on `trust proxy` being set in app.ts; without it every user behind
 * Railway/Render shares the proxy's IP and therefore one bucket.
 */
export const writeLimiter = rateLimit({
  windowMs: 60_000,
  limit: 60,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  skip: (req) => isRead(req.method),
  message: limited("RATE_LIMITED", "Too many requests. Wait a minute and try again."),
});

/** Anonymous writes on public hostel routes: inquiries, reports, reviews. */
export const publicWriteLimiter = rateLimit({
  windowMs: 60_000,
  limit: 20,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  skip: (req) => isRead(req.method),
  message: limited("RATE_LIMITED", "Too many requests. Wait a minute and try again."),
});

/** Reviews move a hostel's public rating, so they get a much tighter budget. */
export const reviewLimiter = rateLimit({
  windowMs: 60 * 60_000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: limited("REVIEW_RATE_LIMITED", "Too many reviews from this network. Try again later."),
});
