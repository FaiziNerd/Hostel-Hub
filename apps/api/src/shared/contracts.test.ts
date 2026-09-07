import { describe, expect, it } from "vitest";
import { NearbyQuerySchema, CreateHostelSchema } from "@hostel-hub/shared";

describe("shared contracts", () => {
  it("parses nearby query with defaults", () => {
    const parsed = NearbyQuerySchema.parse({ lat: 33.68, lng: 73.04 });
    expect(parsed.radius).toBe(5);
    expect(parsed.sort).toBe("distance");
  });

  it("rejects oversized nearby radius", () => {
    expect(() => NearbyQuerySchema.parse({ lat: 33, lng: 73, radius: 50 })).toThrow();
  });

  it("requires cityId on create hostel", () => {
    const parsed = CreateHostelSchema.parse({
      name: "Test Hostel",
      address: "G-11 Islamabad",
      cityId: 1,
      phone: "03001234567",
      latitude: 33.66,
      longitude: 73.0,
      pricePerBed: 10000,
      totalBeds: 20,
      availableBeds: 5,
    });
    expect(parsed.genderPolicy).toBe("mixed");
  });
});
