import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-5">
      <Link href="/" className="font-[family-name:var(--font-display)] text-2xl tracking-tight text-[var(--color-forest)]">
        Hostel Hub
      </Link>
      <nav className="flex items-center gap-4 text-sm font-semibold">
        <Link href="/discover" className="hover:text-[var(--color-clay)]">
          Discover
        </Link>
        <Link href="/owner" className="hover:text-[var(--color-clay)]">
          For owners
        </Link>
        <Link
          href="/discover"
          className="rounded-full bg-[var(--color-clay)] px-4 py-2 text-white shadow-sm transition hover:brightness-110"
        >
          Find a hostel
        </Link>
      </nav>
    </header>
  );
}
