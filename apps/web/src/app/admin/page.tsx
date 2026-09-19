"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import {
  api,
  type AdminHostel,
  type AdminModerator,
  type AdminReport,
  type AdminReview,
  type City,
} from "@/lib/api";
import { clearAuthSession, useAuthOwner } from "@/lib/auth";
import { formatDateTime } from "@/lib/format";
import { PageShell } from "@/components/page-shell";

export default function AdminPage() {
  const sessionOwner = useAuthOwner();
  const staff = sessionOwner && (sessionOwner.role === "admin" || sessionOwner.role === "moderator")
    ? sessionOwner
    : null;
  const isAdmin = sessionOwner?.role === "admin";
  const nonStaffSignedIn = Boolean(sessionOwner && !staff);

  const [authError, setAuthError] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);

  const [hostels, setHostels] = useState<AdminHostel[]>([]);
  const [reports, setReports] = useState<AdminReport[]>([]);
  const [reviews, setReviews] = useState<AdminReview[]>([]);
  const [filter, setFilter] = useState<"all" | "unverified" | "inactive">("unverified");
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);

  const [moderators, setModerators] = useState<AdminModerator[]>([]);
  const [modCities, setModCities] = useState<City[]>([]);
  const [assignEmail, setAssignEmail] = useState("");
  const [assignCityIds, setAssignCityIds] = useState<number[]>([]);
  const [modError, setModError] = useState<string | null>(null);
  const [modBusy, setModBusy] = useState(false);

  useEffect(() => {
    if (!staff) return;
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
  }, [staff, filter]);

  useEffect(() => {
    if (!isAdmin) return;
    let cancelled = false;
    void (async () => {
      try {
        const [mods, cities] = await Promise.all([
          api.adminModerators(),
          api.cities({ includePlanned: true }),
        ]);
        if (cancelled) return;
        setModerators(Array.isArray(mods) ? mods : []);
        setModCities(Array.isArray(cities) ? cities : []);
        setModError(null);
      } catch (e) {
        if (cancelled) return;
        setModError(e instanceof Error ? e.message : "Failed to load moderators");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isAdmin]);

  async function reloadModerators() {
    try {
      const mods = await api.adminModerators();
      setModerators(mods);
      setModError(null);
    } catch (e) {
      setModError(e instanceof Error ? e.message : "Failed to reload moderators");
    }
  }

  function toggleCity(id: number) {
    setAssignCityIds((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));
  }

  async function onLogin(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setAuthBusy(true);
    setAuthError(null);
    const data = new FormData(e.currentTarget);
    try {
      const session = await api.login({
        email: String(data.get("email") ?? ""),
        password: String(data.get("password") ?? ""),
      });
      if (session.owner.role !== "admin" && session.owner.role !== "moderator") {
        clearAuthSession();
        setAuthError("Not an admin or moderator account.");
      }
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setAuthBusy(false);
    }
  }

  async function assignModerator(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (modBusy) return;
    setModBusy(true);
    setModError(null);
    try {
      await api.assignModerator(assignEmail.trim(), assignCityIds);
      setAssignEmail("");
      setAssignCityIds([]);
      await reloadModerators();
    } catch (err) {
      setModError(err instanceof Error ? err.message : "Assign failed");
    } finally {
      setModBusy(false);
    }
  }

  async function removeModerator(ownerId: number) {
    if (modBusy) return;
    setModBusy(true);
    setModError(null);
    try {
      await api.removeModerator(ownerId);
      await reloadModerators();
    } catch (err) {
      setModError(err instanceof Error ? err.message : "Remove failed");
    } finally {
      setModBusy(false);
    }
  }

  function logout() {
    clearAuthSession();
    setHostels([]);
    setReports([]);
    setReviews([]);
    setModerators([]);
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

  if (!staff) {
    return (
      <PageShell width="auth">
        <h1 className="hh-page-title !text-4xl">Admin</h1>
        <p className="hh-page-lede">Verify listings and handle student reports.</p>
        {nonStaffSignedIn && sessionOwner && (
          <p className="hh-error mt-3">
            Signed in as {sessionOwner.email}, but this account is not an admin or moderator. Sign
            in with a staff account.
          </p>
        )}
        <form onSubmit={onLogin} className="mt-6 space-y-3 hh-panel">
          <label className="block text-sm">
            Email
            <input
              name="email"
              type="email"
              required
              defaultValue="admin@hostelhub.local"
              className="hh-field"
            />
          </label>
          <label className="block text-sm">
            Password
            <input
              name="password"
              type="password"
              required
              className="hh-field"
            />
          </label>
          {authError && (
            <p className="hh-error" role="alert">
              {authError}
            </p>
          )}
          <button
            type="submit"
            disabled={authBusy}
            className="w-full hh-btn hh-btn-forest disabled:opacity-60"
          >
            {authBusy ? "Signing in…" : "Sign in"}
          </button>
        </form>
      </PageShell>
    );
  }

  return (
    <PageShell width="wide">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="hh-page-title !text-4xl">Moderation queue</h1>
          <p className="mt-1 tracking-[0.006em] text-[var(--muted-foreground)]">
            {staff.email} · {staff.role === "admin" ? "admin" : "moderator"}
          </p>
        </div>
        <div className="flex gap-3 text-sm">
          <Link href="/owner" className="hh-btn hh-btn-ghost !py-2">
            Owner tools
          </Link>
          <button type="button" onClick={logout} className="hh-btn hh-btn-ghost !py-2">
            Sign out
          </button>
        </div>
      </div>

      {error && (
        <p className="mt-4 hh-error" role="alert">
          {error}
        </p>
      )}
      {modError && (
        <p className="mt-4 hh-error" role="alert">
          {modError}
        </p>
      )}

      <section className="mt-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="hh-section-title text-xl">Hostels</h2>
          <div className="flex gap-2 text-sm">
            {(
              [
                ["unverified", "Unverified"],
                ["inactive", "Hidden"],
                ["all", "All"],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                aria-pressed={filter === value}
                onClick={() => setFilter(value)}
                className="hh-seg"
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-3 space-y-2">
          {hostels.length === 0 && (
            <p className="hh-empty">Nothing in this filter.</p>
          )}
          {hostels.map((h) => (
            <div
              key={h.id}
              className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border)] py-3"
            >
              <div className="min-w-0 flex-1">
                <Link href={`/hostels/${h.id}`} className="block truncate font-medium tracking-[-0.02em] hover:text-[var(--muted-foreground)]">
                  {h.name}
                </Link>
                <p className="break-words text-sm text-[var(--muted-foreground)]">
                  {h.city.name} · {h.address}
                </p>
                <p className="break-words text-sm text-[var(--muted-foreground)]">
                  Owner {h.owner.name} · {h.owner.phone} · {h.imageCount} photos · {h.reportCount}{" "}
                  reports
                </p>
              </div>
              <div className="flex w-full flex-wrap gap-2 sm:w-auto">
                <span className="hh-tag">
                  {h.isVerified ? "Verified" : "Unverified"}
                </span>
                <span className="hh-tag">
                  {h.isActive ? "Active" : "Hidden"}
                </span>
                <button
                  type="button"
                  disabled={busyId === h.id}
                  onClick={() => void toggleVerify(h)}
                  className="min-h-11 rounded-full bg-[var(--primary)] px-4 py-2 text-sm font-medium tracking-[-0.02em] text-white disabled:opacity-60"
                >
                  {h.isVerified ? "Unverify" : "Verify"}
                </button>
                <button
                  type="button"
                  disabled={busyId === h.id}
                  onClick={() => void toggleFeature(h)}
                  className="hh-btn hh-btn-ghost !min-h-11 !px-4"
                >
                  {h.isFeatured ? "Unfeature" : "Feature"}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-10">
        <h2 className="hh-section-title text-xl">Open reports</h2>
        <div className="mt-3 space-y-2">
          {reports.length === 0 && (
            <p className="hh-empty">No open reports.</p>
          )}
          {reports.map((r) => (
            <div key={r.id} className="border-b border-[var(--border)] py-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-medium tracking-[-0.02em]">
                    <Link href={`/hostels/${r.hostel.id}`} className="hover:text-[var(--muted-foreground)]">
                      {r.hostel.name}
                    </Link>{" "}
                    · {r.reason}
                  </p>
                  {r.note && <p className="mt-1 text-sm text-[var(--muted-foreground)]">{r.note}</p>}
                  <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                    {formatDateTime(r.createdAt)} · listing{" "}
                    {r.hostel.isActive ? "active" : "hidden"}
                  </p>
                </div>
                <div className="grid w-full grid-cols-1 gap-2 sm:w-auto sm:grid-cols-3">
                  <button
                    type="button"
                    disabled={busyId === r.id}
                    onClick={() => void resolve(r.id, "dismissed")}
className="min-h-11 rounded-full bg-white px-4 py-2 text-sm ring-1 ring-[var(--border)] disabled:opacity-60"
                  >
                    Dismiss
                  </button>
                  <button
                    type="button"
                    disabled={busyId === r.id}
                    onClick={() => void resolve(r.id, "resolved")}
className="min-h-11 rounded-full bg-[var(--primary)] px-4 py-2 text-sm font-medium tracking-[-0.02em] text-white disabled:opacity-60"
                  >
                    Resolve
                  </button>
                  <button
                    type="button"
                    disabled={busyId === r.id}
                    onClick={() => void resolve(r.id, "resolved", true)}
                    className="min-h-11 rounded-full bg-red-700 px-4 py-2 text-sm font-medium tracking-[-0.02em] text-white disabled:opacity-60"
                  >
                    Unpublish
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-10">
        <h2 className="hh-section-title text-xl">Reviews</h2>
        <div className="mt-3 space-y-2">
          {reviews.length === 0 && <p className="hh-empty">No reviews yet.</p>}
          {reviews.map((review) => (
            <div key={review.id} className="border-b border-[var(--border)] py-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="max-w-2xl">
                  <p className="font-medium">{review.rating}/5 for{" "}
                    <Link href={`/hostels/${review.hostel.id}`}>{review.hostel.name}</Link>
                  </p>
                  <p className="text-sm text-[var(--muted-foreground)]">
                    {review.authorName} · {formatDateTime(review.createdAt)}
                  </p>
                  {review.comment && <p className="mt-2 text-sm">{review.comment}</p>}
                </div>
                <div className="flex gap-2">
                  <span className={`hh-tag ${review.isApproved ? "" : "hh-tag-warn"}`}>
                    {review.isApproved ? "Visible" : "Hidden"}
                  </span>
                  <button
                    type="button"
                    className="hh-btn hh-btn-ghost !min-h-11 !px-4"
                    disabled={busyId === review.id}
                    onClick={() => void moderateReview(review.id, !review.isApproved)}
                  >
                    {review.isApproved ? "Hide" : "Approve"}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {isAdmin && (
        <section className="mt-10 border-t border-[var(--border)] pt-8">
          <h2 className="hh-section-title text-xl">City moderators</h2>
          <p className="mt-1 text-sm text-[var(--muted-foreground)]">
            Moderators can verify listings and handle reports only in the cities assigned here.
          </p>

          <form onSubmit={assignModerator} className="mt-4 hh-panel space-y-4">
            <div>
              <label className="block text-sm">
                Account email
                <input
                  name="ownerEmail"
                  type="email"
                  required
                  value={assignEmail}
                  onChange={(e) => setAssignEmail(e.target.value)}
                  placeholder="owner@hostelhub.local"
                  className="hh-field"
                />
              </label>
            </div>
            <fieldset>
              <legend className="text-sm">Cities</legend>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                {modCities.map((c) => {
                  const checked = assignCityIds.includes(c.id);
                  return (
                    <label
                      key={c.id}
                      className={`flex cursor-pointer items-center gap-2 rounded-full border px-3.5 py-2 text-sm ${checked ? "border-emerald-900/30 bg-white" : "border-[var(--border)] bg-white/60"}`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleCity(c.id)}
                        className="accent-[var(--primary)]"
                      />
                      {c.name}
                      <span className="ml-auto text-xs text-[var(--muted-foreground)]">
                        {c.launchStatus}
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
            <button
              type="submit"
              disabled={modBusy || assignCityIds.length === 0}
              className="hh-btn hh-btn-forest disabled:opacity-60"
            >
              {modBusy ? "Assigning…" : "Assign moderator"}
            </button>
          </form>

          <div className="mt-6 space-y-2">
            {moderators.length === 0 && (
              <p className="hh-empty">No city moderators yet.</p>
            )}
            {moderators.map((m) => (
              <div
                key={m.ownerId}
                className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] py-3"
              >
                <div className="min-w-0 flex-1">
                  <p className="break-words font-medium tracking-[-0.02em]">
                    {m.name} · {m.email}
                  </p>
                  <p className="text-sm text-[var(--muted-foreground)]">
                    {m.cities.length === 0
                      ? "No cities assigned"
                      : m.cities.map((c) => c.name).join(", ")}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={modBusy}
                  onClick={() => void removeModerator(m.ownerId)}
                  className="min-h-11 rounded-full bg-white px-4 py-2 text-sm ring-1 ring-[var(--border)] disabled:opacity-60"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
    </PageShell>
  );
}