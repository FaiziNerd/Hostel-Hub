import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, MapPinned } from "lucide-react";
import { serverApi } from "@/lib/server-api";
import { PageShell } from "@/components/page-shell";

export const metadata: Metadata = {
  title: "Cities - Hostel Hub",
  description:
    "Student hostel discovery across Islamabad, Rawalpindi, Lahore, and Karachi.",
};

function statusLabel(status: string) {
  if (status === "live") return "Live";
  if (status === "beta") return "Beta";
  return "Coming soon";
}

export default async function CitiesIndexPage() {
  let cities: Awaited<ReturnType<typeof serverApi.cities>> = [];
  let error: string | null = null;
  try {
    cities = await serverApi.cities({ includePlanned: true });
  } catch (e) {
    error = e instanceof Error ? e.message : "Could not load cities";
  }

  const open = cities.filter((c) => c.launchStatus === "live" || c.launchStatus === "beta");
  const planned = cities.filter((c) => c.launchStatus === "planned");

  return (
    <PageShell width="content">
      <header className="hh-page-header">
        <p className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-[#17714a]">
          <MapPinned className="size-4" /> Pakistan, city by city
        </p>
        <h1 className="hh-page-title">Find your city.</h1>
        <p className="hh-page-lede">
          Browse beta listings in Islamabad, Rawalpindi, Lahore, and Karachi. More cities will follow as useful inventory grows.
        </p>
      </header>

      {error && (
        <p className="hh-error mt-6" role="alert">
          {error}
        </p>
      )}

      <section className="mt-14">
        <h2 className="hh-section-title">Open now</h2>
        <div className="mt-5 border-t border-[var(--border)]">
          {open.length === 0 && !error && (
            <p className="hh-empty mt-3">No cities open for search yet.</p>
          )}
          {open.map((c) => (
            <Link key={c.id} href={`/cities/${c.slug}`} className="hh-row hh-city-row group">
              <div className="flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="hh-city-name truncate font-[family-name:var(--font-sign)] text-2xl font-semibold tracking-[-0.035em] text-[var(--color-ink)]">{c.name}</p>
                  <p className="hh-city-meta mt-0.5 text-sm text-[var(--muted-foreground)]">{c.province}</p>
                </div>
                <div className="flex items-center gap-4">
                  <span className="hh-tag shrink-0">{statusLabel(c.launchStatus)}</span>
                  <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {planned.length > 0 && (
        <section className="mt-14">
          <h2 className="hh-section-title">Coming next</h2>
          <div className="mt-3 border-t border-[var(--border)]">
            {planned.map((c) => (
              <Link key={c.id} href={`/cities/${c.slug}`} className="hh-row hh-city-row group">
                <div className="flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="hh-city-name truncate font-[family-name:var(--font-sign)] text-2xl font-semibold tracking-[-0.035em] text-[var(--color-ink)]">{c.name}</p>
                    <p className="hh-city-meta mt-0.5 text-sm text-[var(--muted-foreground)]">{c.province}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="hh-tag hh-tag-warn shrink-0">{statusLabel(c.launchStatus)}</span>
                    <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </PageShell>
  );
}
