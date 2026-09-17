import { Suspense } from "react";
import { PageHeader, PageShell } from "@/components/page-shell";
import { DiscoverClient } from "./discover-client";

function DiscoverFallback() {
  return (
    <PageShell width="wide">
      <PageHeader
        title="Discover"
        lede="Checking your location…"
        actions={
          <div className="hh-filters">
            <label className="flex min-w-0 flex-col text-sm font-medium tracking-[-0.02em] text-[var(--color-ink)]">
              City
              <select className="hh-field" defaultValue="islamabad">
                <option value="islamabad">Islamabad</option>
              </select>
            </label>
            <label className="flex min-w-0 flex-col text-sm font-medium tracking-[-0.02em] text-[var(--color-ink)]">
              Gender
              <select className="hh-field" defaultValue="">
                <option value="">Any</option>
              </select>
            </label>
            <label className="flex min-w-0 flex-col text-sm font-medium tracking-[-0.02em] text-[var(--color-ink)]">
              Area
              <select className="hh-field" defaultValue="">
                <option value="">Any</option>
              </select>
            </label>
            <label className="flex min-w-0 flex-col text-sm font-medium tracking-[-0.02em] text-[var(--color-ink)]">
              University
              <select className="hh-field" defaultValue="">
                <option value="">Any</option>
              </select>
            </label>
            <label className="flex min-w-0 flex-col text-sm font-medium tracking-[-0.02em] text-[var(--color-ink)]">
              Max price
              <select className="hh-field" defaultValue="">
                <option value="">Any</option>
              </select>
            </label>
          </div>
        }
      />
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
        <div className="order-2 lg:order-1">
          <div className="hh-map-frame hh-skeleton h-[min(42vh,320px)] sm:h-[380px] lg:h-[420px]" />
        </div>
        <div className="order-1 lg:order-2">
          <div aria-live="polite" aria-busy="true" className="border-t border-[var(--border)]">
            <span className="sr-only">Loading hostels…</span>
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="hh-skeleton-row">
                <div className="hh-skeleton h-4 w-2/3" />
                <div className="hh-skeleton mt-2 h-3 w-11/12" />
                <div className="hh-skeleton mt-2 h-3 w-1/3" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </PageShell>
  );
}

export default function DiscoverPage() {
  return (
    <Suspense fallback={<DiscoverFallback />}>
      <DiscoverClient />
    </Suspense>
  );
}
