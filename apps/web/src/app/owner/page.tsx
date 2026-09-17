"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { api, type City, type HostelImage, type OwnerHostel } from "@/lib/api";
import { clearAuthSession, useAuthOwner } from "@/lib/auth";
import { formatNumber } from "@/lib/format";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { PageShell } from "@/components/page-shell";
import { HostelGalleryManager } from "@/components/hostel-gallery-manager";

const MapPinPicker = dynamic(
  () => import("@/components/map-pin-picker").then((m) => m.MapPinPicker),
  {
    ssr: false,
    loading: () => <div className="hh-surface h-56 animate-pulse sm:h-64" aria-hidden />,
  },
);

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
  const [galleryImages, setGalleryImages] = useState<HostelImage[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editLoading, setEditLoading] = useState(false);

  const activeOwner = sessionOwner;
  const isEditing = editingId != null;

  const selectedCity = useMemo(
    () => cities.find((c) => c.id === cityId) ?? null,
    [cities, cityId],
  );

  useEffect(() => {
    if (ownerId == null) return;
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
        if (
          String((e as Error).message).includes("signed in") ||
          String((e as Error).message).includes("token")
        ) {
          clearAuthSession();
        }
      } finally {
        if (!cancelled) setLoadingHostels(false);
      }

      try {
        const [cityListRaw, amenityListRaw] = await Promise.all([api.cities(), api.amenities()]);
        if (cancelled) return;
        const cityList = Array.isArray(cityListRaw) ? cityListRaw : [];
        const amenityList = Array.isArray(amenityListRaw) ? amenityListRaw : [];
        setCities(cityList);
        setAmenities(amenityList);
        const first = cityList[0];
        if (first) {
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
    if (!selectedCity || isEditing) return;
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
  }, [selectedCity, isEditing]);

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
    resetForm();
  }

  function resetForm(center?: { lat: number; lng: number }) {
    setEditingId(null);
    setForm({
      ...emptyForm,
      latitude: center ? String(center.lat) : selectedCity ? String(selectedCity.center.lat) : "",
      longitude: center ? String(center.lng) : selectedCity ? String(selectedCity.center.lng) : "",
    });
    setAmenityIds([]);
    setUniversityIds([]);
    setAreaId("");
    setPhotoFile(null);
    setGalleryImages([]);
    setCreateError(null);
    setCreateOk(null);
  }

  async function startEdit(id: number) {
    setEditLoading(true);
    setCreateError(null);
    setCreateOk(null);
    try {
      const detail = await api.ownerHostel(id);
      setEditingId(detail.id);
      setCityId(detail.city.id);
      const [areaList, uniList] = await Promise.all([
        api.areas(detail.city.slug),
        api.universities(detail.city.slug),
      ]);
      setAreas(areaList);
      setUniversities(uniList);
      setAreaId(detail.areaId ?? "");
      setAmenityIds(detail.amenityIds);
      setUniversityIds(detail.universityIds);
      setGalleryImages(detail.images);
      setForm({
        name: detail.name,
        description: detail.description ?? "",
        address: detail.address,
        phone: detail.phone,
        whatsapp: detail.whatsapp ?? "",
        pricePerBed: String(detail.pricePerBed),
        totalBeds: String(detail.totalBeds),
        availableBeds: String(detail.availableBeds),
        genderPolicy: detail.genderPolicy,
        latitude: String(detail.coordinates.lat),
        longitude: String(detail.coordinates.lng),
        checkInTime: detail.checkInTime,
        checkOutTime: detail.checkOutTime,
      });
      setPhotoFile(null);
      document.getElementById("owner-listing-form")?.scrollIntoView({ behavior: "smooth" });
    } catch (err) {
      setCreateError(err instanceof Error ? err.message : "Could not load listing");
    } finally {
      setEditLoading(false);
    }
  }

  async function onSubmitListing(e: FormEvent) {
    e.preventDefault();
    if (cityId === "") {
      setCreateError("Pick a city");
      return;
    }
    setCreating(true);
    setCreateError(null);
    setCreateOk(null);
    const payload = {
      name: form.name,
      description: form.description || undefined,
      address: form.address,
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
    };
    try {
      if (isEditing && editingId != null) {
        const updated = await api.updateHostel(editingId, payload);
        setCreateOk(`Updated “${updated.name}”.`);
        setHostels(await api.ownerHostels());
        setPhotoFile(null);
      } else {
        const created = await api.createHostel({ ...payload, cityId });
        if (photoFile) await api.uploadHostelImage(created.id, photoFile);
        setHostels(await api.ownerHostels());
        await startEdit(created.id);
        setCreateOk(`Listed “${created.name}”. Add 3–5 photos, then wait for verification.`);
      }
    } catch (err) {
      setCreateError(
        err instanceof Error
          ? err.message
          : isEditing
            ? "Could not update listing"
            : "Could not create listing",
      );
    } finally {
      setCreating(false);
    }
  }

  const pinLat = Number(form.latitude);
  const pinLng = Number(form.longitude);

  if (!activeOwner) {
    return (
      <PageShell width="auth">
        <h1 className="hh-page-title">List your hostel</h1>
        <p className="hh-page-lede">
          Free listings for Islamabad owners. Students reach you by Call or WhatsApp.
        </p>

        <div className="mt-6 flex gap-2 text-sm font-medium tracking-[-0.02em]">
          <button
            type="button"
            className={`hh-seg ${mode === "login" ? "hh-seg-active" : ""}`}
            aria-pressed={mode === "login"}
            onClick={() => setMode("login")}
          >
            Sign In
          </button>
          <button
            type="button"
            className={`hh-seg ${mode === "register" ? "hh-seg-active" : ""}`}
            aria-pressed={mode === "register"}
            onClick={() => setMode("register")}
          >
            Create Account
          </button>
        </div>

        <form onSubmit={onAuth} className="mt-6 space-y-3 hh-panel">
          {mode === "register" && (
            <>
              <Field label="Name" name="name" required />
              <Field label="Phone" name="phone" type="tel" placeholder="0300 1234567" required />
            </>
          )}
          <Field label="Email" name="email" type="email" required />
          <Field label="Password" name="password" type="password" minLength={8} required />
          {authError && (
            <p className="hh-error" role="alert">
              {authError}
            </p>
          )}
          <button
            type="submit"
            disabled={authBusy}
            className={cn(buttonVariants(), "w-full")}
          >
            {authBusy ? "Please wait." : mode === "login" ? "Sign In" : "Register & Sign In"}
          </button>
        </form>

        <p className="mt-4 text-sm text-[var(--muted-foreground)]">
          Demo owner: <code>owner@demo.hostelhub.local</code> / <code>DemoOwner123!</code>
        </p>
      </PageShell>
    );
  }

  return (
    <PageShell width="dashboard">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="hh-page-title">Owner dashboard</h1>
          <p className="mt-1 text-[var(--muted-foreground)] tracking-[0.006em]">
            Signed in as {activeOwner.name} ({activeOwner.email})
            {activeOwner.role === "admin"
              ? " · admin"
              : activeOwner.role === "moderator"
                ? " · moderator"
                : ""}
          </p>
        </div>
        <div className="flex gap-3 text-sm">
          {(activeOwner.role === "admin" || activeOwner.role === "moderator") && (
            <Link href="/admin" className={cn(buttonVariants({ size: "sm" }))}>
              Moderation panel
            </Link>
          )}
          <button
            type="button"
            onClick={logout}
            className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}
          >
            Sign Out
          </button>
        </div>
      </div>

      <section className="mt-8">
        <h2 className="hh-section-title text-xl">Your listings</h2>
        {dashError && (
          <p className="mt-2 hh-error" role="alert">
            {dashError}
          </p>
        )}
        {loadingHostels && (
          <div className="mt-3 border-t border-[var(--border)]" aria-live="polite" aria-busy="true">
            <span className="sr-only">Loading your listings…</span>
            {Array.from({ length: 2 }).map((_, i) => (
              <div key={i} className="hh-skeleton-row !py-3">
                <div className="hh-skeleton h-4 w-2/5" />
                <div className="hh-skeleton mt-2 h-3 w-1/3" />
              </div>
            ))}
          </div>
        )}
        <div className="mt-3 space-y-0 border-t border-[var(--border)]">
          {!loadingHostels && hostels.length === 0 && (
            <p className="hh-empty mt-3">No listings yet - add your first hostel below.</p>
          )}
          {hostels.map((h) => (
            <div
              key={h.id}
              className="hh-row !flex !flex-wrap !items-center !justify-between gap-3 !py-3"
            >
              <div>
                <Link
                  href={`/hostels/${h.id}`}
                  className="font-medium tracking-[-0.02em] transition-[color,filter] duration-[140ms] ease-[cubic-bezier(0.16,1,0.3,1)] hover:text-[var(--muted-foreground)]"
                >
                  {h.name}
                </Link>
                <p className="hh-nums text-sm text-[var(--muted-foreground)]">
                  {formatNumber(h.availableBeds)} beds · {formatNumber(h.views)} views (90d) ·{" "}
                  {formatNumber(h.inquiries)} inquiries (90d)
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium tracking-[-0.02em]">
                <span className={`hh-tag ${h.isVerified ? "" : "hh-tag-warn"}`}>
                  {h.isVerified ? "Verified" : "Unverified"}
                </span>
                <span className={`hh-tag ${h.isActive ? "" : "hh-tag-warn"}`}>
                  {h.isActive ? "Active" : "Hidden"}
                </span>
                <button
                  type="button"
                  className={cn(buttonVariants({ variant: "ghost", size: "xs" }), "text-xs")}
                  onClick={() => void startEdit(h.id)}
                  disabled={editLoading}
                >
                  Edit
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-10" id="owner-listing-form">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 className="hh-section-title text-xl">{isEditing ? "Edit listing" : "Add a hostel"}</h2>
          {isEditing && (
            <button
              type="button"
              className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}
              onClick={() => resetForm()}
            >
              Cancel edit
            </button>
          )}
        </div>
        <p className="mt-1 text-sm text-[var(--muted-foreground)]">
          Click the map or drag the pin to set the location. Lat/lng fields stay editable.
        </p>
        <form onSubmit={onSubmitListing} className="mt-4 grid gap-3 hh-panel sm:grid-cols-2">
          <label className="text-sm sm:col-span-2">
            City
            <select
              className="hh-field"
              name="cityId"
              value={cityId}
              onChange={(e) => setCityId(Number(e.target.value))}
              required
              disabled={isEditing}
            >
              {cities.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.launchStatus})
                </option>
              ))}
            </select>
            {isEditing && (
              <span className="mt-1 block text-xs text-[var(--muted-foreground)]">
                City cannot change after publish.
              </span>
            )}
          </label>

          <FieldInline
            label="Hostel name"
            value={form.name}
            onChange={(v) => setForm({ ...form, name: v })}
            required
          />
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
          <FieldInline
            label="Phone"
            type="tel"
            value={form.phone}
            onChange={(v) => setForm({ ...form, phone: v })}
            required
          />
          <FieldInline
            label="WhatsApp"
            type="tel"
            value={form.whatsapp}
            onChange={(v) => setForm({ ...form, whatsapp: v })}
            placeholder="Defaults to phone."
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

          <div className="sm:col-span-2">
            <p className="text-sm font-medium tracking-[-0.02em]">Map pin</p>
            <p className="mt-1 text-xs text-[var(--muted-foreground)]">Tap the map or drag the marker.</p>
            <div className="mt-2">
              <MapPinPicker
                latitude={pinLat}
                longitude={pinLng}
                onChange={(lat, lng) =>
                  setForm((f) => ({
                    ...f,
                    latitude: String(Number(lat.toFixed(6))),
                    longitude: String(Number(lng.toFixed(6))),
                  }))
                }
              />
            </div>
          </div>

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
            <legend className="text-sm font-medium tracking-[-0.02em]">Amenities</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {amenities.map((a) => {
                const on = amenityIds.includes(a.id);
                return (
                  <button
                    key={a.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() =>
                      setAmenityIds((ids) => (on ? ids.filter((id) => id !== a.id) : [...ids, a.id]))
                    }
                    className={`hh-chip ${on ? "hh-chip-active" : ""}`}
                  >
                    {a.name}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <fieldset className="sm:col-span-2">
            <legend className="text-sm font-medium tracking-[-0.02em]">Nearby universities</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {universities.map((u) => {
                const on = universityIds.includes(u.id);
                return (
                  <button
                    key={u.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() =>
                      setUniversityIds((ids) =>
                        on ? ids.filter((id) => id !== u.id) : [...ids, u.id],
                      )
                    }
                    className={`hh-chip ${on ? "hh-chip-active" : ""}`}
                  >
                    {u.name}
                  </button>
                );
              })}
            </div>
          </fieldset>

          {!isEditing && (
            <label className="text-sm sm:col-span-2">
              First photo (optional)
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hh-field"
                onChange={(e) => setPhotoFile(e.target.files?.[0] ?? null)}
              />
            </label>
          )}

          {isEditing && editingId != null && (
            <HostelGalleryManager
              key={editingId}
              hostelId={editingId}
              initialImages={galleryImages}
            />
          )}

          {createError && (
            <p className="hh-error sm:col-span-2" role="alert">
              {createError}
            </p>
          )}
          {createOk && (
            <p
              className="text-sm text-[var(--color-pale-green-ink)] sm:col-span-2"
              role="status"
              aria-live="polite"
            >
              {createOk}
            </p>
          )}

          <button
            type="submit"
            disabled={creating || editLoading}
            className={cn(buttonVariants(), "sm:col-span-2")}
          >
            {creating
              ? isEditing
                ? "Saving."
                : "Publishing."
              : isEditing
                ? "Save Changes"
                : "Publish Listing"}
          </button>
        </form>
      </section>
    </PageShell>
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
        className={`hh-field${type === "number" ? " hh-nums" : ""}`}
      />
    </label>
  );
}
