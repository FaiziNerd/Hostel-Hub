import { describe, expect, it } from "vitest";
import { analyticsCutoff } from "./retention.js";

describe("analytics retention", () => {
  it("calculates a 90-day cutoff", () => {
    const now = new Date("2026-09-18T00:00:00.000Z");
    expect(analyticsCutoff(90, now).toISOString()).toBe("2026-06-20T00:00:00.000Z");
  });

  it("rejects unsafe retention values", () => {
    expect(() => analyticsCutoff(0)).toThrow("positive integer");
    expect(() => analyticsCutoff(1.5)).toThrow("positive integer");
  });
});
