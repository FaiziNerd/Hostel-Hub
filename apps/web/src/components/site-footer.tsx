import Link from "next/link";
import { siteCities, siteContact } from "@/lib/site";

const links = [
  { href: "/discover", label: "Discover" },
  { href: "/discover?mode=nearby", label: "Near campus" },
  { href: "/cities", label: "Cities" },
  { href: "/owner", label: "List your hostel" },
  { href: "/report", label: "Report a listing" },
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
] as const;

const linkClass = "transition-colors duration-150 hover:text-[#edc75e] focus-visible:text-[#edc75e]";

/** Compact footer: brand line, one wrapped row of links, cities + copyright. */
export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-[#123f2c] px-5 py-8 text-sm text-white/75 sm:px-8 sm:py-10">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
          <p className="max-w-xs">
            <span className="hh-display text-base text-white">Hostel Hub</span>
            <span className="mx-2 text-white/30">·</span>
            Student hostels, direct from owners.
          </p>
          <nav aria-label="Footer" className="flex flex-wrap gap-x-5 gap-y-2 font-medium text-white md:justify-end">
            {links.map((link) => (
              <Link key={link.label} href={link.href} className={linkClass}>
                {link.label}
              </Link>
            ))}
            {siteContact.email && (
              <a href={`mailto:${siteContact.email}`} className={linkClass}>
                Contact
              </a>
            )}
            {!siteContact.email && siteContact.whatsapp && (
              <a href={siteContact.whatsappHref} target="_blank" rel="noopener noreferrer" className={linkClass}>
                WhatsApp us
              </a>
            )}
          </nav>
        </div>

        <div className="mt-6 flex flex-col gap-2 border-t border-white/10 pt-5 text-xs text-white/55 sm:flex-row sm:items-center sm:justify-between">
          <nav aria-label="Cities" className="flex flex-wrap gap-x-4 gap-y-1">
            {siteCities.map((city) => (
              <Link key={city.slug} href={`/cities/${city.slug}`} className={linkClass}>
                {city.name}
              </Link>
            ))}
          </nav>
          <p>© {year} Hostel Hub · Made in Islamabad</p>
        </div>
      </div>
    </footer>
  );
}
