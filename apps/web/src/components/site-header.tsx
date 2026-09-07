"use client";

import Link from "next/link";
import { useState } from "react";

const links = [
  { href: "/discover", label: "Discover" },
  { href: "/owner", label: "For owners" },
  { href: "/admin", label: "Admin" },
] as const;

export function SiteHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--color-border)] bg-[color-mix(in_srgb,var(--color-canvas)_92%,white)] backdrop-blur-md">
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-3 px-4 py-3">
        <Link
          href="/"
          className="shrink-0 font-[family-name:var(--font-display)] text-xl tracking-tight text-[var(--color-ink)] sm:text-2xl"
          onClick={() => setOpen(false)}
        >
          Hostel Hub
        </Link>

        <nav className="hidden items-center gap-6 text-sm font-semibold text-[var(--color-ink)] md:flex">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="hover:text-[var(--color-muted)]">
              {l.label}
            </Link>
          ))}
          <Link href="/discover" className="hh-btn hh-btn-primary !py-2 !px-3.5">
            Open Discover
          </Link>
        </nav>

        <div className="flex items-center gap-2 md:hidden">
          <Link
            href="/discover"
            className="hh-btn hh-btn-primary !px-3 !py-2 text-xs"
            onClick={() => setOpen(false)}
          >
            Discover
          </Link>
          <button
            type="button"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
            className="inline-flex h-10 w-10 items-center justify-center rounded-[6px] border border-[var(--color-border)] bg-white"
            onClick={() => setOpen((v) => !v)}
          >
            <span className="sr-only">Menu</span>
            <span className="flex w-4 flex-col gap-1.5" aria-hidden>
              <span className={`h-px w-full bg-[var(--color-ink)] transition ${open ? "translate-y-[7px] rotate-45" : ""}`} />
              <span className={`h-px w-full bg-[var(--color-ink)] transition ${open ? "opacity-0" : ""}`} />
              <span className={`h-px w-full bg-[var(--color-ink)] transition ${open ? "-translate-y-[7px] -rotate-45" : ""}`} />
            </span>
          </button>
        </div>
      </div>

      {open && (
        <nav id="mobile-nav" className="border-t border-[var(--color-border)] bg-white px-4 py-2 md:hidden">
          <ul className="flex flex-col text-base font-semibold">
            {links.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  className="block border-b border-[var(--color-border)] px-1 py-3 last:border-0"
                  onClick={() => setOpen(false)}
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
