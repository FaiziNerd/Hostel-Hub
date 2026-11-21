"use client";

import { useEffect, useState, useSyncExternalStore, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname } from "next/navigation";

const nav = [
  { href: "/discover", label: "Discover" },
  { href: "/cities", label: "Cities" },
  { href: "/privacy", label: "Privacy" },
];

// Has the page scrolled past the top? Read from the browser without a
// setState-in-effect round trip; the server always renders "at the top".
function subscribeScroll(onChange: () => void) {
  window.addEventListener("scroll", onChange, { passive: true });
  return () => window.removeEventListener("scroll", onChange);
}
const getScrolled = () => window.scrollY > 12;
const getScrolledServer = () => false;

// true only in the browser, after hydration: the curtain portal needs document.body.
const noopSubscribe = () => () => {};
const getMounted = () => true;
const getMountedServer = () => false;

export function SiteHeader() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const mounted = useSyncExternalStore(noopSubscribe, getMounted, getMountedServer);

  // While the curtain is down: Escape closes it and the page behind can't scroll.
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    // Lock both: depending on the browser the page scrolls on <html> or <body>.
    const html = document.documentElement;
    const previous = [html.style.overflow, document.body.style.overflow];
    html.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      [html.style.overflow, document.body.style.overflow] = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);
  const scrolled = useSyncExternalStore(subscribeScroll, getScrolled, getScrolledServer);
  const isHome = pathname === "/";
  // Home starts with a transparent bar over the hero; once you scroll (or open
  // the menu) it switches to the same solid bar as every other page.
  const cinematic = isHome && !scrolled && !menuOpen;
  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header
      className={`${isHome ? "fixed inset-x-0" : "sticky"} top-0 z-50 border-b transition-[background-color,border-color] duration-200 ${
        cinematic
          ? "pointer-events-none border-transparent"
          : "border-[var(--border)] bg-[color-mix(in_srgb,var(--color-canvas)_86%,white)] backdrop-blur-md"
      }`}
    >
      <div className={`pointer-events-auto mx-auto grid w-full max-w-7xl grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-5 sm:px-8 md:grid-cols-[1fr_auto_1fr] ${cinematic ? "pt-[max(1.25rem,env(safe-area-inset-top))] sm:pt-6" : "py-3"}`}>
        <Link
          href="/"
          className="flex shrink-0 items-center justify-self-start gap-2.5 text-[var(--color-ink)] transition-opacity hover:opacity-70"
          aria-label="Hostel Hub home"
        >
          <span className="whitespace-nowrap font-[family-name:var(--font-sign)] text-xl font-semibold tracking-[-0.035em]">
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
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            className="inline-flex min-h-11 items-center justify-center rounded-full border border-[var(--border)] bg-white px-4 text-sm font-semibold tracking-[-0.02em] text-[var(--color-ink)] shadow-[var(--shadow-border)] md:hidden"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
          >
            {menuOpen ? "Close" : "Menu"}
          </button>
        </div>
      </div>

      {/* Mobile menu: a full-screen curtain that drops down behind the header bar.
          Portalled to <body> so it is fixed to the viewport, not to the header. */}
      {mounted &&
        createPortal(
          <div
            id="mobile-menu"
            className={`hh-curtain md:hidden ${menuOpen ? "hh-curtain-open" : ""}`}
            inert={!menuOpen}
          >
            <nav aria-label="Menu" className="flex flex-col px-5 pt-4 sm:px-8">
              {nav.map((l, i) => (
                <Link
                  key={l.href}
                  href={l.href}
                  onClick={() => setMenuOpen(false)}
                  aria-current={isActive(l.href) ? "page" : undefined}
                  style={{ "--i": i } as CSSProperties}
                  className="hh-curtain-item flex min-h-16 items-center border-b border-[var(--border)] font-[family-name:var(--font-sign)] text-3xl font-semibold tracking-[-0.04em] text-[var(--color-ink)] aria-[current=page]:text-[var(--color-brand)]"
                >
                  {l.label}
                </Link>
              ))}
            </nav>
            <div className="hh-curtain-item px-5 pt-8 sm:px-8" style={{ "--i": nav.length } as CSSProperties}>
              <Link
                href="/discover"
                onClick={() => setMenuOpen(false)}
                className="flex w-full items-center justify-center rounded-full bg-[var(--primary)] px-4 py-3 text-sm font-medium text-white hover:brightness-110"
              >
                Open Discover
              </Link>
            </div>
          </div>,
          document.body,
        )}
    </header>
  );
}
