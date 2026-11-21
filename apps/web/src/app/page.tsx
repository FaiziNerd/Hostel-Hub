import Link from "next/link";
import {
  ArrowUpRight,
  Building2,
  GraduationCap,
  Search,
} from "lucide-react";
import { Reveal } from "@/components/reveal";
import { HeroGallery } from "@/components/hero-gallery";

const shell = "mx-auto w-full max-w-7xl px-5 sm:px-8";

const perks = [
  ["No signup", "Start browsing immediately"],
  ["No commission", "Deal directly with owners"],
  ["Clear locations", "See the real distance to campus"],
] as const;

const searchCities = [
  ["islamabad", "Islamabad"],
  ["rawalpindi", "Rawalpindi"],
  ["islamabad,rawalpindi", "Islamabad & Rawalpindi"],
  ["lahore", "Lahore"],
  ["karachi", "Karachi"],
] as const;

const steps = [
  ["Choose your area", "Search around your campus or let us use your current location."],
  ["Compare what matters", "Check monthly rent, gender policy, meals, backup power, and distance."],
  ["Talk to the owner", "Call or WhatsApp directly. No account, booking fee, or middleman."],
] as const;

export default function HomePage() {
  return (
    <div className="min-h-dvh bg-[#f4f7f2] text-[#10281d]">
      <section className="relative overflow-hidden bg-[var(--color-canvas)] md:min-h-[min(900px,100svh)]">
        <div className="hh-home-topography" aria-hidden />
        <div className={`${shell} relative z-10 grid items-center gap-12 pb-16 pt-28 md:min-h-[min(900px,100svh)] md:grid-cols-2 md:gap-8 md:pb-10 md:pt-24 lg:gap-16`}>
          <div className="max-w-xl">
            <Reveal variant="hero">
              <h1 className="font-[family-name:var(--font-sign)] text-[clamp(2.65rem,6.3vw,6.8rem)] font-semibold leading-[0.94] tracking-[-0.06em] sm:leading-[0.9] md:leading-[0.87]">
                Find your place
                <br />
                near campus.
              </h1>
            </Reveal>
            <Reveal variant="hero" index={1}>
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
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-[#174c34]/20 bg-white/60 px-6 text-sm font-semibold text-[#123f2c] transition-colors duration-200 hover:border-[#123f2c] hover:bg-[#123f2c] hover:text-white focus-visible:border-[#123f2c] focus-visible:bg-[#123f2c] focus-visible:text-white"
                >
                  Browse by city
                  <ArrowUpRight className="size-4" />
                </Link>
              </div>
            </Reveal>
          </div>

          <Reveal variant="hero" index={2} className="w-full">
            <HeroGallery />
          </Reveal>
        </div>
      </section>

      <section
        className="hh-marquee border-y border-[#173f2d]/10 bg-[#123f2c] text-white"
        aria-label="Why Hostel Hub"
      >
        <div className="hh-marquee-track">
          {/* Two identical groups: the track slides left by exactly one group, then loops. */}
          {[false, true].map((duplicate) => (
            <ul key={String(duplicate)} className="hh-marquee-group" aria-hidden={duplicate || undefined}>
              {perks.map(([title, body]) => (
                <li key={title} className="flex items-baseline gap-3 py-7 pr-14 sm:pr-20">
                  <span className="whitespace-nowrap font-[family-name:var(--font-mono)] text-lg font-semibold">{title}</span>
                  <span className="whitespace-nowrap text-sm text-white/65">{body}</span>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </section>

      <section className={`${shell} py-24 sm:py-32`}>
        <Reveal>
          <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr]">
            <div>
              <h2 className="max-w-[12ch] font-[family-name:var(--font-sign)] text-[clamp(2.5rem,5vw,4.8rem)] font-semibold leading-[0.95] tracking-[-0.055em]">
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
              {/* Plain GET form: works without JS and lands on Discover with ?q=&city= */}
              <form
                action="/discover"
                method="get"
                role="search"
                className="flex w-full flex-col gap-2 rounded-[1.6rem] border border-[#173f2d]/15 bg-white p-2 shadow-[0_10px_30px_rgba(16,40,29,.08)] sm:max-w-xl sm:flex-row sm:items-center sm:rounded-full"
              >
                <input type="hidden" name="mode" value="city" />
                <label htmlFor="home-search" className="sr-only">Search hostels</label>
                <div className="flex min-w-0 flex-1 items-center gap-2 px-3">
                  <Search className="size-4 shrink-0 text-[#6a7f75]" aria-hidden />
                  <input
                    id="home-search"
                    name="q"
                    type="search"
                    maxLength={100}
                    placeholder="Hostel name or area"
                    className="min-h-11 w-full min-w-0 bg-transparent text-sm text-[#10281d] outline-none placeholder:text-[#6a7f75]"
                  />
                </div>
                <label htmlFor="home-search-city" className="sr-only">City</label>
                <select
                  id="home-search-city"
                  name="city"
                  defaultValue="islamabad"
                  className="min-h-11 rounded-full border border-[#173f2d]/15 bg-[#f4f7f2] px-4 text-sm font-medium text-[#123f2c] sm:border-0"
                >
                  {searchCities.map(([slug, name]) => (
                    <option key={slug} value={slug}>{name}</option>
                  ))}
                </select>
                <button
                  type="submit"
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#123f2c] px-5 text-sm font-semibold text-white transition hover:bg-[#0b3020]"
                >
                  Search
                </button>
              </form>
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
        <div className={`${shell} flex flex-col items-center gap-10 py-20 text-center sm:py-24`}>
          <Reveal className="flex flex-col items-center">
            <Building2 className="size-9 text-[#123f2c]" strokeWidth={1.6} />
            <h2 className="mt-6 max-w-[13ch] font-[family-name:var(--font-sign)] text-[clamp(2.5rem,5vw,4.8rem)] font-semibold leading-[0.95] tracking-[-0.055em]">
              Have beds to fill?
            </h2>
            <p className="mt-5 max-w-[48ch] leading-7 text-[#3e472c]">
              Put your hostel where students are already looking. Publish the rent, pin the exact
              location, and receive calls or WhatsApp messages directly.
            </p>
          </Reveal>
          <Reveal index={1}>
            <Link
              href="/owner"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-[#123f2c] bg-[#123f2c] px-6 text-sm font-semibold text-white transition-colors duration-200 hover:bg-transparent hover:text-[#123f2c] focus-visible:bg-transparent focus-visible:text-[#123f2c]"
            >
              List your hostel
              <ArrowUpRight className="size-4" />
            </Link>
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
