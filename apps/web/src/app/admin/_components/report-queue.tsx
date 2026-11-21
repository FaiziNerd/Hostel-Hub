"use client";

import Link from "next/link";
import type { AdminReport } from "@/lib/api";
import { formatDateTime } from "@/lib/format";

export function ReportQueue({
  reports,
  busyId,
  onResolve,
}: {
  reports: AdminReport[];
  busyId: number | null;
  onResolve: (reportId: number, status: "resolved" | "dismissed", unpublish?: boolean) => Promise<void>;
}) {
  return (
    <section className="mt-10">
      <h2 className="hh-section-title text-xl">Open reports</h2>
      <div className="mt-3 space-y-2">
        {reports.length === 0 && (
          <p className="hh-empty">No open reports.</p>
        )}
        {reports.map((r) => (
          <div key={r.id} className="border-b border-[var(--border)] py-3">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-medium tracking-[-0.02em]">
                  <Link href={`/hostels/${r.hostel.id}`} className="hover:text-[var(--muted-foreground)]">
                    {r.hostel.name}
                  </Link>{" "}
                  · {r.reason}
                </p>
                {r.note && <p className="mt-1 text-sm text-[var(--muted-foreground)]">{r.note}</p>}
                <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                  {formatDateTime(r.createdAt)} · listing{" "}
                  {r.hostel.isActive ? "active" : "hidden"}
                </p>
              </div>
              <div className="grid w-full grid-cols-1 gap-2 sm:w-auto sm:grid-cols-3">
                <button
                  type="button"
                  disabled={busyId === r.id}
                  onClick={() => void onResolve(r.id, "dismissed")}
className="min-h-11 rounded-full bg-white px-4 py-2 text-sm ring-1 ring-[var(--border)] disabled:opacity-60"
                >
                  Dismiss
                </button>
                <button
                  type="button"
                  disabled={busyId === r.id}
                  onClick={() => void onResolve(r.id, "resolved")}
className="min-h-11 rounded-full bg-[var(--primary)] px-4 py-2 text-sm font-medium tracking-[-0.02em] text-white disabled:opacity-60"
                >
                  Resolve
                </button>
                <button
                  type="button"
                  disabled={busyId === r.id}
                  onClick={() => void onResolve(r.id, "resolved", true)}
                  className="min-h-11 rounded-full bg-red-700 px-4 py-2 text-sm font-medium tracking-[-0.02em] text-white disabled:opacity-60"
                >
                  Unpublish
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
