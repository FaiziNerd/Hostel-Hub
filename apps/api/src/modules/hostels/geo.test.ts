import { describe, expect, it } from "vitest";
import { isPostgisUnavailable } from "./geo.js";

describe("isPostgisUnavailable", () => {
  it("detects missing PostGIS functions", () => {
    expect(isPostgisUnavailable(new Error('function st_distance(geography, geography) does not exist'))).toBe(true);
    expect(isPostgisUnavailable(new Error('type "geography" does not exist'))).toBe(true);
    expect(isPostgisUnavailable(new Error('column "location" does not exist'))).toBe(true);
  });

  it("leaves unrelated errors alone", () => {
    expect(isPostgisUnavailable(new Error("relation hostels does not exist"))).toBe(false);
  });
});
