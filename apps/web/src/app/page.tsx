import Link from "next/link";

export default function HomePage() {
  return (
    <section className="relative mx-auto flex min-h-[78vh] w-full max-w-6xl flex-col justify-end overflow-hidden px-4 pb-16 pt-10">
      <div
        className="absolute inset-0 -z-10 bg-cover bg-center"
        style={{
          backgroundImage:
            "linear-gradient(180deg, rgba(28,25,23,0.15), rgba(28,25,23,0.55)), url(https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1800&q=80)",
        }}
      />
      <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-white/80">
        Pakistan · Islamabad first
      </p>
      <h1 className="max-w-3xl font-[family-name:var(--font-display)] text-5xl leading-[1.05] text-white sm:text-7xl">
        Hostel Hub
      </h1>
      <p className="mt-4 max-w-xl text-lg text-white/90">
        Find affordable student hostels near your campus — map, filters, and direct WhatsApp to owners.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link
          href="/discover"
          className="rounded-full bg-[var(--color-clay)] px-6 py-3 text-sm font-bold text-white"
        >
          Discover hostels
        </Link>
        <Link
          href="/owner"
          className="rounded-full bg-white/15 px-6 py-3 text-sm font-bold text-white ring-1 ring-white/40 backdrop-blur"
        >
          List your hostel
        </Link>
      </div>
    </section>
  );
}
