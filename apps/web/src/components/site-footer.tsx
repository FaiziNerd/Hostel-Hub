"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function SiteFooter() {
  const pathname = usePathname();
  const cinematic = pathname === "/";

  if (cinematic) {
    return (
      <footer className="mx-auto w-full max-w-6xl border-t border-[#d8dee6] px-4 py-10 text-sm text-[#64748b] sm:px-6">
        <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-md">
            <span className="font-[family-name:var(--font-mono)] font-medium tracking-[-0.03em] text-[#0b1220]">
              Hostel Hub
            </span>
            . Islamabad student hostels on a map.
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-medium tracking-[-0.02em] text-[#334155]">
            <Link href="/cities" className="transition-colors hover:text-[#0b1220]">
              Cities
            </Link>
            <Link href="/privacy" className="transition-colors hover:text-[#0b1220]">
              Privacy
            </Link>
            <Link href="/discover" className="transition-colors hover:text-[#0b1220]">
              Discover
            </Link>
            <Link href="/owner" className="transition-colors hover:text-[#0b1220]">
              Owners
            </Link>
          </div>
        </div>
      </footer>
    );
  }

  return (
    <footer className="mx-auto mt-8 w-full max-w-5xl border-t border-[var(--border)] px-4 py-8 text-sm text-[var(--muted-foreground)]">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p>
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
