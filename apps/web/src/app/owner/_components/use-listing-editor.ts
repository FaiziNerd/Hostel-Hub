"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { api, type City, type HostelImage } from "@/lib/api";

export const emptyListingForm = {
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

export type ListingFormValues = typeof emptyListingForm;
type Option = { id: number; name: string };

/**
 * State and actions for the owner's create/edit listing form.
 * `onSaved` refreshes the owner's listing list after a create or update.
 */
export function useListingEditor(ownerId: number | null, onSaved: () => Promise<void>) {
  const [cities, setCities] = useState<City[]>([]);
  const [cityId, setCityId] = useState<number | "">("");
  const [areas, setAreas] = useState<Option[]>([]);
  const [universities, setUniversities] = useState<Option[]>([]);
  const [amenities, setAmenities] = useState<Option[]>([]);
  const [areaId, setAreaId] = useState<number | "">("");
  const [universityIds, setUniversityIds] = useState<number[]>([]);
  const [amenityIds, setAmenityIds] = useState<number[]>([]);
  const [form, setForm] = useState(emptyListingForm);
  const [createError, setCreateError] = useState<string | null>(null);
  const [createOk, setCreateOk] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [galleryImages, setGalleryImages] = useState<HostelImage[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editLoading, setEditLoading] = useState(false);

  const isEditing = editingId != null;

  const selectedCity = useMemo(
    () => cities.find((c) => c.id === cityId) ?? null,
    [cities, cityId],
  );

  // Reference data (cities, amenities) once the owner is signed in.
  useEffect(() => {
    if (ownerId == null) return;
    let cancelled = false;

    void (async () => {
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

  // Areas and universities follow the selected city while creating a listing.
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

  function resetForm(center?: { lat: number; lng: number }) {
    setEditingId(null);
    setForm({
      ...emptyListingForm,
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

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (cityId === "") {
      setCreateError("Pick a city");
      return;
    }
    if (form.name.trim().length < 2 || form.address.trim().length < 5) {
      setCreateError("Add a hostel name and a complete address.");
      return;
    }
    if (form.phone.replace(/\D/g, "").length < 10) {
      setCreateError("Enter a valid phone number with at least 10 digits.");
      return;
    }
    if (Number(form.availableBeds) > Number(form.totalBeds)) {
      setCreateError("Available beds cannot be greater than total beds.");
      return;
    }
    if (!Number.isFinite(Number(form.latitude)) || !Number.isFinite(Number(form.longitude))) {
      setCreateError("Set a valid location pin on the map.");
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
        await onSaved();
        setPhotoFile(null);
      } else {
        const created = await api.createHostel({ ...payload, cityId });
        let photoFailed = false;
        if (photoFile) {
          try {
            await api.uploadHostelImage(created.id, photoFile);
          } catch {
            photoFailed = true;
          }
        }
        await onSaved();
        await startEdit(created.id);
        setCreateOk(
          photoFailed
            ? `Listed “${created.name}”, but the first photo did not upload. Add it again below.`
            : `Listed “${created.name}”. Add 3–5 photos below, then wait for verification.`,
        );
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

  return {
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
    startEdit,
    submit,
  };
}

export type ListingEditor = ReturnType<typeof useListingEditor>;
