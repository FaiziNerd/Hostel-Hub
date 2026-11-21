/**
 * What to do when someone submits a review for a hostel.
 *
 * Every new or replaced review is stored with isApproved = false, so nothing
 * here can change a hostel's public rating on its own; a moderator still has
 * to approve it. This policy only decides how repeat submissions from the
 * same email address are handled.
 */

export type PriorReview = {
  id: number;
  isApproved: boolean;
  createdAt: Date;
};

export type ReviewDecision =
  | { action: "create" }
  | { action: "replace"; reviewId: number }
  | { action: "reject"; message: string };

export function decideReviewSubmission(prior: PriorReview | null, now: Date): ReviewDecision {
  if (!prior) return { action: "create" };

  // TODO(Wasiq): choose the policy for a second review from the same email.
  // Options:
  //   - reject always: one review per email per hostel, simplest and hardest to game
  //   - replace: lets a student update their review (e.g. after a semester), but
  //     replacing an approved review sends it back to the moderation queue
  //   - time-gated: reject inside a cooldown (e.g. 30 days), replace after it
  // `now` is passed in so a time-gated rule stays easy to unit test.
  void now;
  return { action: "reject", message: "You have already reviewed this hostel." };
}
