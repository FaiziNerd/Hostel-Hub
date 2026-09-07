"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { api, type AdminHostel, type AdminReport } from "@/lib/api";
import { clearAuthSession, useAuthOwner } from "@/lib/auth";

export default function AdminPage() {
  const sessionOwner = useAuthOwner();
  const adminId = sessionOwner?.role === "admin" ? sessionOwner.id : null;
  const isAdmin = sessionOwner?.role === "admin" ? sessionOwner : null;
  const nonAdminSignedIn = Boolean(sessionOwner && sessionOwner.role !== "admin");

  const [authError, setAuthError] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);

  const [hostels, setHostels] = useState<AdminHostel[]>([]);
  const [reports, setReports] = useState<AdminReport[]>([]);
  const [filter, setFilter] = useState<"all" | "unverified" | "inactive">("unverified");
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);

  useEffect(() => {
    if (adminId == null) return;
    let cancelled = false;
    void (async () => {
      try {
        const params = new URLSearchParams();
        if (filter === "unverified") params.set("verified", "false");
        if (filter === "inactive") params.set("active", "false");
        const [hostelList, reportList] = await Promise.all([
          api.adminHostels(params),
          api.adminReports(),
        ]);
        if (cancelled) return;
        setHostels(hostelList);
        setReports(reportList);
        setError(null);
      } catch (e) {
        if (cancelled) return;
        setError(e instanceof Error ? e.message : "Failed to load admin data");
        if (String((e as Error).message).toLowerCase().includes("admin")) {
          clearAuthSession();
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [adminId, filter]);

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
      if (session.owner.role !== "admin") {
        clearAuthSession();
        setAuthError("Not an admin account.");
      }
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setAuthBusy(false);
    }
  }

  function logout() {
    clearAuthSession();
    setHostels([]);
    setReports([]);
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

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-lg px-4 py-8 sm:py-12">
        <h1 className="font-[family-name:var(--font-display)] text-3xl text-[var(--color-ink)] sm:text-4xl">
          Admin
        </h1>
        <p className="mt-3 text-[var(--color-muted)]">Verify listings and handle student reports.</p>
        {nonAdminSignedIn && sessionOwner && (
          <p className="mt-3 text-sm text-red-700">
            Signed in as {sessionOwner.email}, but this account is not an admin. Sign in with an
            admin account.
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
          {authError && <p className="text-sm text-red-700">{authError}</p>}
          <button
            type="submit"
            disabled={authBusy}
            className="w-full hh-btn hh-btn-forest disabled:opacity-60"
          >
            {authBusy ? "Signing in…" : "Sign in"}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:py-10">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="font-[family-name:var(--font-display)] text-3xl text-[var(--color-ink)] sm:text-4xl">
            Admin queue
          </h1>
          <p className="mt-1 text-[var(--color-muted)]">{isAdmin.email}</p>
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

      {error && <p className="mt-4 hh-error">{error}</p>}

      <section className="mt-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-semibold">Hostels</h2>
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
                onClick={() => setFilter(value)}
                className={`rounded-lg px-3 py-1.5 ${filter === value ? "bg-[var(--color-accent)] text-white" : "bg-white/70"}`}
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
              className="flex flex-wrap items-start justify-between gap-3 border-b border-black/10 py-3"
            >
              <div>
                <Link href={`/hostels/${h.id}`} className="font-semibold hover:text-[var(--color-muted)]">
                  {h.name}
                </Link>
                <p className="text-sm text-[var(--color-muted)]">
                  {h.city.name} · {h.address}
                </p>
                <p className="text-sm text-[var(--color-muted)]">
                  Owner {h.owner.name} · {h.owner.phone} · {h.imageCount} photos · {h.reportCount}{" "}
                  reports
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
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
                  className="rounded-lg bg-[var(--color-accent)] px-3 py-1.5 text-sm font-semibold text-white disabled:opacity-60"
                >
                  {h.isVerified ? "Unverify" : "Verify"}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-semibold">Open reports</h2>
        <div className="mt-3 space-y-2">
          {reports.length === 0 && (
            <p className="hh-empty">No open reports.</p>
          )}
          {reports.map((r) => (
            <div key={r.id} className="border-b border-black/10 py-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-semibold">
                    <Link href={`/hostels/${r.hostel.id}`} className="hover:text-[var(--color-muted)]">
                      {r.hostel.name}
                    </Link>{" "}
                    · {r.reason}
                  </p>
                  {r.note && <p className="mt-1 text-sm text-[var(--color-muted)]">{r.note}</p>}
                  <p className="mt-1 text-xs text-black/50">
                    {new Date(r.createdAt).toLocaleString()} · listing{" "}
                    {r.hostel.isActive ? "active" : "hidden"}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={busyId === r.id}
                    onClick={() => void resolve(r.id, "dismissed")}
                    className="rounded-lg bg-white px-3 py-1.5 text-sm ring-1 ring-black/10 disabled:opacity-60"
                  >
                    Dismiss
                  </button>
                  <button
                    type="button"
                    disabled={busyId === r.id}
                    onClick={() => void resolve(r.id, "resolved")}
                    className="rounded-lg bg-[var(--color-accent)] px-3 py-1.5 text-sm font-semibold text-white disabled:opacity-60"
                  >
                    Resolve
                  </button>
                  <button
                    type="button"
                    disabled={busyId === r.id}
                    onClick={() => void resolve(r.id, "resolved", true)}
                    className="rounded-lg bg-red-700 px-3 py-1.5 text-sm font-semibold text-white disabled:opacity-60"
                  >
                    Unpublish
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
