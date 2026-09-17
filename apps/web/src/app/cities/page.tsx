import type { Metadata } from "next";
import Link from "next/link";
import { serverApi } from "@/lib/server-api";
import { PageShell } from "@/components/page-shell";

export const metadata: Metadata = {
  title: "Cities - Hostel Hub",
  description:
    "Student hostel discovery by city in Pakistan. Islamabad is in beta; more cities are planned.",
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
      <h1 className="hh-page-title">Cities</h1>
      <p className="hh-page-lede">
        Hostel Hub rolls out city by city. Search only opens when a city has enough listings.
      </p>

      {error && (
        <p className="hh-error mt-6" role="alert">
          {error}
        </p>
      )}

      <section className="mt-10">
        <h2 className="hh-section-title">Open now</h2>
        <div className="mt-3 border-t border-[var(--border)]">
          {open.length === 0 && !error && (
            <p className="hh-empty mt-3">No cities open for search yet.</p>
          )}
          {open.map((c) => (
            <Link key={c.id} href={`/cities/${c.slug}`} className="hh-row">
              <div className="flex items-baseline justify-between gap-4">
                <div>
                  <p className="font-medium tracking-[-0.02em] text-[var(--color-ink)]">{c.name}</p>
                  <p className="mt-0.5 text-sm text-[var(--muted-foreground)]">{c.province}</p>
                </div>
                <span className="hh-tag shrink-0">{statusLabel(c.launchStatus)}</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {planned.length > 0 && (
        <section className="mt-10">
          <h2 className="hh-section-title">Coming next</h2>
          <div className="mt-3 border-t border-[var(--border)]">
            {planned.map((c) => (
              <Link key={c.id} href={`/cities/${c.slug}`} className="hh-row">
                <div className="flex items-baseline justify-between gap-4">
                  <div>
                    <p className="font-medium tracking-[-0.02em] text-[var(--color-ink)]">{c.name}</p>
                    <p className="mt-0.5 text-sm text-[var(--muted-foreground)]">{c.province}</p>
                  </div>
                  <span className="hh-tag hh-tag-warn shrink-0">{statusLabel(c.launchStatus)}</span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </PageShell>
  );
}
