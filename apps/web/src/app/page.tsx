import Link from "next/link";
import {
  ArrowUpRight,
  BadgeCheck,
  Building2,
  GraduationCap,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  Search,
  ShieldCheck,
} from "lucide-react";
import { Reveal } from "@/components/reveal";

const shell = "mx-auto w-full max-w-7xl px-5 sm:px-8";

const steps = [
  ["Choose your area", "Search around your campus or let us use your current location."],
  ["Compare what matters", "Check monthly rent, gender policy, meals, backup power, and distance."],
  ["Talk to the owner", "Call or WhatsApp directly. No account, booking fee, or middleman."],
] as const;

export default function HomePage() {
  return (
    <div className="min-h-dvh bg-[#f4f7f2] text-[#10281d]">
      <section className="relative overflow-hidden bg-[#dce9df] md:min-h-[min(900px,100svh)]">
        <div className="hh-home-topography" aria-hidden />
        <div className={`${shell} relative z-10 grid items-center gap-12 pb-16 pt-28 md:min-h-[min(900px,100svh)] md:grid-cols-[0.9fr_1.1fr] md:gap-8 md:pb-10 md:pt-24 lg:gap-16`}>
          <div className="max-w-xl">
            <Reveal variant="hero">
              <p className="inline-flex items-center gap-2 rounded-full border border-[#174c34]/15 bg-white/70 px-3 py-1.5 text-xs font-semibold text-[#174c34] backdrop-blur">
                <span className="size-2 rounded-full bg-[#ed6a3a]" />
                Four cities are live in beta
              </p>
            </Reveal>
            <Reveal variant="hero" index={1}>
              <h1 className="mt-6 font-[family-name:var(--font-sign)] text-[clamp(2.65rem,6.3vw,6.8rem)] font-semibold leading-[0.94] tracking-[-0.06em] sm:leading-[0.9] md:leading-[0.87]">
                Find your place
                <br />
                near campus.
              </h1>
            </Reveal>
            <Reveal variant="hero" index={2}>
              <p className="mt-7 max-w-[46ch] text-base leading-7 text-[#385649] sm:text-lg">
                Verified student hostels, shown where they actually are. Compare the essentials and
                contact owners directly—no signup required.
              </p>
            </Reveal>
            <Reveal variant="hero" index={3}>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/discover"
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#123f2c] px-6 text-sm font-semibold text-white shadow-[0_10px_24px_rgba(18,63,44,.18)] transition hover:bg-[#0b3020]"
                >
                  <Search className="size-4" />
                  Find hostels
                </Link>
                <Link
                  href="/cities"
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-[#174c34]/20 bg-white/60 px-6 text-sm font-semibold text-[#123f2c] transition hover:bg-white"
                >
                  Browse by city
                  <ArrowUpRight className="size-4" />
                </Link>
              </div>
            </Reveal>
            <Reveal variant="hero" index={4}>
              <div className="mt-9 flex flex-wrap gap-x-6 gap-y-2 text-xs font-medium text-[#385649]">
                <span className="inline-flex items-center gap-1.5"><ShieldCheck className="size-4 text-[#17714a]" /> Admin-checked listings</span>
                <span className="inline-flex items-center gap-1.5"><Phone className="size-4 text-[#17714a]" /> Direct owner contact</span>
              </div>
            </Reveal>
          </div>

          <Reveal variant="hero" index={2} className="w-full">
            <div className="relative mx-auto aspect-[5/4] w-full max-w-[670px] overflow-hidden rounded-[2rem] border border-white/70 bg-[#cbdccc] shadow-[0_30px_80px_rgba(18,63,44,.18)]">
              <div className="hh-map-demo absolute inset-0" aria-hidden>
                <span className="hh-map-road hh-map-road-a" />
                <span className="hh-map-road hh-map-road-b" />
                <span className="hh-map-road hh-map-road-c" />
                <span className="absolute left-[10%] top-[17%] text-[10px] font-bold tracking-[0.12em] text-[#567264]">ISLAMABAD</span>
                <span className="absolute right-[10%] top-[19%] text-[10px] font-bold tracking-[0.12em] text-[#567264]">LAHORE</span>
                <span className="absolute bottom-[15%] left-[42%] text-[10px] font-bold tracking-[0.12em] text-[#567264]">KARACHI</span>
              </div>
              <div className="absolute right-5 top-5 hidden rounded-2xl border border-white/70 bg-[#123f2c] px-4 py-3 text-white shadow-lg sm:block">
                <p className="font-[family-name:var(--font-mono)] text-lg font-bold leading-none">12</p>
                <p className="mt-1 text-[10px] text-white/65">hostels nearby</p>
              </div>
              <div className="absolute left-4 top-4 flex max-w-[calc(100%-2rem)] items-center gap-2 truncate rounded-full bg-white/95 px-3 py-2.5 text-xs font-semibold shadow-lg sm:left-5 sm:top-5 sm:px-4 sm:py-3 sm:text-sm">
                <Navigation className="size-4 text-[#17714a]" />
                Across Pakistan
              </div>
              <div className="hh-map-pin absolute right-[24%] top-[27%]">
                <MapPin className="size-5" fill="currentColor" />
              </div>
              <div className="hh-map-pin absolute left-[24%] top-[40%]">
                <MapPin className="size-5" fill="currentColor" />
              </div>
              <div className="hh-map-pin absolute bottom-[21%] right-[18%]">
                <MapPin className="size-5" fill="currentColor" />
              </div>
              <div className="absolute left-[47%] top-[42%] hidden rounded-full border border-white/80 bg-white/90 px-3 py-1.5 text-[10px] font-bold text-[#385649] shadow-md sm:block">
                RAWALPINDI
              </div>
              <div className="absolute bottom-[34%] right-[8%] hidden rounded-full border border-white/80 bg-white/90 px-3 py-1.5 text-[10px] font-bold text-[#385649] shadow-md sm:block">
                KARACHI
              </div>

              <Link
                href="/discover"
                aria-label="View Margalla Student House in Discover"
                className="group absolute inset-x-4 bottom-4 rounded-[1.35rem] border border-black/5 bg-white p-4 shadow-[0_20px_50px_rgba(16,40,29,.22)] transition duration-200 hover:-translate-y-1 hover:shadow-[0_24px_60px_rgba(16,40,29,.28)] sm:inset-x-auto sm:bottom-6 sm:left-6 sm:w-[390px] sm:p-5"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                  <div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#dff3e7] px-2.5 py-1 text-[11px] font-bold text-[#17613f]">
                      <BadgeCheck className="size-3.5" /> Verified
                    </span>
                    <h2 className="mt-3 text-base font-bold tracking-[-0.025em] sm:text-lg">Margalla Student House</h2>
                    <p className="mt-1 text-xs text-[#587065]">H-12 · 6 minutes from NUST</p>
                  </div>
                  <div className="text-left sm:text-right">
                    <p className="font-[family-name:var(--font-mono)] text-base font-bold text-[#123f2c]">Rs 16,500</p>
                    <p className="text-[10px] text-[#6a7f75]">per bed / month</p>
                  </div>
                </div>
                <div className="mt-4 flex flex-col gap-2 border-t border-[#e5ebe7] pt-3 text-xs sm:flex-row sm:items-center sm:justify-between">
                  <span className="text-[#587065]">Meals · Wi-Fi · Generator</span>
                  <span className="inline-flex items-center gap-1 font-bold text-[#17714a]">View details <ArrowUpRight className="size-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" /></span>
                </div>
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="border-y border-[#173f2d]/10 bg-[#123f2c] text-white">
        <div className={`${shell} grid divide-y divide-white/15 sm:grid-cols-3 sm:divide-x sm:divide-y-0`}>
          {[
            ["No signup", "Start browsing immediately"],
            ["No commission", "Deal directly with owners"],
            ["Clear locations", "See the real distance to campus"],
          ].map(([title, body]) => (
            <div key={title} className="py-7 sm:px-8 sm:first:pl-0">
              <p className="font-[family-name:var(--font-mono)] text-lg font-semibold">{title}</p>
              <p className="mt-1 text-sm text-white/65">{body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className={`${shell} py-24 sm:py-32`}>
        <Reveal>
          <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr]">
            <div>
              <p className="text-sm font-semibold text-[#17714a]">From search to conversation</p>
              <h2 className="mt-3 max-w-[12ch] font-[family-name:var(--font-sign)] text-[clamp(2.5rem,5vw,4.8rem)] font-semibold leading-[0.95] tracking-[-0.055em]">
                Less hunting. More certainty.
              </h2>
            </div>
            <ol className="border-t border-[#173f2d]/15">
              {steps.map(([title, body], index) => (
                <li key={title} className="grid grid-cols-[2.5rem_1fr] gap-4 border-b border-[#173f2d]/15 py-7 sm:grid-cols-[3rem_0.65fr_1fr] sm:items-start">
                  <span className="font-[family-name:var(--font-mono)] text-sm text-[#6a7f75]">0{index + 1}</span>
                  <h3 className="font-semibold tracking-[-0.02em]">{title}</h3>
                  <p className="col-start-2 text-sm leading-6 text-[#587065] sm:col-start-3">{body}</p>
                </li>
              ))}
            </ol>
          </div>
        </Reveal>
      </section>

      <section className="border-y border-[#173f2d]/10 bg-white/55">
        <div className={`${shell} py-20 sm:py-24`}>
          <Reveal>
            <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-sm font-semibold text-[#17714a]">Start with your campus</p>
                <h2 className="mt-3 font-[family-name:var(--font-sign)] text-[clamp(2.25rem,4vw,3.8rem)] font-semibold leading-none tracking-[-0.05em]">
                  Popular student areas
                </h2>
              </div>
              <p className="max-w-[40ch] text-sm leading-6 text-[#587065]">
                Jump into the map around major university neighborhoods in all four beta cities.
              </p>
            </div>
            <div className="mt-10 grid border-y border-[#173f2d]/15 sm:grid-cols-2 lg:grid-cols-4">
              {[
                ["NUST", "Islamabad", "/discover?city=islamabad&mode=city"],
                ["RMU", "Rawalpindi", "/discover?city=rawalpindi&mode=city"],
                ["LUMS", "Lahore", "/discover?city=lahore&mode=city"],
                ["NED", "Karachi", "/discover?city=karachi&mode=city"],
              ].map(([campus, area, href], index) => (
                <Link
                  key={campus}
                  href={href}
                  className="group flex items-center justify-between border-b border-[#173f2d]/15 py-5 transition-colors hover:bg-[#e4efe7] sm:px-5 sm:[&:nth-child(odd)]:border-r lg:border-b-0 lg:border-r lg:first:pl-0 lg:last:border-r-0 lg:last:pr-0"
                >
                  <span className="flex items-center gap-3">
                    <span className="grid size-9 place-items-center rounded-full bg-[#e4efe7] text-[#17714a] transition-colors group-hover:bg-white">
                      <GraduationCap className="size-4" />
                    </span>
                    <span>
                      <span className="block font-semibold tracking-[-0.02em]">{campus}</span>
                      <span className="block text-xs text-[#6a7f75]">{area}</span>
                    </span>
                  </span>
                  <span className="font-[family-name:var(--font-mono)] text-xs text-[#6a7f75]">
                    0{index + 1}
                  </span>
                </Link>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <section className="bg-[#edc75e]">
        <div className={`${shell} grid gap-10 py-20 sm:py-24 lg:grid-cols-[1.1fr_0.9fr] lg:items-end`}>
          <Reveal>
            <Building2 className="size-9 text-[#123f2c]" strokeWidth={1.6} />
            <h2 className="mt-6 max-w-[13ch] font-[family-name:var(--font-sign)] text-[clamp(2.5rem,5vw,4.8rem)] font-semibold leading-[0.95] tracking-[-0.055em]">
              Have beds to fill?
            </h2>
            <p className="mt-5 max-w-[48ch] leading-7 text-[#3e472c]">
              Put your hostel where students are already looking. Publish the rent, pin the exact
              location, and receive calls or WhatsApp messages directly.
            </p>
          </Reveal>
          <Reveal index={1} className="lg:justify-self-end">
            <Link
              href="/owner"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#123f2c] px-6 text-sm font-semibold text-white transition hover:bg-[#0b3020]"
            >
              List your hostel
              <ArrowUpRight className="size-4" />
            </Link>
              <p className="mt-4 flex items-center gap-2 text-xs font-medium text-[#4f5738]">
              <MessageCircle className="size-4" /> Free during the city beta
            </p>
          </Reveal>
        </div>
      </section>

      <section className={`${shell} py-20 sm:py-24`}>
        <Reveal>
          <div className="flex flex-col gap-8 border-b border-[#173f2d]/15 pb-14 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm font-semibold text-[#17714a]">Growing city by city</p>
              <h2 className="mt-3 font-[family-name:var(--font-sign)] text-4xl font-semibold tracking-[-0.045em] sm:text-5xl">Islamabad, Rawalpindi, Lahore &amp; Karachi.</h2>
            </div>
            <Link href="/cities" className="inline-flex items-center gap-2 text-sm font-bold text-[#123f2c]">
              See city coverage <ArrowUpRight className="size-4" />
            </Link>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
