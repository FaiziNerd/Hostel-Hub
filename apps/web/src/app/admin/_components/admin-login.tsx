"use client";

import { FormEvent, useState } from "react";
import { api } from "@/lib/api";
import { clearAuthSession } from "@/lib/auth";
import { PageShell } from "@/components/page-shell";

/** Staff sign-in. `nonStaffEmail` is set when a plain owner account is signed in. */
export function AdminLogin({ nonStaffEmail }: { nonStaffEmail: string | null }) {
  const [authError, setAuthError] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);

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

  return (
    <PageShell width="auth">
      <h1 className="hh-page-title !text-4xl">Admin</h1>
      <p className="hh-page-lede">Verify listings and handle student reports.</p>
      {nonStaffEmail && (
        <p className="hh-error mt-3">
          Signed in as {nonStaffEmail}, but this account is not an admin or moderator. Sign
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
