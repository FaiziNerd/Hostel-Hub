import Link from "next/link";
import { siteCities, siteContact } from "@/lib/site";

const columns = [
  {
    title: "Students",
    links: [
      { href: "/discover", label: "Discover" },
      { href: "/discover?mode=nearby", label: "Search near campus" },
      { href: "/cities", label: "Cities" },
      { href: "/report", label: "Report a listing" },
    ],
  },
  {
    title: "Hostel owners",
    links: [
      { href: "/owner", label: "List your hostel" },
      { href: "/owner", label: "Owner login" },
    ],
  },
  {
    title: "Hostel Hub",
    links: [
      { href: "/privacy", label: "Privacy" },
      { href: "/terms", label: "Terms of use" },
    ],
  },
] as const;

const linkClass =
  "inline-flex min-h-10 items-center text-white transition-colors duration-150 hover:text-[#edc75e] focus-visible:text-[#edc75e]";

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-[#123f2c] px-5 pb-8 pt-14 text-sm text-white/75 sm:px-8">
      <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-[1.3fr_repeat(3,minmax(0,1fr))]">
        <div className="max-w-sm">
          <p className="hh-display text-2xl text-white">Hostel Hub</p>
          <p className="mt-3 leading-6">
            Student hostels across Islamabad, Rawalpindi, Lahore, and Karachi. Browse free and
            contact owners directly.
          </p>
          {siteContact.hasAny && (
            <div className="mt-5 space-y-1">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-white/55">Contact</p>
              {siteContact.email && (
                <a className={linkClass} href={`mailto:${siteContact.email}`}>
                  {siteContact.email}
                </a>
              )}
              {siteContact.whatsapp && (
                <a className={`${linkClass} block`} href={siteContact.whatsappHref} target="_blank" rel="noopener noreferrer">
                  WhatsApp {siteContact.whatsapp}
                </a>
              )}
            </div>
          )}
        </div>

        {columns.map((column) => (
          <nav key={column.title} aria-label={column.title}>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-white/55">{column.title}</p>
            <ul className="mt-3 space-y-0.5 font-medium tracking-[-0.01em]">
              {column.links.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className={linkClass}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      <div className="mx-auto mt-12 flex max-w-7xl flex-col gap-4 border-t border-white/15 pt-6 sm:flex-row sm:items-center sm:justify-between">
        <nav aria-label="Cities" className="flex flex-wrap gap-x-5 gap-y-1">
          {siteCities.map((city) => (
            <Link key={city.slug} href={`/cities/${city.slug}`} className={`${linkClass} min-h-9 text-white/80`}>
              Hostels in {city.name}
            </Link>
          ))}
        </nav>
        <p className="text-white/60">© {year} Hostel Hub · Made in Islamabad</p>
      </div>
    </footer>
  );
}
