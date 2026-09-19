import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { formatNumber, formatPkrBed } from "@/lib/format";
import { serverApi, type CitySeo } from "@/lib/server-api";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { PageShell } from "@/components/page-shell";

type Props = { params: Promise<{ slug: string }> };

async function loadCity(slug: string): Promise<CitySeo | null> {
  try {
    return await serverApi.city(slug);
  } catch {
    return null;
  }
}

export async function generateStaticParams() {
  try {
    const cities = await serverApi.cities({ includePlanned: true });
    return cities.map((c) => ({ slug: c.slug }));
  } catch {
    return [{ slug: "islamabad" }, { slug: "lahore" }, { slug: "karachi" }, { slug: "rawalpindi" }];
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const city = await loadCity(slug);
  if (!city) {
    return { title: "City not found - Hostel Hub" };
  }
  const open = city.launchStatus === "live" || city.launchStatus === "beta";
  return {
    title: open
      ? `Student hostels in ${city.name} - Hostel Hub`
      : `${city.name} hostels coming soon - Hostel Hub`,
    description: open
      ? `Browse verified and unverified student hostels in ${city.name}. Filter on the map, then call or WhatsApp the owner.`
      : `Hostel Hub is not searchable in ${city.name} yet. Owners can still register; students get a city page when supply is ready.`,
  };
}

export default async function CityPage({ params }: Props) {
  const { slug } = await params;
  const city = await loadCity(slug);
  if (!city) notFound();

  const open = city.launchStatus === "live" || city.launchStatus === "beta";
  const twin =
    slug === "islamabad"
      ? { slug: "rawalpindi", name: "Rawalpindi" }
      : slug === "rawalpindi"
        ? { slug: "islamabad", name: "Islamabad" }
        : null;

  const [universities, areas, hostels] = await Promise.all([
    serverApi.universities(slug).catch(() => []),
    serverApi.areas(slug).catch(() => []),
    open ? serverApi.hostels(slug, 12).catch(() => []) : Promise.resolve([]),
  ]);

  const discoverHref =
    twin
      ? `/discover?city=islamabad%2Crawalpindi`
      : `/discover?city=${encodeURIComponent(slug)}`;

  return (
    <PageShell width="content">
      <p className="hh-tag">{city.province}</p>
      <h1 className="hh-page-title mt-3">{city.name}</h1>
      <p className="hh-page-lede">
        {open
          ? `Student hostels on a map in ${city.name}. No signup. Call or WhatsApp the owner from each listing.`
          : `${city.name} is on the rollout list. Search opens after we have enough verified listings.`}
      </p>

      <div className="mt-6 flex flex-wrap gap-3">
        {open ? (
          <Link href={discoverHref} className={cn(buttonVariants())}>
            Open Discover
          </Link>
        ) : (
          <Link href="/owner" className={cn(buttonVariants())}>
            List a hostel
          </Link>
        )}
        <Link href="/cities" className={cn(buttonVariants({ variant: "ghost" }))}>
          All cities
        </Link>
      </div>

      {twin && (
        <p className="mt-6 text-sm text-[var(--muted-foreground)]">
          Twin city:{" "}
          <Link
            href={`/cities/${twin.slug}`}
            className="font-medium text-[var(--color-ink)] underline underline-offset-2"
          >
            {twin.name}
          </Link>
          {twin && open ? (
            <>
              {" "}
              ·{" "}
              <Link
                href="/discover?city=islamabad%2Crawalpindi"
                className="font-medium text-[var(--color-ink)] underline underline-offset-2"
              >
                Search Islamabad &amp; Rawalpindi
              </Link>
            </>
          ) : null}
        </p>
      )}

      <dl className="mt-10 grid grid-cols-2 gap-6 border-y border-[var(--border)] py-6 sm:grid-cols-3 sm:gap-4">
        <div>
          <dt className="text-xs uppercase tracking-[0.12em] text-[var(--muted-foreground)]">Status</dt>
          <dd className="mt-1 font-medium tracking-[-0.02em] capitalize text-[var(--color-ink)]">
            {city.launchStatus}
          </dd>
        </div>
        <div>
          <dt className="text-xs uppercase tracking-[0.12em] text-[var(--muted-foreground)]">Listings</dt>
          <dd className="hh-nums mt-1 font-medium tracking-[-0.02em] text-[var(--color-ink)]">
            {formatNumber(city.counts?.hostels ?? hostels.length)}
          </dd>
        </div>
        <div>
          <dt className="text-xs uppercase tracking-[0.12em] text-[var(--muted-foreground)]">Unis</dt>
          <dd className="hh-nums mt-1 font-medium tracking-[-0.02em] text-[var(--color-ink)]">
            {formatNumber(city.counts?.universities ?? universities.length)}
          </dd>
        </div>
      </dl>

      {open && (
        <section className="mt-10">
          <h2 className="hh-section-title text-xl">Hostels</h2>
          <div className="mt-3 border-t border-[var(--border)]">
            {hostels.length === 0 ? (
              <p className="hh-empty mt-3">No active listings yet in {city.name}.</p>
            ) : (
              hostels.map((h) => (
                <Link key={h.id} href={`/hostels/${h.id}`} className="hh-row">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate font-medium tracking-[-0.02em] text-[var(--color-ink)]">{h.name}</p>
                      <p className="mt-0.5 line-clamp-2 text-sm text-[var(--muted-foreground)]">
                        {h.address}
                      </p>
                    </div>
                    <span className={`hh-tag shrink-0 ${h.isVerified ? "" : "hh-tag-warn"}`}>
                      {h.isVerified ? "Verified" : "Unverified"}
                    </span>
                  </div>
                  <p className="hh-nums mt-2 text-sm text-[var(--color-ink)]">
                    {formatPkrBed(h.pricePerBed)} · {h.genderPolicy}
                  </p>
                </Link>
              ))
            )}
          </div>
          {hostels.length > 0 && (
            <Link
              href={discoverHref}
              className="mt-4 inline-flex text-sm font-medium tracking-[-0.02em] underline underline-offset-4"
            >
              See all on the map
            </Link>
          )}
        </section>
      )}

      {universities.length > 0 && (
        <section className="mt-10">
          <h2 className="hh-section-title text-xl">Universities</h2>
          <ul className="mt-3 border-t border-[var(--border)]">
            {universities.map((u) => (
              <li key={u.id} className="border-b border-[var(--border)]">
                <Link
                  href={`/discover?city=${encodeURIComponent(slug)}&universityId=${u.id}&mode=city`}
                  className="hh-row flex items-center justify-between text-[var(--color-ink)]"
                >
                  {u.name}<span aria-hidden>↗</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {areas.length > 0 && (
        <section className="mt-10">
          <h2 className="hh-section-title text-xl">Areas</h2>
          <p className="mt-2 flex flex-wrap gap-2">
            {areas.map((a) => (
              <Link
                key={a.id}
                href={`/discover?city=${encodeURIComponent(slug)}&areaId=${a.id}&mode=city`}
                className="hh-chip min-h-11 px-4"
              >
                {a.name}
              </Link>
            ))}
          </p>
        </section>
      )}

      {!open && (
        <section className="mt-10">
          <h2 className="hh-section-title text-xl">For owners</h2>
          <p className="hh-page-lede mt-2">
            Free listing when {city.name} opens. Register now so we can reach you for verification.
          </p>
          <Link href="/owner" className={cn(buttonVariants(), "mt-4")}>
            Owner dashboard
          </Link>
        </section>
      )}
    </PageShell>
  );
}
