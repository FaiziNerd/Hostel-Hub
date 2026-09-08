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

const links = [
  { href: "/discover", label: "Discover" },
  { href: "/cities", label: "Cities" },
  { href: "/owner", label: "Owners" },
  { href: "/privacy", label: "Privacy" },
] as const;

export function SiteHeader() {
  const pathname = usePathname();
  const cinematic = pathname === "/";

  if (cinematic) {
    return (
      <header className="pointer-events-none absolute inset-x-0 top-0 z-50">
        <div className="pointer-events-auto mx-auto grid w-full max-w-6xl grid-cols-[1fr_auto_1fr] items-center gap-3 px-4 pt-4 sm:px-6 sm:pt-5">
          <Link
            href="/"
            className="hh-display flex size-10 shrink-0 items-center justify-center justify-self-start rounded-full border border-emerald-900/10 bg-white/95 text-sm tracking-[-0.04em] text-[#0a2618] shadow-[0_2px_8px_rgba(16,185,129,0.06)] transition-colors hover:bg-emerald-50"
            aria-label="Hostel Hub home"
          >
            HH
          </Link>

          <nav className="hidden items-center justify-center gap-1 rounded-full border border-emerald-900/10 bg-white/90 px-2 py-1.5 text-sm font-medium tracking-[-0.02em] text-[#0a2618] shadow-[0_4px_24px_rgba(16,185,129,0.06)] backdrop-blur-md md:flex">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="rounded-full px-3.5 py-2 text-[#375245] transition-colors duration-150 hover:bg-emerald-50 hover:text-[#0a2618]"
              >
                {l.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center justify-self-end gap-2">
            <Link
              href="/owner"
              className="hidden rounded-full border border-emerald-900/15 bg-white/95 px-4 py-2.5 text-sm font-medium tracking-[-0.02em] text-[#0a2618] shadow-[0_2px_8px_rgba(16,185,129,0.06)] transition-[background-color,border-color] duration-150 hover:bg-emerald-50 md:inline-flex"
            >
              Owner Login
            </Link>
            <Sheet>
              <SheetTrigger
                className="inline-flex size-10 items-center justify-center rounded-full border border-black/[0.08] bg-white text-[#0b1220] shadow-[0_2px_8px_rgba(0,0,0,0.04)] md:hidden"
                aria-label="Open menu"
              >
                <MenuIcon className="size-5" />
              </SheetTrigger>
              <SheetContent side="right" className="w-[min(100%,20rem)] gap-0 border-l border-slate-200 bg-white p-0 text-[#0b1220]">
                <SheetHeader className="border-b border-slate-200 px-4 py-4">
                  <SheetTitle className="hh-display text-lg text-[#0b1220]">Menu</SheetTitle>
                </SheetHeader>
                <nav className="flex flex-col p-2">
                  {links.map((l) => (
                    <SheetClose
                      key={l.href}
                      render={
                        <Link
                          href={l.href}
                          className="flex min-h-11 items-center rounded-lg px-3 text-base font-medium tracking-[-0.02em] text-[#334155] hover:bg-slate-100"
                        />
                      }
                    >
                      {l.label}
                    </SheetClose>
                  ))}
                </nav>
                <div className="mt-auto border-t border-slate-200 p-4">
                  <SheetClose
                    render={
                      <Link
                        href="/discover"
                        className="flex w-full items-center justify-center rounded-full bg-[#0b1220] px-4 py-3 text-sm font-medium text-white shadow-sm"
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

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-[color-mix(in_srgb,var(--color-canvas)_88%,white)] backdrop-blur-md">
      <div className="mx-auto flex h-14 w-full max-w-5xl items-center justify-between gap-3 px-4 sm:h-16 sm:px-8">
        <Link href="/" className="hh-display shrink-0 text-lg text-[var(--color-ink)] sm:text-xl">
          Hostel Hub
        </Link>

        <nav className="hidden items-center gap-7 text-sm font-medium tracking-[-0.02em] md:flex">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="inline-flex min-h-10 items-center text-[var(--muted-foreground)] transition-colors duration-[140ms] hover:text-[var(--color-ink)]"
            >
              {l.label}
            </Link>
          ))}
          <Link
            href="/discover"
            className="inline-flex h-9 items-center rounded-[7px] bg-[var(--color-ink)] px-3.5 text-sm font-medium text-white"
          >
            Open Discover
          </Link>
        </nav>

        <div className="flex items-center gap-2 md:hidden">
          <Link
            href="/discover"
            className="inline-flex h-9 items-center rounded-[7px] bg-[var(--color-ink)] px-3 text-xs font-medium text-white"
          >
            Discover
          </Link>
          <Sheet>
            <SheetTrigger
              className="inline-flex size-9 items-center justify-center rounded-[7px] border border-[var(--border)] bg-[var(--color-surface)]"
              aria-label="Open menu"
            >
              <MenuIcon className="size-5" />
            </SheetTrigger>
            <SheetContent side="right" className="w-[min(100%,20rem)] gap-0 p-0">
              <SheetHeader className="border-b border-border px-4 py-4">
                <SheetTitle className="hh-display text-lg">Menu</SheetTitle>
              </SheetHeader>
              <nav className="flex flex-col p-2">
                {links.map((l) => (
                  <SheetClose
                    key={l.href}
                    render={
                      <Link
                        href={l.href}
                        className="flex min-h-11 items-center rounded-[5px] px-3 text-base font-medium tracking-[-0.02em] text-[var(--color-ink)] hover:bg-muted"
                      />
                    }
                  >
                    {l.label}
                  </SheetClose>
                ))}
              </nav>
              <div className="mt-auto border-t border-border p-4">
                <SheetClose
                  render={
                    <Link
                      href="/discover"
                      className="flex w-full items-center justify-center rounded-[7px] bg-[var(--color-ink)] px-4 py-3 text-sm font-medium text-white"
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
