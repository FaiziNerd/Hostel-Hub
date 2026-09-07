"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { api, type City, type HostelCard } from "@/lib/api";

const HostelMap = dynamic(() => import("@/components/hostel-map").then((m) => m.HostelMap), {
  ssr: false,
  loading: () => <div className="h-[420px] animate-pulse rounded-2xl bg-black/5" />,
});

export default function DiscoverPage() {
  const [cities, setCities] = useState<City[]>([]);
  const [citySlug, setCitySlug] = useState("islamabad");
  const [gender, setGender] = useState("");
  const [hostels, setHostels] = useState<HostelCard[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);

  const selectedCity = useMemo(
    () => cities.find((c) => c.slug === citySlug) ?? null,
    [cities, citySlug],
  );

  useEffect(() => {
    api
      .cities()
      .then((data) => {
        setCities(data);
        if (data.length && !data.find((c) => c.slug === citySlug)) {
          setCitySlug(data[0].slug);
        }
      })
      .catch((e) => setError(e.message));
  }, [citySlug]);

  useEffect(() => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => setCoords(null),
      { enableHighAccuracy: true, timeout: 8000 },
    );
  }, []);

  useEffect(() => {
    async function load() {
      setLoading(true);
      setError(null);
      try {
        if (coords) {
          const params = new URLSearchParams({
            lat: String(coords.lat),
            lng: String(coords.lng),
            radius: "8",
            sort: "distance",
          });
          if (selectedCity) params.set("cityId", String(selectedCity.id));
          if (gender) params.set("gender", gender);
          const data = await api.nearby(params);
          setHostels(data);
        } else if (citySlug) {
          const params = new URLSearchParams({ citySlug, sort: "rating" });
          if (gender) params.set("gender", gender);
          const data = await api.search(params);
          setHostels(data);
        }
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to load hostels");
        setHostels([]);
      } finally {
        setLoading(false);
      }
    }
    void load();
  }, [coords, citySlug, gender, selectedCity]);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-4xl text-[var(--color-forest)]">
            Discover
          </h1>
          <p className="mt-1 text-black/70">
            {coords
              ? "Using your location (radius capped). City filter still applies when selected."
              : "Location denied or unavailable — browsing by city instead."}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <label className="text-sm">
            City
            <select
              className="ml-2 rounded-lg border border-black/15 bg-white/80 px-3 py-2"
              value={citySlug}
              onChange={(e) => setCitySlug(e.target.value)}
            >
              {cities.map((c) => (
                <option key={c.id} value={c.slug}>
                  {c.name} ({c.launchStatus})
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm">
            Gender
            <select
              className="ml-2 rounded-lg border border-black/15 bg-white/80 px-3 py-2"
              value={gender}
              onChange={(e) => setGender(e.target.value)}
            >
              <option value="">Any</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="mixed">Mixed</option>
            </select>
          </label>
        </div>
      </div>

      {error && (
        <p className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}. Is the API running on port 3001?
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <HostelMap
          hostels={hostels}
          center={
            coords ??
            selectedCity?.center ?? {
              lat: 33.6844,
              lng: 73.0479,
            }
          }
        />
        <div className="space-y-3">
          {loading && <p className="text-sm text-black/60">Loading hostels…</p>}
          {!loading && hostels.length === 0 && (
            <p className="rounded-xl bg-white/60 p-4 text-sm">No hostels found for this filter.</p>
          )}
          {hostels.map((h) => (
            <Link
              key={h.id}
              href={`/hostels/${h.id}`}
              className="block rounded-2xl bg-white/75 p-4 shadow-sm ring-1 ring-black/5 transition hover:-translate-y-0.5"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold">{h.name}</h2>
                  <p className="text-sm text-black/65">{h.address}</p>
                </div>
                <span className="rounded-full bg-[var(--color-mist)] px-2 py-1 text-xs font-semibold">
                  {h.isVerified ? "Verified" : "Unverified"}
                </span>
              </div>
              <div className="mt-3 flex flex-wrap gap-3 text-sm">
                <span>Rs {h.pricePerBed.toLocaleString()}/bed</span>
                <span>{h.genderPolicy}</span>
                <span>
                  ★ {h.rating} ({h.totalReviews})
                </span>
                {h.distanceKm != null && <span>{h.distanceKm.toFixed(1)} km</span>}
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
