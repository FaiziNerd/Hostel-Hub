"use client";

import { useEffect } from "react";
import * as Sentry from "@sentry/react";

let started = false;

export function SentryInit() {
  useEffect(() => {
    const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN;
    if (!dsn || started) return;
    Sentry.init({
      dsn,
      environment: process.env.NODE_ENV,
      tracesSampleRate: 0.1,
    });
    started = true;
  }, []);

  return null;
}
