import type { NextFunction, Request, Response } from "express";
import { OwnerLoginSchema, OwnerRegisterSchema, RefreshTokenSchema } from "@hostel-hub/shared";
import {
  loginOwner,
  refreshAccessToken,
  registerOwner,
  verifyAccessToken,
} from "./auth.service.js";
import { AppError, ok, validate } from "../../shared/http.js";

export const authRouterHandlers = {
  register: [
    validate({ body: OwnerRegisterSchema }),
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const owner = await registerOwner(req.body);
        return ok(res, owner, 201);
      } catch (error) {
        next(error);
      }
    },
  ],
  login: [
    validate({ body: OwnerLoginSchema }),
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const result = await loginOwner(req.body);
        return ok(res, result);
      } catch (error) {
        next(error);
      }
    },
  ],
  refresh: [
    validate({ body: RefreshTokenSchema }),
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        return ok(res, await refreshAccessToken(req.body.refreshToken));
      } catch (error) {
        next(error);
      }
    },
  ],
};

export async function requireAuth(req: Request, _res: Response, next: NextFunction) {
  try {
    const header = req.headers.authorization;
    if (!header?.startsWith("Bearer ")) {
      throw new AppError(401, "UNAUTHORIZED", "Missing bearer token");
    }
    const token = header.slice(7);
    const payload = await verifyAccessToken(token);
    resLocalsAuth(req, payload);
    next();
  } catch (error) {
    next(error instanceof AppError ? error : new AppError(401, "UNAUTHORIZED", "Invalid token"));
  }
}

export function requireAdmin(req: Request, _res: Response, next: NextFunction) {
  const auth = getAuth(req);
  if (auth.role !== "admin") {
    return next(new AppError(403, "FORBIDDEN", "Admin only"));
  }
  next();
}

export function requireModerator(req: Request, _res: Response, next: NextFunction) {
  const auth = getAuth(req);
  if (auth.role !== "admin" && auth.role !== "moderator") {
    return next(new AppError(403, "FORBIDDEN", "Moderator or admin only"));
  }
  next();
}

function resLocalsAuth(req: Request, payload: { sub: string; role: string; email: string }) {
  (req as Request & { auth?: unknown }).auth = {
    ownerId: Number(payload.sub),
    role: payload.role,
    email: payload.email,
  };
}

export function getAuth(req: Request) {
  const auth = (req as Request & { auth?: { ownerId: number; role: string; email: string } }).auth;
  if (!auth) throw new AppError(401, "UNAUTHORIZED", "Not authenticated");
  return auth;
}
