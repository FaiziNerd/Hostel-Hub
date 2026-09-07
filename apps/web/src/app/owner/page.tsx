"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { api, type City, type OwnerHostel } from "@/lib/api";
import { clearAuthSession, useAuthOwner } from "@/lib/auth";

type Mode = "login" | "register";

const emptyForm = {
  name: "",
  description: "",
  address: "",
  phone: "",
  whatsapp: "",
  pricePerBed: "12000",
  totalBeds: "40",
  availableBeds: "8",
  genderPolicy: "mixed",
  latitude: "",
  longitude: "",
  checkInTime: "14:00",
  checkOutTime: "11:00",
};

export default function OwnerPage() {
  const sessionOwner = useAuthOwner();
  const ownerId = sessionOwner?.id ?? null;
  const [mode, setMode] = useState<Mode>("login");
  const [authError, setAuthError] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);

  const [hostels, setHostels] = useState<OwnerHostel[]>([]);
  const [dashError, setDashError] = useState<string | null>(null);
  const [loadingHostels, setLoadingHostels] = useState(false);

  const [cities, setCities] = useState<City[]>([]);
  const [cityId, setCityId] = useState<number | "">("");
  const [areas, setAreas] = useState<Array<{ id: number; name: string }>>([]);
  const [universities, setUniversities] = useState<Array<{ id: number; name: string }>>([]);
  const [amenities, setAmenities] = useState<Array<{ id: number; name: string }>>([]);
  const [areaId, setAreaId] = useState<number | "">("");
  const [universityIds, setUniversityIds] = useState<number[]>([]);
  const [amenityIds, setAmenityIds] = useState<number[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [createError, setCreateError] = useState<string | null>(null);
  const [createOk, setCreateOk] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [photoFile, setPhotoFile] = useState<File | null>(null);

  const activeOwner = sessionOwner;

  const selectedCity = useMemo(
    () => cities.find((c) => c.id === cityId) ?? null,
    [cities, cityId],
  );

  useEffect(() => {
    if (ownerId == null) {
      return;
    }
    let cancelled = false;

    void (async () => {
      if (!cancelled) {
        setLoadingHostels(true);
        setDashError(null);
      }
      try {
        const list = await api.ownerHostels();
        if (!cancelled) setHostels(list);
      } catch (e) {
        if (cancelled) return;
        setDashError(e instanceof Error ? e.message : "Failed to load listings");
        if (String((e as Error).message).includes("signed in") || String((e as Error).message).includes("token")) {
          clearAuthSession();
        }
      } finally {
        if (!cancelled) setLoadingHostels(false);
      }

      try {
        const [cityList, amenityList] = await Promise.all([api.cities(), api.amenities()]);
        if (cancelled) return;
        setCities(cityList);
        setAmenities(amenityList);
        if (cityList.length) {
          const first = cityList[0];
          setCityId((current) => (current === "" ? first.id : current));
          setForm((f) =>
            f.latitude
              ? f
              : {
                  ...f,
                  latitude: String(first.center.lat),
                  longitude: String(first.center.lng),
                },
          );
        }
      } catch {
        /* optional reference data */
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [ownerId]);

  useEffect(() => {
    if (!selectedCity) return;
    let cancelled = false;
    const city = selectedCity;

    void (async () => {
      try {
        const [areaList, uniList] = await Promise.all([
          api.areas(city.slug),
          api.universities(city.slug),
        ]);
        if (cancelled) return;
        setAreas(areaList);
        setUniversities(uniList);
        setAreaId("");
        setUniversityIds([]);
        setForm((f) => ({
          ...f,
          latitude: String(city.center.lat),
          longitude: String(city.center.lng),
        }));
      } catch {
        if (!cancelled) {
          setAreas([]);
          setUniversities([]);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [selectedCity]);

  async function onAuth(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setAuthBusy(true);
    setAuthError(null);
    const data = new FormData(e.currentTarget);
    const email = String(data.get("email") ?? "");
    const password = String(data.get("password") ?? "");
    try {
      if (mode === "register") {
        await api.register({
          email,
          password,
          name: String(data.get("name") ?? ""),
          phone: String(data.get("phone") ?? ""),
        });
      }
      await api.login({ email, password });
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "Auth failed");
    } finally {
      setAuthBusy(false);
    }
  }

  function logout() {
    clearAuthSession();
    setHostels([]);
  }

  async function onCreate(e: FormEvent) {
    e.preventDefault();
    if (cityId === "") {
      setCreateError("Pick a city");
      return;
    }
    setCreating(true);
    setCreateError(null);
    setCreateOk(null);
    try {
      const created = await api.createHostel({
        name: form.name,
        description: form.description || undefined,
        address: form.address,
        cityId,
        areaId: areaId === "" ? undefined : areaId,
        phone: form.phone,
        whatsapp: form.whatsapp || undefined,
        latitude: Number(form.latitude),
        longitude: Number(form.longitude),
        pricePerBed: Number(form.pricePerBed),
        totalBeds: Number(form.totalBeds),
        availableBeds: Number(form.availableBeds),
        genderPolicy: form.genderPolicy,
        amenityIds,
        universityIds,
        checkInTime: form.checkInTime,
        checkOutTime: form.checkOutTime,
      });
      if (photoFile) {
        await api.uploadHostelImage(created.id, photoFile);
      }
      setCreateOk(`Listed “${created.name}”. Pending verification.`);
      setForm({
        ...emptyForm,
        latitude: selectedCity ? String(selectedCity.center.lat) : "",
        longitude: selectedCity ? String(selectedCity.center.lng) : "",
      });
      setAmenityIds([]);
      setUniversityIds([]);
      setAreaId("");
      setPhotoFile(null);
      setHostels(await api.ownerHostels());
    } catch (err) {
      setCreateError(err instanceof Error ? err.message : "Could not create listing");
    } finally {
      setCreating(false);
    }
  }

  if (!activeOwner) {
    return (
      <div className="mx-auto max-w-lg px-4 py-8 sm:py-12">
        <h1 className="font-[family-name:var(--font-display)] text-3xl text-[var(--color-ink)] sm:text-4xl">
          List your hostel
        </h1>
        <p className="mt-3 text-[var(--color-muted)]">
          Free listings for Islamabad owners. Students reach you by Call or WhatsApp.
        </p>

        <div className="mt-6 flex gap-2 text-sm font-semibold">
          <button
            type="button"
            className={`rounded-lg px-3 py-2 ${mode === "login" ? "bg-[var(--color-accent)] text-white" : "bg-white/70"}`}
            onClick={() => setMode("login")}
          >
            Sign in
          </button>
          <button
            type="button"
            className={`rounded-lg px-3 py-2 ${mode === "register" ? "bg-[var(--color-accent)] text-white" : "bg-white/70"}`}
            onClick={() => setMode("register")}
          >
            Create account
          </button>
        </div>

        <form onSubmit={onAuth} className="mt-6 space-y-3 hh-panel">
          {mode === "register" && (
            <>
              <Field label="Name" name="name" required />
              <Field label="Phone" name="phone" placeholder="03001234567" required />
            </>
          )}
          <Field label="Email" name="email" type="email" required />
          <Field label="Password" name="password" type="password" minLength={8} required />
          {authError && <p className="text-sm text-red-700">{authError}</p>}
          <button
            type="submit"
            disabled={authBusy}
            className="w-full hh-btn hh-btn-primary disabled:opacity-60"
          >
            {authBusy ? "Please wait…" : mode === "login" ? "Sign in" : "Register & sign in"}
          </button>
        </form>

        <p className="mt-4 text-sm text-[var(--color-muted)]">
          Demo owner: <code>owner@demo.hostelhub.local</code> / <code>DemoOwner123!</code>
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:py-10">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="font-[family-name:var(--font-display)] text-3xl text-[var(--color-ink)] sm:text-4xl">
            Owner dashboard
          </h1>
          <p className="mt-1 text-[var(--color-muted)]">
            Signed in as {activeOwner.name} ({activeOwner.email})
            {activeOwner.role === "admin" ? " · admin" : ""}
          </p>
        </div>
        <div className="flex gap-3 text-sm">
          {activeOwner.role === "admin" && (
            <Link href="/admin" className="rounded-lg bg-[var(--color-accent)] px-3 py-2 text-white">
              Admin panel
            </Link>
          )}
          <button type="button" onClick={logout} className="hh-btn hh-btn-ghost !py-2">
            Sign out
          </button>
        </div>
      </div>

      <section className="mt-8">
        <h2 className="text-xl font-semibold">Your listings</h2>
        {dashError && <p className="mt-2 text-sm text-red-700">{dashError}</p>}
        {loadingHostels && <p className="mt-2 text-sm text-[var(--color-muted)]">Loading…</p>}
        <div className="mt-3 space-y-2">
          {!loadingHostels && hostels.length === 0 && (
            <p className="hh-empty">No listings yet — add your first hostel below.</p>
          )}
          {hostels.map((h) => (
            <div
              key={h.id}
              className="flex flex-wrap items-center justify-between gap-3 border-b border-black/10 py-3"
            >
              <div>
                <Link href={`/hostels/${h.id}`} className="font-semibold hover:text-[var(--color-muted)]">
                  {h.name}
                </Link>
                <p className="text-sm text-[var(--color-muted)]">
                  {h.availableBeds} beds · {h.views} views · {h.inquiries} inquiries
                </p>
              </div>
              <div className="flex gap-2 text-xs font-semibold">
                <span className="hh-tag">
                  {h.isVerified ? "Verified" : "Unverified"}
                </span>
                <span className="hh-tag">
                  {h.isActive ? "Active" : "Hidden"}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-semibold">Add a hostel</h2>
        <p className="mt-1 text-sm text-[var(--color-muted)]">
          Map pin defaults to city center — adjust lat/lng to the real location.
        </p>
        <form onSubmit={onCreate} className="mt-4 grid gap-3 hh-panel sm:grid-cols-2">
          <label className="text-sm sm:col-span-2">
            City
            <select
              className="hh-field"
              value={cityId}
              onChange={(e) => setCityId(Number(e.target.value))}
              required
            >
              {cities.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.launchStatus})
                </option>
              ))}
            </select>
          </label>

          <FieldInline label="Hostel name" value={form.name} onChange={(v) => setForm({ ...form, name: v })} required />
          <label className="text-sm">
            Area
            <select
              className="hh-field"
              value={areaId}
              onChange={(e) => setAreaId(e.target.value ? Number(e.target.value) : "")}
            >
              <option value="">Optional</option>
              {areas.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
          </label>

          <FieldInline
            label="Address"
            value={form.address}
            onChange={(v) => setForm({ ...form, address: v })}
            className="sm:col-span-2"
            required
          />
          <FieldInline
            label="Description"
            value={form.description}
            onChange={(v) => setForm({ ...form, description: v })}
            className="sm:col-span-2"
          />
          <FieldInline label="Phone" value={form.phone} onChange={(v) => setForm({ ...form, phone: v })} required />
          <FieldInline
            label="WhatsApp"
            value={form.whatsapp}
            onChange={(v) => setForm({ ...form, whatsapp: v })}
            placeholder="Defaults to phone"
          />
          <FieldInline
            label="Price per bed (PKR)"
            type="number"
            value={form.pricePerBed}
            onChange={(v) => setForm({ ...form, pricePerBed: v })}
            required
          />
          <label className="text-sm">
            Gender policy
            <select
              className="hh-field"
              value={form.genderPolicy}
              onChange={(e) => setForm({ ...form, genderPolicy: e.target.value })}
            >
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="mixed">Mixed</option>
            </select>
          </label>
          <FieldInline
            label="Total beds"
            type="number"
            value={form.totalBeds}
            onChange={(v) => setForm({ ...form, totalBeds: v })}
            required
          />
          <FieldInline
            label="Available beds"
            type="number"
            value={form.availableBeds}
            onChange={(v) => setForm({ ...form, availableBeds: v })}
            required
          />
          <FieldInline
            label="Latitude"
            type="number"
            step="any"
            value={form.latitude}
            onChange={(v) => setForm({ ...form, latitude: v })}
            required
          />
          <FieldInline
            label="Longitude"
            type="number"
            step="any"
            value={form.longitude}
            onChange={(v) => setForm({ ...form, longitude: v })}
            required
          />

          <fieldset className="sm:col-span-2">
            <legend className="text-sm font-semibold">Amenities</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {amenities.map((a) => {
                const on = amenityIds.includes(a.id);
                return (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() =>
                      setAmenityIds((ids) => (on ? ids.filter((id) => id !== a.id) : [...ids, a.id]))
                    }
                    className={`rounded-md px-3 py-1 text-sm ${on ? "bg-[var(--color-accent)] text-white" : "bg-[var(--color-pale-green)]"}`}
                  >
                    {a.name}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <fieldset className="sm:col-span-2">
            <legend className="text-sm font-semibold">Nearby universities</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {universities.map((u) => {
                const on = universityIds.includes(u.id);
                return (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() =>
                      setUniversityIds((ids) => (on ? ids.filter((id) => id !== u.id) : [...ids, u.id]))
                    }
                    className={`rounded-md px-3 py-1 text-sm ${on ? "bg-[var(--color-accent)] text-white" : "bg-[var(--color-pale-green)]"}`}
                  >
                    {u.name}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <label className="text-sm sm:col-span-2">
            Photo (optional)
            <input
              type="file"
              accept="image/*"
              className="mt-1 block w-full text-sm"
              onChange={(e) => setPhotoFile(e.target.files?.[0] ?? null)}
            />
          </label>

          {createError && <p className="text-sm text-red-700 sm:col-span-2">{createError}</p>}
          {createOk && <p className="text-sm text-[var(--color-ink)] sm:col-span-2">{createOk}</p>}

          <button
            type="submit"
            disabled={creating}
            className="hh-btn hh-btn-primary disabled:opacity-60 sm:col-span-2"
          >
            {creating ? "Publishing…" : "Publish listing"}
          </button>
        </form>
      </section>
    </div>
  );
}

function Field({
  label,
  name,
  type = "text",
  required,
  placeholder,
  minLength,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  placeholder?: string;
  minLength?: number;
}) {
  return (
    <label className="block text-sm">
      {label}
      <input
        name={name}
        type={type}
        required={required}
        placeholder={placeholder}
        minLength={minLength}
        className="hh-field"
      />
    </label>
  );
}

function FieldInline({
  label,
  value,
  onChange,
  type = "text",
  required,
  placeholder,
  step,
  className = "",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  required?: boolean;
  placeholder?: string;
  step?: string;
  className?: string;
}) {
  return (
    <label className={`text-sm ${className}`}>
      {label}
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required={required}
        placeholder={placeholder}
        step={step}
        className="hh-field"
      />
    </label>
  );
}
