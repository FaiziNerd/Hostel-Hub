"use client";

import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mx-auto w-full max-w-6xl border-t border-[var(--border)] px-4 py-10 text-sm text-[var(--muted-foreground)] sm:px-6">
      <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-md">
          <span className="hh-display text-[var(--color-ink)]">Hostel Hub</span>. Islamabad student
          hostels on a map.
        </p>
        <div className="flex flex-wrap gap-5 font-medium tracking-[-0.02em] text-[var(--color-ink)]">
          <Link
            href="/cities"
            className="transition-[color] duration-[140ms] hover:text-[var(--muted-foreground)]"
          >
            Cities
          </Link>
          <Link
            href="/privacy"
            className="transition-[color] duration-[140ms] hover:text-[var(--muted-foreground)]"
          >
            Privacy
          </Link>
          <Link
            href="/discover"
            className="transition-[color] duration-[140ms] hover:text-[var(--muted-foreground)]"
          >
            Discover
          </Link>
          <Link
            href="/owner"
            className="transition-[color] duration-[140ms] hover:text-[var(--muted-foreground)]"
          >
            Owners
          </Link>
        </div>
      </div>
    </footer>
  );
}
