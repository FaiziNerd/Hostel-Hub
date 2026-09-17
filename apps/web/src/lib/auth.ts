"use client";

import { useCallback, useEffect, useState } from "react";

export type AuthOwner = {
  id: number;
  email: string;
  name: string;
  phone: string;
  role: "owner" | "moderator" | "admin";
  isVerified: boolean;
};

export type AuthSession = {
  accessToken: string;
  refreshToken: string;
  owner: AuthOwner;
};

const KEY = "hh_auth";
const EVENT = "hh-auth";

function emitAuthChange() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(EVENT));
  }
}

export function getAuthSession(): AuthSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    return JSON.parse(raw) as AuthSession;
  } catch {
    return null;
  }
}

export function setAuthSession(session: AuthSession) {
  localStorage.setItem(KEY, JSON.stringify(session));
  emitAuthChange();
}

export function clearAuthSession() {
  localStorage.removeItem(KEY);
  emitAuthChange();
}

export function getAccessToken(): string | null {
  return getAuthSession()?.accessToken ?? null;
}

export function useAuthSession(): AuthSession | null {
  const [session, setSession] = useState<AuthSession | null>(null);

  useEffect(() => {
    const read = () => setSession(getAuthSession());
    const timer = window.setTimeout(read, 0);
    window.addEventListener(EVENT, read);
    window.addEventListener("storage", read);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener(EVENT, read);
      window.removeEventListener("storage", read);
    };
  }, []);

  return session;
}

export function useAuthOwner(): AuthOwner | null {
  return useAuthSession()?.owner ?? null;
}

/** Stable logout helper for client components */
export function useLogout() {
  return useCallback(() => {
    clearAuthSession();
  }, []);
}
