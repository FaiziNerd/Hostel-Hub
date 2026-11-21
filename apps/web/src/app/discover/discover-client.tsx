"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import dynamic from "next/dynamic";
import Link from "next/link";
import { List, Map, RotateCcw, SlidersHorizontal } from "lucide-react";
import { api, type City, type HostelCard } from "@/lib/api";
import { HostelListRow } from "@/components/hostel-list-row";
import { PageHeader, PageShell } from "@/components/page-shell";
import { StatusBlock } from "@/components/status-block";
import { buttonVariants } from "@/components/ui/button";

const HostelMap = dynamic(() => import("@/components/hostel-map").then((m) => m.HostelMap), {
  ssr: false,
  loading: () => (
    <div className="hh-map-frame hh-skeleton h-[min(42vh,320px)] sm:h-[380px] lg:h-[420px]" />
  ),
});

function asHostelList(value: unknown): HostelCard[] {
  if (Array.isArray(value)) return value;
  if (value && typeof value === "object" && Array.isArray((value as { items?: unknown }).items)) {
    return (value as { items: HostelCard[] }).items;
  }
  return [];
}

export function DiscoverClient() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [cities, setCities] = useState<City[]>([]);
  const requestedCity = searchParams.get("city")?.trim().toLowerCase() || "";
  const [citySlug, setCitySlug] = useState(requestedCity);
  const [gender, setGender] = useState(searchParams.get("gender") ?? "");
  const [areas, setAreas] = useState<Array<{ id: number; name: string }>>([]);
  const [universities, setUniversities] = useState<Array<{ id: number; name: string }>>([]);
  const [areaId, setAreaId] = useState(searchParams.get("areaId") ?? "");
  const [universityId, setUniversityId] = useState(searchParams.get("universityId") ?? "");
  const [priceMax, setPriceMax] = useState(searchParams.get("priceMax") ?? "");
  // Text search over hostel name/address. `qInput` follows the keyboard; `q` is
  // what we query with, updated after a short pause so we don't fetch per key.
  const [qInput, setQInput] = useState(searchParams.get("q") ?? "");
  const [q, setQ] = useState(() => (searchParams.get("q") ?? "").trim());
  const [hostels, setHostels] = useState<HostelCard[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [cityNotice, setCityNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [geoPending, setGeoPending] = useState(true);
  const [searchMode, setSearchMode] = useState<"nearby" | "city">(
    searchParams.get("mode") === "city" ? "city" : "nearby",
  );
  const [mobileView, setMobileView] = useState<"list" | "map">("list");
  const [selectedHostelId, setSelectedHostelId] = useState<number | null>(null);

  const gpsNearestSlug = useMemo(() => {
    if (!coords || cities.length === 0) return "";
    return cities.reduce((best, city) => {
      const distance = Math.hypot(city.center.lat - coords.lat, city.center.lng - coords.lng);
      const bestDistance = Math.hypot(best.center.lat - coords.lat, best.center.lng - coords.lng);
      return distance < bestDistance ? city : best;
    }).slug;
  }, [cities, coords]);
  // citySlug is the source of truth (dropdown / deep-link). URL must not override a user pick.
  const activeCitySlug = citySlug || gpsNearestSlug;
  const primarySlug = activeCitySlug.split(",")[0]?.trim() || cities[0]?.slug || "";
  const isTwinSearch = activeCitySlug.includes(",");
  const hasIslamabad = cities.some((c) => c.slug === "islamabad");
  const hasRawalpindi = cities.some((c) => c.slug === "rawalpindi");
  const cityInList = cities.some((c) => c.slug === activeCitySlug);

  const selectedCity = useMemo(
    () => cities.find((c) => c.slug === primarySlug) ?? null,
    [cities, primarySlug],
  );
  const hasFilters = Boolean(q || gender || areaId || universityId || priceMax);

  useEffect(() => {
    const next = qInput.trim();
    if (next === q) return;
    const timer = setTimeout(() => {
      setQ(next);
      // Text search runs per city, so a search switches out of "near me".
      if (next) setSearchMode("city");
    }, 350);
    return () => clearTimeout(timer);
  }, [qInput, q]);

  useEffect(() => {
    const params = new URLSearchParams();
    if (activeCitySlug) params.set("city", activeCitySlug);
    if (q) params.set("q", q);
    if (gender) params.set("gender", gender);
    if (areaId) params.set("areaId", areaId);
    if (universityId) params.set("universityId", universityId);
    if (priceMax) params.set("priceMax", priceMax);
    params.set("mode", searchMode);
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  }, [activeCitySlug, areaId, gender, pathname, priceMax, q, router, searchMode, universityId]);

  useEffect(() => {
    let cancelled = false;
    api
      .cities()
      .then((data) => {
        if (cancelled) return;
        const list = Array.isArray(data) ? data : [];
        setCities(list);
        const requestedSlugs = requestedCity ? requestedCity.split(",") : [];
        const isValid = requestedSlugs.length > 0 && requestedSlugs.every((slug) => list.some((c) => c.slug === slug));
        if (isValid) {
          setCitySlug(requestedCity);
          setCityNotice(null);
        } else if (requestedCity && list.length) {
          setCitySlug(list[0]!.slug);
          setCityNotice(`“${requestedCity}” is not open for search yet. Showing ${list[0]!.name}.`);
        } else if (list.length) {
          setCitySlug((current) => current || list[0]!.slug);
        }
      })
      .catch((e) => {
        if (!cancelled) setError(e.message);
      });
    return () => {
      cancelled = true;
    };
  }, [requestedCity]);

  useEffect(() => {
    const slugs = activeCitySlug.split(",").map((slug) => slug.trim()).filter(Boolean);
    if (slugs.length === 0) return;
    let cancelled = false;
    Promise.all(
      slugs.map(async (slug) => {
        const [nextAreas, nextUniversities] = await Promise.all([api.areas(slug), api.universities(slug)]);
        const cityName = cities.find((city) => city.slug === slug)?.name ?? slug;
        return {
          areas: nextAreas.map((area) => ({ ...area, name: slugs.length > 1 ? `${area.name} · ${cityName}` : area.name })),
          universities: nextUniversities.map((university) => ({
            ...university,
            name: slugs.length > 1 ? `${university.name} · ${cityName}` : university.name,
          })),
        };
      }),
    )
      .then((groups) => {
        if (cancelled) return;
        setAreas(groups.flatMap((group) => group.areas));
        setUniversities(groups.flatMap((group) => group.universities));
      })
      .catch(() => {
        if (!cancelled) {
          setAreas([]);
          setUniversities([]);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [activeCitySlug, cities]);

  useEffect(() => {
    let cancelled = false;
    const finish = () => {
      if (!cancelled) {
        setGeoPending(false);
        setSearchMode("city");
      }
    };

    if (!navigator.geolocation) {
      void Promise.resolve().then(finish);
      return () => {
        cancelled = true;
      };
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        if (cancelled) return;
        setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setGeoPending(false);
      },
      () => {
        finish();
      },
      { enableHighAccuracy: false, timeout: 3500, maximumAge: 120_000 },
    );
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (geoPending && searchMode === "nearby") return;

    let cancelled = false;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        let data: HostelCard[];
        const useNearby = searchMode === "nearby" && coords && !isTwinSearch && !areaId && !universityId && !q;
        if (useNearby) {
          const params = new URLSearchParams({
            lat: String(coords.lat),
            lng: String(coords.lng),
            radius: "8",
            sort: "distance",
          });
          if (gender) params.set("gender", gender);
          if (priceMax) params.set("priceMax", priceMax);
          data = asHostelList(await api.nearby(params));
        } else if (activeCitySlug) {
          const params = new URLSearchParams({ citySlug: activeCitySlug, sort: "rating" });
          if (q) params.set("q", q);
          if (gender) params.set("gender", gender);
          if (areaId) params.set("areaId", areaId);
          if (universityId) params.set("universityId", universityId);
          if (priceMax) params.set("priceMax", priceMax);
          data = asHostelList(await api.search(params));
        } else {
          data = [];
        }
        if (cancelled) return;
        setHostels(data);
      } catch (e) {
        if (cancelled) return;
        setError(e instanceof Error ? e.message : "Failed to load hostels");
        setHostels([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [
    activeCitySlug,
    areaId,
    coords,
    gender,
    geoPending,
    isTwinSearch,
    priceMax,
    q,
    selectedCity,
    searchMode,
    universityId,
  ]);

  function clearFilters() {
    setQInput("");
    setQ("");
    setGender("");
    setAreaId("");
    setUniversityId("");
    setPriceMax("");
  }

  const mapCenter =
    searchMode === "nearby" && coords
      ? coords
      : selectedCity?.center ?? cities[0]?.center ?? { lat: 30.3753, lng: 69.3451 };

  return (
    <PageShell width="wide">
      <PageHeader
        title="Discover"
        eyebrow="Find a place that fits"
        lede={
          searchMode === "nearby" && geoPending
            ? "Checking your location…"
            : searchMode === "nearby" && coords
              ? isTwinSearch
                ? "Showing hostels near you across Islamabad & Rawalpindi (8 km)."
                : "Showing hostels near you (8 km cap)."
              : isTwinSearch
                ? "Browsing Islamabad & Rawalpindi together."
                : "Browsing by city. Allow location for nearby results."
        }
        actions={
          <fieldset>
            <legend className="sr-only">Search filters</legend>
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <button type="button" className="hh-seg" aria-pressed={searchMode === "nearby"} disabled={!coords} onClick={() => setSearchMode("nearby")}>
                Near me
              </button>
              <button type="button" className="hh-seg" aria-pressed={searchMode === "city"} onClick={() => setSearchMode("city")}>
                In selected city
              </button>
              {hasFilters && (
                <button type="button" onClick={clearFilters} className="ml-auto inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[var(--color-brand)]">
                  <RotateCcw className="size-4" /> Clear filters
                </button>
              )}
            </div>
            <label className="mb-3 flex min-w-0 flex-col text-sm font-medium">
              Search
              <input
                type="search"
                className="hh-field"
                value={qInput}
                onChange={(e) => setQInput(e.target.value)}
                placeholder="Hostel name or address"
                maxLength={100}
              />
            </label>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="flex min-w-0 flex-col text-sm font-medium">
                City
                <select
                  className="hh-field"
                  value={activeCitySlug}
                  onChange={(e) => {
                    setCitySlug(e.target.value);
                    setAreaId("");
                    setUniversityId("");
                    setCityNotice(null);
                    setSearchMode("city");
                    setSelectedHostelId(null);
                  }}
                >
                  {!cityInList && activeCitySlug !== "islamabad,rawalpindi" && (
                    <option value={activeCitySlug}>{activeCitySlug}</option>
                  )}
                  {cities.map((c) => (
                    <option key={c.id} value={c.slug}>
                      {c.name}
                    </option>
                  ))}
                  {hasIslamabad && hasRawalpindi && (
                    <option value="islamabad,rawalpindi">Islamabad &amp; Rawalpindi</option>
                  )}
                </select>
              </label>
              <label className="flex min-w-0 flex-col text-sm font-medium">
                Gender
                <select className="hh-field" value={gender} onChange={(e) => setGender(e.target.value)}>
                  <option value="">Any</option><option value="male">Male</option><option value="female">Female</option><option value="mixed">Mixed</option>
                </select>
              </label>
            </div>
            <details className="mt-3 rounded-2xl border border-[var(--border)] bg-white/55 p-3 open:bg-white/80">
              <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 text-sm font-semibold">
                <SlidersHorizontal className="size-4" /> More filters {hasFilters && <span className="hh-tag">Active</span>}
              </summary>
              <div className="mt-3 grid gap-3 sm:grid-cols-3">
                <label className="text-sm font-medium">Area
                  <select className="hh-field" value={areaId} onChange={(e) => setAreaId(e.target.value)}>
                    <option value="">Any</option>{areas.map((area) => <option key={area.id} value={area.id}>{area.name}</option>)}
                  </select>
                </label>
                <label className="text-sm font-medium">University
                  <select className="hh-field" value={universityId} onChange={(e) => setUniversityId(e.target.value)}>
                    <option value="">Any</option>{universities.map((university) => <option key={university.id} value={university.id}>{university.name}</option>)}
                  </select>
                </label>
                <label className="text-sm font-medium">Max price
                  <select className="hh-field" value={priceMax} onChange={(e) => setPriceMax(e.target.value)}>
                    <option value="">Any</option><option value="10000">Rs 10,000</option><option value="15000">Rs 15,000</option><option value="20000">Rs 20,000</option><option value="30000">Rs 30,000</option>
                  </select>
                </label>
              </div>
            </details>
          </fieldset>
        }
      />

      {error && (
        <StatusBlock
          variant="error"
          className="mb-6"
          title="Hostels could not be loaded"
          action={<Link href="/cities" className={buttonVariants({ variant: "outline", size: "sm" })}>Browse cities</Link>}
        >
          Check your connection and try again.
        </StatusBlock>
      )}
      {cityNotice && <StatusBlock variant="empty" className="mb-6">{cityNotice}</StatusBlock>}

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-[var(--muted-foreground)]" aria-live="polite">
          {loading ? "Updating results…" : `${hostels.length} hostel${hostels.length === 1 ? "" : "s"} found`}
        </p>
        <div className="flex rounded-full bg-white p-1 shadow-[var(--shadow-border)] md:hidden">
          <button type="button" className="hh-seg" aria-pressed={mobileView === "list"} onClick={() => setMobileView("list")}><List className="mr-1 size-4" /> List</button>
          <button type="button" className="hh-seg" aria-pressed={mobileView === "map"} onClick={() => setMobileView("map")}><Map className="mr-1 size-4" /> Map</button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] md:items-start lg:gap-8">
        <div className={`${mobileView === "map" ? "block" : "hidden"} md:order-1 md:block`}>
          <div className="hh-map-sticky">
            <HostelMap hostels={hostels} center={mapCenter} userLocation={coords} selectedHostelId={selectedHostelId} onSelectHostel={setSelectedHostelId} />
          </div>
        </div>
        <div className={`${mobileView === "list" ? "block" : "hidden"} md:order-2 md:block`}>
          {loading && (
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
          )}
          {!loading && hostels.length === 0 && (
            <StatusBlock variant="empty" title="No hostels match" action={hasFilters ? <button type="button" onClick={clearFilters} className={buttonVariants({ variant: "outline", size: "sm" })}>Clear filters</button> : undefined}>
              Try another area, university, gender, or price range.
            </StatusBlock>
          )}
          {!loading && hostels.length > 0 && (
            <div className="border-t border-[var(--border)]">
              {hostels.map((h) => (
                <HostelListRow key={h.id} hostel={h} selected={selectedHostelId === h.id} onSelect={setSelectedHostelId} />
              ))}
            </div>
          )}
        </div>
      </div>
    </PageShell>
  );
}
