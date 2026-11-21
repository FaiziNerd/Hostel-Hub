"use client";

import Link from "next/link";
import type { AdminReview } from "@/lib/api";
import { formatDateTime } from "@/lib/format";

export function ReviewQueue({
  reviews,
  busyId,
  onModerate,
}: {
  reviews: AdminReview[];
  busyId: number | null;
  onModerate: (id: number, isApproved: boolean) => Promise<void>;
}) {
  const pending = reviews.filter((r) => !r.isApproved).length;
  return (
    <section className="mt-10">
      <h2 className="hh-section-title text-xl">
        Reviews
        {pending > 0 && (
          <span className="hh-tag hh-tag-warn ml-3 align-middle text-sm">
            {pending} awaiting approval
          </span>
        )}
      </h2>
      <div className="mt-3 space-y-2">
        {reviews.length === 0 && <p className="hh-empty">No reviews yet.</p>}
        {reviews.map((review) => (
          <div key={review.id} className="border-b border-[var(--border)] py-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="max-w-2xl">
                <p className="font-medium">{review.rating}/5 for{" "}
                  <Link href={`/hostels/${review.hostel.id}`}>{review.hostel.name}</Link>
                </p>
                <p className="text-sm text-[var(--muted-foreground)]">
                  {review.authorName} · {formatDateTime(review.createdAt)}
                </p>
                {review.comment && <p className="mt-2 text-sm">{review.comment}</p>}
              </div>
              <div className="flex gap-2">
                <span className={`hh-tag ${review.isApproved ? "" : "hh-tag-warn"}`}>
                  {review.isApproved ? "Visible" : "Hidden"}
                </span>
                <button
                  type="button"
                  className="hh-btn hh-btn-ghost !min-h-11 !px-4"
                  disabled={busyId === review.id}
                  onClick={() => void onModerate(review.id, !review.isApproved)}
                >
                  {review.isApproved ? "Hide" : "Approve"}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
