import { prisma } from "../../infrastructure/prisma.js";
import { AppError } from "../../shared/http.js";

export type AuthContext = { ownerId: number; role: string };

/** City ids a user may moderate. `null` means unrestricted (global admin). */
export async function moderatedCityIds(auth: AuthContext): Promise<number[] | null> {
  if (auth.role === "admin") return null;
  const rows = await prisma.cityModerator.findMany({
    where: { ownerId: auth.ownerId },
    select: { cityId: true },
  });
  return rows.map((r) => r.cityId);
}

export async function assertCityInScope(auth: AuthContext, cityId: number): Promise<void> {
  const scope = await moderatedCityIds(auth);
  if (scope === null) return;
  if (!scope.includes(cityId)) {
    throw new AppError(403, "FORBIDDEN", "Not a moderator for this city");
  }
}