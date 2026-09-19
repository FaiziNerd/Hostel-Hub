"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MapPin, MenuIcon } from "lucide-react";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

const nav = [
  { href: "/discover", label: "Discover" },
  { href: "/cities", label: "Cities" },
  { href: "/owner", label: "Owners" },
  { href: "/privacy", label: "Privacy" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const cinematic = pathname === "/";
  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header
      className={
        cinematic
          ? "pointer-events-none absolute inset-x-0 top-0 z-50"
          : "sticky top-0 z-40 border-b border-[var(--border)] bg-[color-mix(in_srgb,var(--color-canvas)_86%,white)] backdrop-blur-md"
      }
    >
      <div className={`pointer-events-auto mx-auto grid w-full max-w-7xl grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-5 sm:px-8 md:grid-cols-[1fr_auto_1fr] ${cinematic ? "pt-[max(1.25rem,env(safe-area-inset-top))] sm:pt-6" : "py-3"}`}>
        <Link
          href="/"
          className="flex shrink-0 items-center justify-self-start gap-2.5 text-[var(--color-ink)] transition-opacity hover:opacity-70"
          aria-label="Hostel Hub home"
        >
          <span className="grid size-9 place-items-center rounded-full bg-[#123f2c] text-white">
            <MapPin className="size-4" strokeWidth={2.2} />
          </span>
          <span className="whitespace-nowrap font-[family-name:var(--font-sign)] text-xl font-semibold tracking-[-0.035em] max-[260px]:hidden">
            Hostel Hub
          </span>
        </Link>

        <nav
          aria-label="Primary"
          className={`hidden items-center justify-center text-sm font-medium tracking-[-0.02em] text-[var(--color-ink)] md:col-start-2 md:flex ${
            cinematic ? "gap-7" : "gap-1 rounded-full border border-emerald-900/10 bg-white/90 px-2 py-1.5 shadow-[0_4px_24px_rgba(16,185,129,0.06)] backdrop-blur-md"
          }`}
        >
          {nav.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              aria-current={isActive(l.href) ? "page" : undefined}
              className={`text-[var(--muted-foreground)] transition-colors duration-150 hover:text-[var(--color-ink)] ${
                cinematic ? "py-2" : "rounded-full px-3.5 py-2 hover:bg-[var(--accent)] aria-[current=page]:bg-[var(--accent)]"
              }`}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="col-start-2 flex items-center justify-self-end gap-2 md:col-start-3">
          <Link
            href="/owner"
            className={`hidden rounded-full px-4 py-2 text-sm font-medium tracking-[-0.02em] transition-colors md:inline-flex ${
              cinematic
                ? "bg-[#123f2c] !text-white hover:bg-[#0b3020]"
                : "bg-[#edc75e] text-[#123f2c] shadow-[var(--shadow-border)] hover:bg-[#f4d87f]"
            }`}
          >
            Owner Login
          </Link>
          <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              className="inline-flex size-11 items-center justify-center rounded-full border border-[var(--border)] bg-white text-[var(--color-ink)] shadow-[var(--shadow-border)] md:hidden"
              aria-label="Open menu"
              aria-expanded={menuOpen}
            >
              <MenuIcon className="size-5" />
            </button>
            <SheetContent
              side="right"
              className="w-[min(88vw,22rem)] gap-0 border-l border-[var(--border)] bg-white p-0 text-[var(--color-ink)]"
            >
              <SheetHeader className="border-b border-[var(--border)] px-5 py-5">
                <SheetTitle className="hh-display text-xl">Menu</SheetTitle>
              </SheetHeader>
              <nav aria-label="Menu" className="flex flex-col gap-1 p-3">
                {nav.map((l) => (
                  <SheetClose
                    key={l.href}
                    nativeButton={false}
                    render={
                      <Link
                        href={l.href}
                        aria-current={isActive(l.href) ? "page" : undefined}
                        className="flex min-h-12 items-center rounded-xl px-4 text-base font-medium tracking-[-0.02em] text-[var(--muted-foreground)] hover:bg-[var(--accent)] hover:text-[var(--color-ink)] aria-[current=page]:bg-[var(--accent)] aria-[current=page]:text-[var(--color-ink)]"
                      />
                    }
                  >
                    {l.label}
                  </SheetClose>
                ))}
              </nav>
              <div className="mt-auto border-t border-[var(--border)] p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
                <SheetClose
                  nativeButton={false}
                  render={
                    <Link
                      href="/discover"
                      className="flex w-full items-center justify-center rounded-full bg-[var(--primary)] px-4 py-3 text-sm font-medium text-white hover:brightness-110"
                    />
                  }
                >
                  Open Discover
                </SheetClose>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
