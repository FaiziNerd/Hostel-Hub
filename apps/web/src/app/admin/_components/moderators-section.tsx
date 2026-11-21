"use client";

import { FormEvent, useEffect, useState } from "react";
import { api, type AdminModerator, type City } from "@/lib/api";

/** Admin-only: assign city moderators. Mount it only for admins. */
export function ModeratorsSection() {
  const [moderators, setModerators] = useState<AdminModerator[]>([]);
  const [modCities, setModCities] = useState<City[]>([]);
  const [assignEmail, setAssignEmail] = useState("");
  const [assignCityIds, setAssignCityIds] = useState<number[]>([]);
  const [modError, setModError] = useState<string | null>(null);
  const [modBusy, setModBusy] = useState(false);

  useEffect(() => {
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
  }, []);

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

  return (
    <>
      {modError && (
        <p className="mt-4 hh-error" role="alert">
          {modError}
        </p>
      )}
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
    </>
  );
}
