import { describe, expect, it, vi } from "vitest";
import { assertCityInScope, moderatedCityIds } from "./moderation.scope.js";
import { prisma } from "../../infrastructure/prisma.js";

vi.mock("../../infrastructure/prisma.js", () => ({
  prisma: {
    cityModerator: {
      findMany: vi.fn(),
    },
  },
}));

describe("City Moderator authorization and data scoping", () => {
  it("global admin returns null scope (unrestricted across all cities)", async () => {
    const adminAuth = { ownerId: 1, role: "admin" };
    const scope = await moderatedCityIds(adminAuth);
    expect(scope).toBeNull();

    // assertCityInScope should not throw for any city for global admin
    await expect(assertCityInScope(adminAuth, 1)).resolves.toBeUndefined();
    await expect(assertCityInScope(adminAuth, 999)).resolves.toBeUndefined();
  });

  it("city moderator is strictly scoped to assigned cities", async () => {
    const moderatorAuth = { ownerId: 42, role: "moderator" };

    // Mock prisma.cityModerator.findMany to return cityId 2 (e.g. Lahore)
    vi.mocked(prisma.cityModerator.findMany).mockResolvedValueOnce([
      { ownerId: 42, cityId: 2, createdAt: new Date() },
    ] as never);

    const scope = await moderatedCityIds(moderatorAuth);
    expect(scope).toEqual([2]);

    // Allowed in assigned city
    vi.mocked(prisma.cityModerator.findMany).mockResolvedValueOnce([
      { ownerId: 42, cityId: 2, createdAt: new Date() },
    ] as never);
    await expect(assertCityInScope(moderatorAuth, 2)).resolves.toBeUndefined();

    // Forbidden in unassigned city (e.g. Islamabad or Karachi)
    vi.mocked(prisma.cityModerator.findMany).mockResolvedValueOnce([
      { ownerId: 42, cityId: 2, createdAt: new Date() },
    ] as never);
    await expect(assertCityInScope(moderatorAuth, 1)).rejects.toThrow(
      "Not a moderator for this city",
    );
  });

  it("moderator without assigned cities cannot moderate any city", async () => {
    const unassignedAuth = { ownerId: 99, role: "moderator" };

    vi.mocked(prisma.cityModerator.findMany).mockResolvedValueOnce([]);
    const scope = await moderatedCityIds(unassignedAuth);
    expect(scope).toEqual([]);

    vi.mocked(prisma.cityModerator.findMany).mockResolvedValueOnce([]);
    await expect(assertCityInScope(unassignedAuth, 1)).rejects.toThrow(
      "Not a moderator for this city",
    );
  });
});
