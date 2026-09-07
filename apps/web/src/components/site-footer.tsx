import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mx-auto mt-16 w-full max-w-6xl border-t border-black/10 px-4 py-8 text-sm text-black/70">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p>Hostel Hub — student hostels across Pakistan, starting in Islamabad.</p>
        <div className="flex gap-4">
          <Link href="/privacy" className="underline-offset-2 hover:underline">
            Privacy
          </Link>
          <Link href="/discover" className="underline-offset-2 hover:underline">
            Discover
          </Link>
        </div>
      </div>
    </footer>
  );
}
