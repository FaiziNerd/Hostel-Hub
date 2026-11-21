"use client";

import { useEffect, useState } from "react";
import {
  api,
  type AdminHostel,
  type AdminReport,
  type AdminReview,
} from "@/lib/api";
import { clearAuthSession } from "@/lib/auth";

export type HostelFilter = "all" | "unverified" | "inactive";

/**
 * Hostels, reports and reviews for the moderation queue, plus the actions on them.
 * `busyId` is shared so only one moderation request runs at a time.
 * `enabled` is false until a staff account is signed in.
 */
export function useModerationQueue(enabled: boolean) {
  const [hostels, setHostels] = useState<AdminHostel[]>([]);
  const [reports, setReports] = useState<AdminReport[]>([]);
  const [reviews, setReviews] = useState<AdminReview[]>([]);
  const [filter, setFilter] = useState<HostelFilter>("unverified");
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    void (async () => {
      try {
        const params = new URLSearchParams();
        if (filter === "unverified") params.set("verified", "false");
        if (filter === "inactive") params.set("active", "false");
        const [hostelList, reportList, reviewList] = await Promise.all([
          api.adminHostels(params),
          api.adminReports(),
          api.adminReviews(),
        ]);
        if (cancelled) return;
        setHostels(Array.isArray(hostelList) ? hostelList : []);
        setReports(Array.isArray(reportList) ? reportList : []);
        setReviews(Array.isArray(reviewList) ? reviewList : []);
        setError(null);
      } catch (e) {
        if (cancelled) return;
        setError(e instanceof Error ? e.message : "Failed to load moderation data");
        if (String((e as Error).message).toLowerCase().includes("admin")) {
          clearAuthSession();
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [enabled, filter]);

  function clear() {
    setHostels([]);
    setReports([]);
    setReviews([]);
  }

  async function toggleVerify(h: AdminHostel) {
    if (busyId != null) return;
    setBusyId(h.id);
    setError(null);
    const nextVerified = !h.isVerified;
    try {
      await api.verifyHostel(h.id, nextVerified);
      setHostels((list) =>
        list
          .map((item) => (item.id === h.id ? { ...item, isVerified: nextVerified, isActive: true } : item))
          .filter((item) => {
            if (filter === "unverified") return !item.isVerified;
            if (filter === "inactive") return !item.isActive;
            return true;
          }),
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "Verify failed");
    } finally {
      setBusyId(null);
    }
  }

  async function toggleFeature(h: AdminHostel) {
    if (busyId != null) return;
    setBusyId(h.id);
    setError(null);
    try {
      await api.featureHostel(h.id, !h.isFeatured);
      setHostels((list) =>
        list.map((item) => (item.id === h.id ? { ...item, isFeatured: !h.isFeatured } : item)),
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "Feature update failed");
    } finally {
      setBusyId(null);
    }
  }

  async function resolve(reportId: number, status: "resolved" | "dismissed", unpublish?: boolean) {
    if (busyId != null) return;
    setBusyId(reportId);
    setError(null);
    try {
      await api.resolveReport(reportId, status, unpublish);
      setReports((list) => list.filter((r) => r.id !== reportId));
      if (unpublish) {
        const hostelId = reports.find((r) => r.id === reportId)?.hostel.id;
        if (hostelId != null) {
          setHostels((list) =>
            list
              .map((h) => (h.id === hostelId ? { ...h, isActive: false } : h))
              .filter((h) => (filter === "inactive" ? !h.isActive : filter === "unverified" ? !h.isVerified : true)),
          );
        }
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Resolve failed");
    } finally {
      setBusyId(null);
    }
  }

  async function moderateReview(id: number, isApproved: boolean) {
    if (busyId != null) return;
    setBusyId(id);
    try {
      await api.moderateReview(id, isApproved);
      setReviews((items) => items.map((item) => item.id === id ? { ...item, isApproved } : item));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Review moderation failed");
    } finally {
      setBusyId(null);
    }
  }

  return {
    hostels,
    reports,
    reviews,
    filter,
    setFilter,
    error,
    busyId,
    clear,
    toggleVerify,
    toggleFeature,
    resolve,
    moderateReview,
  };
}
