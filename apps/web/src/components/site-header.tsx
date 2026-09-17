"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MenuIcon } from "lucide-react";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

const nav = [
  { href: "/discover", label: "Discover" },
  { href: "/cities", label: "Cities" },
  { href: "/owner", label: "Owners" },
  { href: "/privacy", label: "Privacy" },
];

export function SiteHeader() {
  const pathname = usePathname();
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
      <div className={`pointer-events-auto mx-auto grid w-full max-w-6xl grid-cols-[1fr_auto_1fr] items-center gap-3 px-4 sm:px-6 ${cinematic ? "pt-4 sm:pt-5" : "py-3"}`}>
        <Link
          href="/"
          className="flex size-10 shrink-0 items-center justify-center justify-self-start rounded-full border border-[var(--border)] bg-white/95 text-[var(--color-ink)] shadow-[var(--shadow-border)] transition-colors hover:bg-[var(--accent)]"
          aria-label="Hostel Hub home"
        >
          <span className="hh-display text-[0.95rem] leading-none">HH</span>
        </Link>

        <nav
          aria-label="Primary"
          className="hidden items-center justify-center gap-1 rounded-full border border-emerald-900/10 bg-white/90 px-2 py-1.5 text-sm font-medium tracking-[-0.02em] text-[var(--color-ink)] shadow-[0_4px_24px_rgba(16,185,129,0.06)] backdrop-blur-md md:flex"
        >
          {nav.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              aria-current={isActive(l.href) ? "page" : undefined}
              className="rounded-full px-3.5 py-2 text-[var(--muted-foreground)] transition-colors duration-150 hover:bg-[var(--accent)] hover:text-[var(--color-ink)] aria-[current=page]:bg-[var(--accent)] aria-[current=page]:text-[var(--color-ink)]"
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center justify-self-end gap-2">
          <Link
            href="/owner"
            className="hidden rounded-full border border-[var(--border)] bg-white/95 px-4 py-2 text-sm font-medium tracking-[-0.02em] text-[var(--color-ink)] shadow-[var(--shadow-border)] transition-colors hover:bg-[var(--accent)] md:inline-flex"
          >
            Owner Login
          </Link>
          <Sheet>
            <SheetTrigger
              className="inline-flex size-10 items-center justify-center rounded-full border border-[var(--border)] bg-white text-[var(--color-ink)] shadow-[var(--shadow-border)] md:hidden"
              aria-label="Open menu"
            >
              <MenuIcon className="size-5" />
            </SheetTrigger>
            <SheetContent
              side="right"
              className="w-[min(100%,20rem)] gap-0 border-l border-[var(--border)] bg-white p-0 text-[var(--color-ink)]"
            >
              <SheetHeader className="border-b border-[var(--border)] px-4 py-4">
                <SheetTitle className="hh-display text-lg">Menu</SheetTitle>
              </SheetHeader>
              <nav aria-label="Menu" className="flex flex-col p-2">
                {nav.map((l) => (
                  <SheetClose
                    key={l.href}
                    render={
                      <Link
                        href={l.href}
                        aria-current={isActive(l.href) ? "page" : undefined}
                        className="flex min-h-11 items-center rounded-full px-3.5 text-base font-medium tracking-[-0.02em] text-[var(--muted-foreground)] hover:bg-[var(--accent)] hover:text-[var(--color-ink)]"
                      />
                    }
                  >
                    {l.label}
                  </SheetClose>
                ))}
              </nav>
              <div className="mt-auto border-t border-[var(--border)] p-4">
                <SheetClose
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
