"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { api, type City, type HostelCard } from "@/lib/api";

const HostelMap = dynamic(() => import("@/components/hostel-map").then((m) => m.HostelMap), {
  ssr: false,
  loading: () => (
    <div className="h-[min(42vh,320px)] animate-pulse rounded-[8px] border border-[var(--border)] bg-white sm:h-[380px] lg:h-[420px]" />
  ),
});

export default function DiscoverPage() {
  const [cities, setCities] = useState<City[]>([]);
  const [citySlug, setCitySlug] = useState("islamabad");
  const [gender, setGender] = useState("");
  const [hostels, setHostels] = useState<HostelCard[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [geoPending, setGeoPending] = useState(true);
  const [, startTransition] = useTransition();

  const primarySlug = citySlug.split(",")[0]?.trim() || "islamabad";
  const isTwinSearch = citySlug.includes(",");
  const hasIslamabad = cities.some((c) => c.slug === "islamabad");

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
        setCities(data);
        if (data.length && !data.some((c) => c.slug === "islamabad")) {
          setCitySlug(data[0].slug);
        }
      })
      .catch((e) => {
        if (!cancelled) setError(e.message);
      });
    return () => {
      cancelled = true;
    };
  }, []);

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
        if (coords) {
          const params = new URLSearchParams({
            lat: String(coords.lat),
            lng: String(coords.lng),
            radius: "8",
            sort: "distance",
          });
          if (selectedCity && !isTwinSearch) params.set("cityId", String(selectedCity.id));
          if (gender) params.set("gender", gender);
          data = await api.nearby(params);
        } else if (citySlug) {
          const params = new URLSearchParams({ citySlug, sort: "rating" });
          if (gender) params.set("gender", gender);
          data = await api.search(params);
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
  }, [coords, citySlug, gender, selectedCity, geoPending, isTwinSearch]);

  const mapCenter = coords ?? selectedCity?.center ?? { lat: 33.6844, lng: 73.0479 };

  return (
    <div className="hh-page max-w-5xl">
      <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="hh-page-title">Discover</h1>
          <p className="hh-page-lede">
            {geoPending
              ? "Checking your location…"
              : coords
                ? isTwinSearch
                  ? "Showing hostels near you across Islamabad & Rawalpindi (8 km)."
                  : "Showing hostels near you (8 km cap)."
                : isTwinSearch
                  ? "Browsing Islamabad & Rawalpindi together."
                  : "Browsing by city. Allow location for nearby results."}
          </p>
        </div>
        <div className="grid w-full grid-cols-2 gap-3 sm:flex sm:w-auto">
          <label className="flex min-w-0 flex-col text-sm font-medium tracking-[-0.02em] text-[var(--color-ink)]">
            City
            <select className="hh-field" value={citySlug} onChange={(e) => setCitySlug(e.target.value)}>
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
        </div>
      </div>

      {error && (
        <p className="hh-error mb-6">
          {error}. Start the API (`npm run dev:api`) on port 3001, then refresh.
        </p>
      )}

      <div className="grid gap-8 lg:grid-cols-2">
        <div className="order-2 lg:order-1">
          <HostelMap hostels={hostels} center={mapCenter} />
        </div>
        <div className="order-1 lg:order-2">
          {loading && <p className="text-sm text-[var(--muted-foreground)]">Loading hostels…</p>}
          {!loading && hostels.length === 0 && (
            <div className="hh-empty">
              No hostels match this city and gender. Try Gender → Any, or check back when more
              cities go live.
            </div>
          )}
          <div className="border-t border-[var(--border)]">
            {hostels.map((h) => (
              <Link key={h.id} href={`/hostels/${h.id}`} className="hh-row">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="truncate text-base font-medium tracking-[-0.02em] text-[var(--color-ink)] sm:text-lg">
                      {h.name}
                    </h2>
                    <p className="mt-0.5 line-clamp-2 text-sm text-[var(--muted-foreground)]">{h.address}</p>
                  </div>
                  <span className={`hh-tag shrink-0 ${h.isVerified ? "" : "hh-tag-warn"}`}>
                    {h.isVerified ? "Verified" : "Unverified"}
                  </span>
                </div>
                <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-[var(--color-ink)]">
                  <span>Rs {h.pricePerBed.toLocaleString()}/bed</span>
                  <span className="capitalize">{h.genderPolicy}</span>
                  <span>
                    {h.rating} ({h.totalReviews} reviews)
                  </span>
                  {h.distanceKm != null && <span>{h.distanceKm.toFixed(1)} km</span>}
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
