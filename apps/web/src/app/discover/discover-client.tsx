"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { useSearchParams } from "next/navigation";
import dynamic from "next/dynamic";
import { api, type City, type HostelCard } from "@/lib/api";
import { HostelListRow } from "@/components/hostel-list-row";
import { PageHeader, PageShell } from "@/components/page-shell";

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
  const [cities, setCities] = useState<City[]>([]);
  const requestedCity = searchParams.get("city")?.trim().toLowerCase() || "islamabad";
  const [citySlug, setCitySlug] = useState(requestedCity);
  const [gender, setGender] = useState("");
  const [areas, setAreas] = useState<Array<{ id: number; name: string }>>([]);
  const [universities, setUniversities] = useState<Array<{ id: number; name: string }>>([]);
  const [areaId, setAreaId] = useState("");
  const [universityId, setUniversityId] = useState("");
  const [priceMax, setPriceMax] = useState("");
  const [hostels, setHostels] = useState<HostelCard[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [geoPending, setGeoPending] = useState(true);
  const [, startTransition] = useTransition();

  const primarySlug = citySlug.split(",")[0]?.trim() || "islamabad";
  const isTwinSearch = citySlug.includes(",");
  const hasIslamabad = cities.some((c) => c.slug === "islamabad");
  const cityInList = cities.some((c) => c.slug === citySlug);

  const selectedCity = useMemo(
    () => cities.find((c) => c.slug === primarySlug) ?? null,
    [cities, primarySlug],
  );

  useEffect(() => {
    let cancelled = false;
    api
      .cities()
      .then((data) => {
        if (cancelled) return;
        const list = Array.isArray(data) ? data : [];
        setCities(list);
        const requestedSlugs = requestedCity.split(",");
        const isValid = requestedSlugs.every((slug) => list.some((c) => c.slug === slug));
        setCitySlug(isValid || !list.length ? requestedCity : list[0]!.slug);
        setAreaId("");
        setUniversityId("");
      })
      .catch((e) => {
        if (!cancelled) setError(e.message);
      });
    return () => {
      cancelled = true;
    };
  }, [requestedCity]);

  useEffect(() => {
    let cancelled = false;
    Promise.all([api.areas(primarySlug), api.universities(primarySlug)])
      .then(([nextAreas, nextUniversities]) => {
        if (cancelled) return;
        setAreas(Array.isArray(nextAreas) ? nextAreas : []);
        setUniversities(Array.isArray(nextUniversities) ? nextUniversities : []);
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
  }, [primarySlug]);

  useEffect(() => {
    let cancelled = false;
    const finish = () => {
      if (!cancelled) setGeoPending(false);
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
    if (geoPending) return;

    let cancelled = false;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        let data: HostelCard[];
        const useNearby = coords && !isTwinSearch && !areaId && !universityId;
        if (useNearby) {
          const params = new URLSearchParams({
            lat: String(coords.lat),
            lng: String(coords.lng),
            radius: "8",
            sort: "distance",
          });
          if (selectedCity && !isTwinSearch) params.set("cityId", String(selectedCity.id));
          if (gender) params.set("gender", gender);
          if (priceMax) params.set("priceMax", priceMax);
          data = asHostelList(await api.nearby(params));
        } else if (citySlug) {
          const params = new URLSearchParams({ citySlug, sort: "rating" });
          if (gender) params.set("gender", gender);
          if (areaId) params.set("areaId", areaId);
          if (universityId) params.set("universityId", universityId);
          if (priceMax) params.set("priceMax", priceMax);
          data = asHostelList(await api.search(params));
        } else {
          data = [];
        }
        if (cancelled) return;
        startTransition(() => setHostels(data));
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
    areaId,
    coords,
    citySlug,
    gender,
    geoPending,
    isTwinSearch,
    priceMax,
    selectedCity,
    universityId,
  ]);

  const mapCenter = coords ?? selectedCity?.center ?? { lat: 33.6844, lng: 73.0479 };

  return (
    <PageShell width="wide">
      <PageHeader
        title="Discover"
        lede={
          geoPending
            ? "Checking your location…"
            : coords
              ? isTwinSearch
                ? "Showing hostels near you across Islamabad & Rawalpindi (8 km)."
                : "Showing hostels near you (8 km cap)."
              : isTwinSearch
                ? "Browsing Islamabad & Rawalpindi together."
                : "Browsing by city. Allow location for nearby results."
        }
        actions={
          <div className="hh-filters">
            <label className="flex min-w-0 flex-col text-sm font-medium tracking-[-0.02em] text-[var(--color-ink)]">
              City
              <select
                className="hh-field"
                value={citySlug}
                onChange={(e) => {
                  setCitySlug(e.target.value);
                  setAreaId("");
                  setUniversityId("");
                }}
              >
                {!cityInList && citySlug !== "islamabad,rawalpindi" && (
                  <option value={citySlug}>{citySlug}</option>
                )}
                {cities.map((c) => (
                  <option key={c.id} value={c.slug}>
                    {c.name}
                  </option>
                ))}
                {hasIslamabad && (
                  <option value="islamabad,rawalpindi">Islamabad &amp; Rawalpindi</option>
                )}
              </select>
            </label>
            <label className="flex min-w-0 flex-col text-sm font-medium tracking-[-0.02em] text-[var(--color-ink)]">
              Gender
              <select className="hh-field" value={gender} onChange={(e) => setGender(e.target.value)}>
                <option value="">Any</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="mixed">Mixed</option>
              </select>
            </label>
            <label className="flex min-w-0 flex-col text-sm font-medium tracking-[-0.02em] text-[var(--color-ink)]">
              Area
              <select className="hh-field" value={areaId} onChange={(e) => setAreaId(e.target.value)}>
                <option value="">Any</option>
                {areas.map((area) => (
                  <option key={area.id} value={area.id}>
                    {area.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex min-w-0 flex-col text-sm font-medium tracking-[-0.02em] text-[var(--color-ink)]">
              University
              <select
                className="hh-field"
                value={universityId}
                onChange={(e) => setUniversityId(e.target.value)}
              >
                <option value="">Any</option>
                {universities.map((university) => (
                  <option key={university.id} value={university.id}>
                    {university.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex min-w-0 flex-col text-sm font-medium tracking-[-0.02em] text-[var(--color-ink)]">
              Max price
              <select className="hh-field" value={priceMax} onChange={(e) => setPriceMax(e.target.value)}>
                <option value="">Any</option>
                <option value="10000">Rs 10,000</option>
                <option value="15000">Rs 15,000</option>
                <option value="20000">Rs 20,000</option>
                <option value="30000">Rs 30,000</option>
              </select>
            </label>
          </div>
        }
      />

      {error && (
        <p className="hh-error mb-6" role="alert">
          {error}. Start the API (`npm run dev:api`) on port 3001, then refresh.
        </p>
      )}

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-start">
        <div className="order-2 lg:order-1">
          <div className="hh-map-sticky">
            <HostelMap hostels={hostels} center={mapCenter} />
          </div>
        </div>
        <div className="order-1 lg:order-2">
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
            <div className="hh-empty">
              No hostels match these filters. Broaden your area, university, gender, or price.
            </div>
          )}
          {!loading && (
            <div className="border-t border-[var(--border)]">
              {hostels.map((h) => (
                <HostelListRow key={h.id} hostel={h} />
              ))}
            </div>
          )}
        </div>
      </div>
    </PageShell>
  );
}
