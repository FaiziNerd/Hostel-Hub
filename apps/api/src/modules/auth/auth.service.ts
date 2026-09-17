import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { env } from "../../config/env.js";
import { prisma } from "../../infrastructure/prisma.js";
import { AppError } from "../../shared/http.js";
import type { OwnerLogin, OwnerRegister } from "@hostel-hub/shared";
import type { OwnerRole } from "@prisma/client";

const accessSecret = new TextEncoder().encode(env.JWT_ACCESS_SECRET);
const refreshSecret = new TextEncoder().encode(env.JWT_REFRESH_SECRET);

export type AuthTokenPayload = {
  sub: string;
  role: OwnerRole;
  email: string;
};

function parseExpiry(exp: string): string {
  return exp;
}

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hash: string) {
  return bcrypt.compare(password, hash);
}

export async function signAccessToken(payload: AuthTokenPayload) {
  return new SignJWT({ role: payload.role, email: payload.email })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime(parseExpiry(env.JWT_ACCESS_EXPIRES))
    .sign(accessSecret);
}

export async function signRefreshToken(payload: AuthTokenPayload) {
  return new SignJWT({ role: payload.role, email: payload.email })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime(parseExpiry(env.JWT_REFRESH_EXPIRES))
    .sign(refreshSecret);
}

export async function verifyAccessToken(token: string): Promise<AuthTokenPayload> {
  const { payload } = await jwtVerify(token, accessSecret);
  if (!payload.sub || typeof payload.role !== "string" || typeof payload.email !== "string") {
    throw new AppError(401, "INVALID_TOKEN", "Invalid access token");
  }
  return { sub: payload.sub, role: payload.role as OwnerRole, email: payload.email };
}

export async function refreshAccessToken(token: string) {
  try {
    const { payload } = await jwtVerify(token, refreshSecret);
    const ownerId = Number(payload.sub);
    if (!Number.isInteger(ownerId) || ownerId <= 0) {
      throw new Error("Invalid subject");
    }
    const owner = await prisma.owner.findUnique({ where: { id: ownerId } });
    if (!owner) throw new Error("Owner not found");
    const nextPayload: AuthTokenPayload = {
      sub: String(owner.id),
      role: owner.role,
      email: owner.email,
    };
    return {
      accessToken: await signAccessToken(nextPayload),
      refreshToken: await signRefreshToken(nextPayload),
      owner: sanitizeOwner(owner),
    };
  } catch {
    throw new AppError(401, "INVALID_REFRESH_TOKEN", "Session expired. Please sign in again.");
  }
}

export async function registerOwner(input: OwnerRegister) {
  const existing = await prisma.owner.findUnique({ where: { email: input.email.toLowerCase() } });
  if (existing) throw new AppError(409, "EMAIL_TAKEN", "Email already registered");

  const owner = await prisma.owner.create({
    data: {
      email: input.email.toLowerCase(),
      name: input.name,
      phone: normalizePkPhone(input.phone),
      passwordHash: await hashPassword(input.password),
      role: "owner",
      isVerified: false,
    },
  });

  return sanitizeOwner(owner);
}

export async function loginOwner(input: OwnerLogin) {
  const owner = await prisma.owner.findUnique({ where: { email: input.email.toLowerCase() } });
  if (!owner || !(await verifyPassword(input.password, owner.passwordHash))) {
    throw new AppError(401, "INVALID_CREDENTIALS", "Invalid email or password");
  }

  const payload: AuthTokenPayload = {
    sub: String(owner.id),
    role: owner.role,
    email: owner.email,
  };

  return {
    accessToken: await signAccessToken(payload),
    refreshToken: await signRefreshToken(payload),
    owner: sanitizeOwner(owner),
  };
}

export function sanitizeOwner(owner: {
  id: number;
  email: string;
  name: string;
  phone: string;
  role: OwnerRole;
  isVerified: boolean;
}) {
  return {
    id: owner.id,
    email: owner.email,
    name: owner.name,
    phone: owner.phone,
    role: owner.role,
    isVerified: owner.isVerified,
  };
}

export function normalizePkPhone(phone: string): string {
  // Strip the international access prefix first so "0092 300 1234567" is
  // treated the same as "+92 300 1234567".
  let digits = phone.replace(/\D/g, "");
  if (digits.startsWith("00")) digits = digits.slice(2);
  if (digits.startsWith("92") && digits.length >= 12) return `+${digits}`;
  if (digits.startsWith("0") && digits.length === 11) return `+92${digits.slice(1)}`;
  if (digits.length === 10) return `+92${digits}`;
  return `+${digits}`;
}
