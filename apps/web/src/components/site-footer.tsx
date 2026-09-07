import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mx-auto mt-8 w-full max-w-5xl border-t border-[var(--color-border)] px-4 py-8 text-sm text-[var(--color-muted)]">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p>Hostel Hub - Islamabad student hostels on a map.</p>
        <div className="flex flex-wrap gap-5 font-semibold text-[var(--color-ink)]">
          <Link href="/privacy" className="hover:text-[var(--color-muted)]">
            Privacy
          </Link>
          <Link href="/discover" className="hover:text-[var(--color-muted)]">
            Discover
          </Link>
          <Link href="/owner" className="hover:text-[var(--color-muted)]">
            Owners
          </Link>
        </div>
      </div>
    </footer>
  );
}
