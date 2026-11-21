"use client";

import { FormEvent, useState } from "react";
import { api } from "@/lib/api";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { PageShell } from "@/components/page-shell";
import { Field } from "@/components/form-fields";

type Mode = "login" | "register";

/** Sign-in / registration screen. A successful login updates the auth store, which re-renders the page. */
export function OwnerAuth() {
  const [mode, setMode] = useState<Mode>("login");
  const [authError, setAuthError] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);

  async function onAuth(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setAuthBusy(true);
    setAuthError(null);
    const data = new FormData(e.currentTarget);
    const email = String(data.get("email") ?? "");
    const password = String(data.get("password") ?? "");
    try {
      if (mode === "register") {
        if (password !== String(data.get("confirmPassword") ?? "")) {
          throw new Error("Passwords do not match");
        }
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

  return (
    <PageShell width="auth">
      <h1 className="hh-page-title">List your hostel</h1>
      <p className="hh-page-lede">
        Free listings for hostel owners in our beta cities. Students reach you by Call or WhatsApp.
      </p>

      <div className="mt-6 flex gap-2 text-sm font-medium tracking-[-0.02em]">
        <button
          type="button"
          className={`hh-seg ${mode === "login" ? "hh-seg-active" : ""}`}
          aria-pressed={mode === "login"}
          onClick={() => { setMode("login"); setAuthError(null); }}
        >
          Sign In
        </button>
        <button
          type="button"
          className={`hh-seg ${mode === "register" ? "hh-seg-active" : ""}`}
          aria-pressed={mode === "register"}
          onClick={() => { setMode("register"); setAuthError(null); }}
        >
          Create Account
        </button>
      </div>

      <form onSubmit={onAuth} className="mt-6 space-y-3 hh-panel">
        {mode === "register" && (
          <>
            <Field label="Name" name="name" required />
            <Field label="Phone" name="phone" type="tel" placeholder="0300 1234567" minLength={10} required />
          </>
        )}
        <Field label="Email" name="email" type="email" required />
        <Field label="Password" name="password" type="password" minLength={8} required />
        {mode === "register" && <Field label="Confirm password" name="confirmPassword" type="password" minLength={8} required />}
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

      {process.env.NODE_ENV === "development" && (
        <p className="mt-4 text-sm text-[var(--muted-foreground)]">
          Demo owner: <code>owner@demo.hostelhub.local</code> / <code>DemoOwner123!</code>
        </p>
      )}
    </PageShell>
  );
}
