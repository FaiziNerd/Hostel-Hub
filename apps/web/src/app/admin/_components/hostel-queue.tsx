"use client";

import Link from "next/link";
import type { AdminHostel } from "@/lib/api";
import type { HostelFilter } from "./use-moderation-queue";

export function HostelQueue({
  hostels,
  filter,
  busyId,
  onFilter,
  onVerify,
  onFeature,
}: {
  hostels: AdminHostel[];
  filter: HostelFilter;
  busyId: number | null;
  onFilter: (filter: HostelFilter) => void;
  onVerify: (hostel: AdminHostel) => Promise<void>;
  onFeature: (hostel: AdminHostel) => Promise<void>;
}) {
  return (
    <section className="mt-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="hh-section-title text-xl">Hostels</h2>
        <div className="flex gap-2 text-sm">
          {(
            [
              ["unverified", "Unverified"],
              ["inactive", "Hidden"],
              ["all", "All"],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              aria-pressed={filter === value}
              onClick={() => onFilter(value)}
              className="hh-seg"
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-3 space-y-2">
        {hostels.length === 0 && (
          <p className="hh-empty">Nothing in this filter.</p>
        )}
        {hostels.map((h) => (
          <div
            key={h.id}
            className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border)] py-3"
          >
            <div className="min-w-0 flex-1">
              <Link href={`/hostels/${h.id}`} className="block truncate font-medium tracking-[-0.02em] hover:text-[var(--muted-foreground)]">
                {h.name}
              </Link>
              <p className="break-words text-sm text-[var(--muted-foreground)]">
                {h.city.name} · {h.address}
              </p>
              <p className="break-words text-sm text-[var(--muted-foreground)]">
                Owner {h.owner.name} · {h.owner.phone} · {h.imageCount} photos · {h.reportCount}{" "}
                reports
              </p>
            </div>
            <div className="flex w-full flex-wrap gap-2 sm:w-auto">
              <span className="hh-tag">
                {h.isVerified ? "Verified" : "Unverified"}
              </span>
              <span className="hh-tag">
                {h.isActive ? "Active" : "Hidden"}
              </span>
              <button
                type="button"
                disabled={busyId === h.id}
                onClick={() => void onVerify(h)}
                className="min-h-11 rounded-full bg-[var(--primary)] px-4 py-2 text-sm font-medium tracking-[-0.02em] text-white disabled:opacity-60"
              >
                {h.isVerified ? "Unverify" : "Verify"}
              </button>
              <button
                type="button"
                disabled={busyId === h.id}
                onClick={() => void onFeature(h)}
                className="hh-btn hh-btn-ghost !min-h-11 !px-4"
              >
                {h.isFeatured ? "Unfeature" : "Feature"}
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
