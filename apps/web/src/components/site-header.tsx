"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";

const nav = [
  { href: "/", label: "Home" },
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

/** Where Back goes when there is no in-site history (page opened from a link). */
function parentPath(pathname: string) {
  if (pathname.startsWith("/hostels/")) return "/discover";
  if (pathname.startsWith("/cities/")) return "/cities";
  return "/";
}

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();

  // Count client-side navigations: after the first page, browser history holds
  // a screen from this site, so Back can safely use router.back().
  const firstPath = useRef(pathname);
  const navigatedInSite = useRef(false);
  useEffect(() => {
    if (pathname !== firstPath.current) navigatedInSite.current = true;
  }, [pathname]);

  function goBack() {
    if (navigatedInSite.current) router.back();
    else router.push(parentPath(pathname));
  }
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
  // One bar design everywhere. Only the background changes: transparent while
  // sitting on top of the home hero, solid canvas once you scroll or open the menu.
  const transparent = isHome && !scrolled && !menuOpen;
  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  // Outlined pill shared by Owner login and the mobile Menu button; it fills
  // dark green on hover, like Browse by city on the home page.
  const pill =
    "inline-flex min-h-10 items-center justify-center rounded-full border border-[#123f2c]/25 px-4 text-sm font-semibold tracking-[-0.02em] text-[#123f2c] transition-colors duration-200 hover:border-[#123f2c] hover:bg-[#123f2c] hover:text-white focus-visible:border-[#123f2c] focus-visible:bg-[#123f2c] focus-visible:text-white";

  return (
    <header
      // Named so page transitions leave the header still (see globals.css).
      style={{ viewTransitionName: "site-header" }}
      className={`${isHome ? "fixed inset-x-0" : "sticky"} top-0 z-50 border-b transition-[background-color,border-color] duration-300 ${
        transparent
          ? "border-transparent bg-transparent"
          : "border-[#173f2d]/10 bg-[color-mix(in_srgb,var(--color-canvas)_88%,transparent)] backdrop-blur-md"
      }`}
    >
      <div className="mx-auto grid h-[4.25rem] w-full max-w-7xl grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-5 sm:px-8 md:grid-cols-[1fr_auto_1fr]">
        <div className="flex min-w-0 items-center gap-1.5 justify-self-start">
          {/* Mobile only: phones have no visible nav links, so give them a way back. */}
          {!isHome && !menuOpen && (
            <button
              type="button"
              onClick={goBack}
              aria-label="Go back"
              className="-ml-2 inline-flex size-10 shrink-0 items-center justify-center rounded-full text-[#123f2c] transition-colors hover:bg-[#123f2c] hover:text-white focus-visible:bg-[#123f2c] focus-visible:text-white md:hidden"
            >
              <ArrowLeft className="size-5" />
            </button>
          )}
          <Link
            href="/"
            className="whitespace-nowrap font-[family-name:var(--font-sign)] text-xl font-semibold tracking-[-0.035em] text-[#10281d] transition-opacity hover:opacity-70"
            aria-label="Hostel Hub home"
          >
            Hostel Hub
          </Link>
        </div>

        <nav aria-label="Primary" className="hidden items-center gap-1 text-sm font-medium tracking-[-0.02em] md:col-start-2 md:flex">
          {nav.map((l) => {
            const active = isActive(l.href);
            return (
              <Link
                key={l.href}
                href={l.href}
                aria-current={active ? "page" : undefined}
                className={`relative isolate rounded-full px-4 py-2 transition-colors duration-150 ${
                  active ? "text-white" : "text-[#587065] hover:bg-[#123f2c]/[0.07] hover:text-[#10281d]"
                }`}
              >
                {/* The pill marks the current page. It is its own element so it
                    can slide between links during page transitions. */}
                {active && (
                  <span
                    aria-hidden
                    style={{ viewTransitionName: "nav-pill" }}
                    className="absolute inset-0 -z-10 rounded-full bg-[#123f2c]"
                  />
                )}
                {l.label}
              </Link>
            );
          })}
        </nav>

        <div className="col-start-2 flex items-center justify-self-end md:col-start-3">
          <Link href="/owner" className={`${pill} hidden md:inline-flex`}>
            Owner login
          </Link>
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            className={`${pill} md:hidden`}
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
