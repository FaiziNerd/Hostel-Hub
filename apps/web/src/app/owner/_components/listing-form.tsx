"use client";

import dynamic from "next/dynamic";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { HostelGalleryManager } from "@/components/hostel-gallery-manager";
import { StatusBlock } from "@/components/status-block";
import { FieldInline } from "@/components/form-fields";
import type { ListingEditor } from "./use-listing-editor";

const MapPinPicker = dynamic(
  () => import("@/components/map-pin-picker").then((m) => m.MapPinPicker),
  {
    ssr: false,
    loading: () => <div className="hh-surface h-56 animate-pulse sm:h-64" aria-hidden />,
  },
);

/** Create / edit form for one listing. All state lives in useListingEditor. */
export function ListingForm({ editor }: { editor: ListingEditor }) {
  const {
    cities,
    cityId,
    setCityId,
    selectedCity,
    areas,
    areaId,
    setAreaId,
    universities,
    universityIds,
    setUniversityIds,
    amenities,
    amenityIds,
    setAmenityIds,
    form,
    setForm,
    setPhotoFile,
    galleryImages,
    editingId,
    isEditing,
    editLoading,
    creating,
    createError,
    createOk,
    resetForm,
    submit,
  } = editor;

  const pinLat = Number(form.latitude);
  const pinLng = Number(form.longitude);

  return (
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
      <form onSubmit={submit} className="mt-4 grid gap-4 pb-24 hh-panel md:grid-cols-2 md:pb-8">
        <div className="border-b border-[var(--border)] pb-3 md:col-span-2">
          <h3 className="font-[family-name:var(--font-sign)] text-2xl font-semibold tracking-[-0.035em]">Basics</h3>
          <p className="mt-1 text-sm text-[var(--muted-foreground)]">How students will identify and contact your hostel.</p>
        </div>
        <label className="text-sm md:col-span-2">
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
          className="md:col-span-2"
          required
        />
        <label className="text-sm md:col-span-2">
          Description
          <textarea
            className="hh-field min-h-28 resize-y"
            value={form.description}
            maxLength={5000}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Describe rooms, meals, house rules, and nearby landmarks."
          />
          <span className="mt-1 block text-right text-xs text-[var(--muted-foreground)]">{form.description.length} / 5000</span>
        </label>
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
        <FieldInline label="Check-in time" type="time" value={form.checkInTime} onChange={(v) => setForm({ ...form, checkInTime: v })} required />
        <FieldInline label="Check-out time" type="time" value={form.checkOutTime} onChange={(v) => setForm({ ...form, checkOutTime: v })} required />

        <div className="mt-4 border-b border-[var(--border)] pb-3 md:col-span-2">
          <h3 className="font-[family-name:var(--font-sign)] text-2xl font-semibold tracking-[-0.035em]">Location</h3>
          <p className="mt-1 text-sm text-[var(--muted-foreground)]">Place the pin at the hostel entrance, not just the neighborhood.</p>
        </div>
        <div className="md:col-span-2">
          <p className="text-sm font-medium tracking-[-0.02em]">Map pin</p>
          <p className="mt-1 text-xs text-[var(--muted-foreground)]">Tap the map or drag the marker.</p>
          <div className="mt-2">
            <MapPinPicker
              latitude={pinLat}
              longitude={pinLng}
              defaultCenter={selectedCity?.center}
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

        <details className="rounded-xl border border-[var(--border)] p-3 md:col-span-2">
          <summary className="cursor-pointer text-sm font-semibold">Advanced coordinates</summary>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <FieldInline label="Latitude" type="number" step="any" value={form.latitude} onChange={(v) => setForm({ ...form, latitude: v })} required />
            <FieldInline label="Longitude" type="number" step="any" value={form.longitude} onChange={(v) => setForm({ ...form, longitude: v })} required />
          </div>
        </details>

        <div className="mt-4 border-b border-[var(--border)] pb-3 md:col-span-2">
          <h3 className="font-[family-name:var(--font-sign)] text-2xl font-semibold tracking-[-0.035em]">Features</h3>
          <p className="mt-1 text-sm text-[var(--muted-foreground)]">Select only what is currently available.</p>
        </div>
        <fieldset className="md:col-span-2">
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

        <fieldset className="md:col-span-2">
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
          <label className="text-sm md:col-span-2">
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

        {createError && <StatusBlock variant="error" className="md:col-span-2">{createError}</StatusBlock>}
        {createOk && <StatusBlock variant="success" className="md:col-span-2">{createOk}</StatusBlock>}

        <button
          type="submit"
          disabled={creating || editLoading}
          className={cn(buttonVariants(), "sticky bottom-3 z-20 shadow-lg md:col-span-2 md:static md:shadow-none")}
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
  );
}
