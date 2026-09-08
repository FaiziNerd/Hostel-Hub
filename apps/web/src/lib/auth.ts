"use client";

import { useCallback, useSyncExternalStore } from "react";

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

function subscribe(onStoreChange: () => void) {
  window.addEventListener(EVENT, onStoreChange);
  window.addEventListener("storage", onStoreChange);
  return () => {
    window.removeEventListener(EVENT, onStoreChange);
    window.removeEventListener("storage", onStoreChange);
  };
}

function getSnapshot(): string | null {
  return localStorage.getItem(KEY);
}

function getServerSnapshot(): string | null {
  return null;
}

export function useAuthSession(): AuthSession | null {
  const raw = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AuthSession;
  } catch {
    return null;
  }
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
