"use client";

import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="bg-[#123f2c] px-5 py-12 text-sm text-white/60 sm:px-8">
      <div className="mx-auto flex max-w-7xl flex-col items-start gap-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-md">
          <span className="hh-display text-white">Hostel Hub</span>. Student hostels across
          Islamabad, Rawalpindi, Lahore, and Karachi.
        </p>
        <div className="flex flex-wrap gap-5 font-medium tracking-[-0.02em] text-white">
          <Link
            href="/cities"
            className="inline-flex min-h-11 items-center py-2 transition-[color] duration-[140ms] hover:text-white/75"
          >
            Cities
          </Link>
          <Link
            href="/privacy"
            className="inline-flex min-h-11 items-center py-2 transition-[color] duration-[140ms] hover:text-white/75"
          >
            Privacy
          </Link>
          <Link
            href="/discover"
            className="inline-flex min-h-11 items-center py-2 transition-[color] duration-[140ms] hover:text-white/75"
          >
            Discover
          </Link>
          <Link
            href="/owner"
            className="inline-flex min-h-11 items-center py-2 transition-[color] duration-[140ms] hover:text-white/75"
          >
            Owners
          </Link>
        </div>
      </div>
    </footer>
  );
}
