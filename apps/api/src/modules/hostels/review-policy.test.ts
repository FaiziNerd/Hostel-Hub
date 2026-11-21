import { describe, expect, it } from "vitest";
import { decideReviewSubmission } from "./review-policy.js";

const now = new Date("2026-11-21T12:00:00Z");

describe("decideReviewSubmission", () => {
  it("creates a review when this email has not reviewed the hostel", () => {
    expect(decideReviewSubmission(null, now)).toEqual({ action: "create" });
  });

  it("never lets a repeat submission become a second, separate review", () => {
    const prior = { id: 7, isApproved: true, createdAt: new Date("2026-11-20T12:00:00Z") };
    expect(decideReviewSubmission(prior, now).action).not.toBe("create");
  });
});
