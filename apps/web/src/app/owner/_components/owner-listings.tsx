"use client";

import Link from "next/link";
import type { OwnerHostel } from "@/lib/api";
import { formatNumber } from "@/lib/format";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function OwnerListings({
  hostels,
  loading,
  error,
  editLoading,
  onEdit,
}: {
  hostels: OwnerHostel[];
  loading: boolean;
  error: string | null;
  editLoading: boolean;
  onEdit: (id: number) => void;
}) {
  return (
    <section className="mt-8">
      <h2 className="hh-section-title text-xl">Your listings</h2>
      {error && (
        <p className="mt-2 hh-error" role="alert">
          {error}
        </p>
      )}
      {loading && (
        <div className="mt-3 border-t border-[var(--border)]" aria-live="polite" aria-busy="true">
          <span className="sr-only">Loading your listings…</span>
          {Array.from({ length: 2 }).map((_, i) => (
            <div key={i} className="hh-skeleton-row !py-3">
              <div className="hh-skeleton h-4 w-2/5" />
              <div className="hh-skeleton mt-2 h-3 w-1/3" />
            </div>
          ))}
        </div>
      )}
      <div className="mt-3 space-y-0 border-t border-[var(--border)]">
        {!loading && hostels.length === 0 && (
          <p className="hh-empty mt-3">No listings yet - add your first hostel below.</p>
        )}
        {hostels.map((h) => (
          <div
            key={h.id}
            className="hh-row !flex !flex-wrap !items-center !justify-between gap-3 !py-3"
          >
            <div className="min-w-0 flex-1">
              <Link
                href={`/hostels/${h.id}`}
                className="block truncate font-medium tracking-[-0.02em] transition-[color,filter] duration-[140ms] ease-[cubic-bezier(0.16,1,0.3,1)] hover:text-[var(--muted-foreground)]"
              >
                {h.name}
              </Link>
              <p className="hh-nums break-words text-sm text-[var(--muted-foreground)]">
                {formatNumber(h.availableBeds)} beds · {formatNumber(h.views)} views (90d) ·{" "}
                {formatNumber(h.inquiries)} inquiries (90d)
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium tracking-[-0.02em]">
              <span className={`hh-tag ${h.isVerified ? "" : "hh-tag-warn"}`}>
                {h.isVerified ? "Verified" : "Unverified"}
              </span>
              <span className={`hh-tag ${h.isActive ? "" : "hh-tag-warn"}`}>
                {h.isActive ? "Active" : "Hidden"}
              </span>
              <button
                type="button"
                className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "text-xs")}
                onClick={() => onEdit(h.id)}
                disabled={editLoading}
              >
                Edit
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
