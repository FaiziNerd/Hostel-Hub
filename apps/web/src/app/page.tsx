import Link from "next/link";
import { MapPinned, Phone, ShieldCheck, CircleOff, ArrowRight } from "lucide-react";
import { Reveal } from "@/components/reveal";

const facts = [
  { icon: MapPinned, value: "Islamabad", label: "Live beta city", tint: "emerald" },
  { icon: CircleOff, value: "No signup", label: "Browse without an account", tint: "sky" },
  { icon: Phone, value: "Direct contact", label: "Call or WhatsApp owners", tint: "amber" },
  { icon: ShieldCheck, value: "No cut", label: "We do not book beds", tint: "teal" },
] as const;

const studentSteps = [
  {
    title: "Open Discover",
    body: "City defaults to Islamabad. Allow location for nearby results, or browse the city list.",
  },
  {
    title: "Filter",
    body: "Choose male / female / mixed. Use the map or the list. Open a hostel for details.",
  },
  {
    title: "Contact the owner",
    body: "Call or WhatsApp from the listing page.",
  },
  {
    title: "Report a problem",
    body: "Use Report on the hostel page. Admins review fake price, location, and other issues.",
  },
] as const;

const ownerSteps = [
  {
    label: "Register",
    body: "Open For owners and sign in with email.",
  },
  {
    label: "Create a listing",
    body: "Name, address, map pin, price per bed, gender policy, phone/WhatsApp, and a photo.",
  },
  {
    label: "Wait for verify",
    body: "Verified means an admin checked phone, pin, and photos.",
  },
  {
    label: "Take inquiries",
    body: "Students message the number on your listing.",
  },
] as const;

const shell = "mx-auto w-full max-w-6xl px-4 sm:px-6";

export default function HomePage() {
  return (
    <div className="min-h-dvh bg-[#f0f6f2] text-[#0a2618]">
      <section className="relative flex min-h-dvh flex-col overflow-hidden">
        <div className="hh-hero-canvas" aria-hidden />

        <div
          className={`${shell} relative z-10 flex flex-1 flex-col items-center justify-center pb-16 pt-24 text-center sm:pb-20 sm:pt-28`}
        >
          <Reveal variant="hero" className="flex w-full justify-center">
            <p className="inline-flex max-w-full items-center gap-2 rounded-full border border-emerald-300/80 bg-white/90 px-3.5 py-1.5 text-xs font-medium tracking-[-0.01em] text-[#0a2618] shadow-xs backdrop-blur-md">
              <span className="shrink-0 rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-white">
                Live
              </span>
              <span className="truncate">Islamabad student hostels on a map</span>
            </p>
          </Reveal>

          <Reveal variant="hero" index={1} className="flex w-full justify-center">
            <h1 className="mt-6 font-[family-name:var(--font-mono)] text-[clamp(2.75rem,8.5vw,5.25rem)] font-medium leading-[0.96] tracking-[-0.05em] text-[#0a2618]">
              Hostel{" "}
              <span className="bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-500 bg-clip-text text-transparent">
                Hub
              </span>
            </h1>
          </Reveal>

          <Reveal variant="hero" index={2} className="flex w-full justify-center">
            <p className="mx-auto mt-4 max-w-[42ch] text-sm leading-relaxed text-[#2e473b] sm:text-base">
              Student hostels in Islamabad on a map. No signup. Call or WhatsApp the owner directly.
            </p>
          </Reveal>

          <Reveal variant="hero" index={3} className="flex w-full justify-center">
            <Link
              href="/discover"
              className="mt-8 inline-flex min-h-12 items-center justify-center rounded-full bg-[#0a2618] px-8 text-sm font-medium tracking-[-0.02em] text-white shadow-[0_4px_20px_rgba(16,185,129,0.24)] transition-[transform,filter,box-shadow] duration-150 hover:bg-[#123824] hover:shadow-[0_6px_24px_rgba(16,185,129,0.32)] active:scale-[0.98]"
            >
              Open Discover
            </Link>
          </Reveal>

          {/* Authentic Islamabad Hostel Card Preview Anchor */}
          <Reveal variant="hero" index={4} className="mt-10 flex w-full justify-center">
            <div className="mx-auto w-full max-w-lg rounded-2xl border border-emerald-900/15 bg-white/95 p-4 text-left shadow-[0_12px_36px_rgba(16,185,129,0.08)] backdrop-blur-xs sm:p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-800">
                      <ShieldCheck className="size-3" />
                      Verified
                    </span>
                    <span className="rounded-md border border-slate-200/80 bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                      Sector H-12 · Near NUST
                    </span>
                  </div>
                  <h3 className="mt-2 text-base font-semibold tracking-tight text-[#0a2618] sm:text-lg">
                    Margalla Heights Student Residency
                  </h3>
                  <p className="mt-0.5 flex items-center gap-1 text-xs text-[#476355]">
                    <MapPinned className="size-3.5 shrink-0 text-emerald-600" />
                    <span>Islamabad Capital Territory</span>
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="font-[family-name:var(--font-mono)] text-base font-bold text-emerald-800 sm:text-lg">
                    Rs 16,500
                  </p>
                  <p className="text-[11px] text-[#587265]">per bed / mo</p>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                <div className="flex items-center gap-2 text-[#375245]">
                  <span className="inline-flex items-center gap-1">
                    <span className="size-1.5 rounded-full bg-emerald-500" />
                    Generator Backup
                  </span>
                  <span>·</span>
                  <span>3 Meals</span>
                </div>
                <Link
                  href="/discover"
                  className="flex items-center gap-1 font-semibold text-emerald-700 transition-colors hover:text-emerald-900"
                >
                  Explore on map
                  <ArrowRight className="size-3.5" />
                </Link>
              </div>
            </div>
          </Reveal>
        </div>

        {/* Elevated 4 Facts Row */}
        <div className={`${shell} relative z-10 border-t border-emerald-900/10 pb-12 sm:pb-16`}>
          <ul className="grid grid-cols-2 gap-3 pt-8 md:grid-cols-4 md:gap-4">
            {facts.map((fact, i) => {
              const tintClasses = {
                emerald: "bg-emerald-50 text-emerald-700 border-emerald-200",
                sky: "bg-sky-50 text-sky-700 border-sky-200",
                amber: "bg-amber-50 text-amber-800 border-amber-200",
                teal: "bg-teal-50 text-teal-800 border-teal-200",
              }[fact.tint];

              return (
                <Reveal key={fact.label} index={i} className="w-full">
                  <li className="group flex h-full flex-col items-center rounded-2xl border border-emerald-900/10 bg-white/90 p-5 text-center shadow-[0_4px_16px_rgba(16,185,129,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-400 hover:shadow-[0_8px_24px_rgba(16,185,129,0.12)]">
                    <div
                      className={`flex size-10 items-center justify-center rounded-full border ${tintClasses}`}
                    >
                      <fact.icon className="size-4" strokeWidth={2} aria-hidden />
                    </div>
                    <p className="mt-3 font-[family-name:var(--font-mono)] text-lg font-medium tracking-[-0.03em] text-[#0a2618] sm:text-xl">
                      {fact.value}
                    </p>
                    <p className="mt-1 max-w-[18ch] text-xs leading-snug text-[#476355] sm:text-sm">
                      {fact.label}
                    </p>
                  </li>
                </Reveal>
              );
            })}
          </ul>
        </div>
      </section>

      {/* Student Guide Section: Soft Eucalyptus Flow */}
      <section className="hh-section-student relative border-t border-emerald-900/10">
        <div className={`${shell} py-20 sm:py-28`}>
          <Reveal className="flex w-full flex-col items-center text-center">
            <span className="inline-flex items-center rounded-full border border-emerald-300 bg-emerald-100/70 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-emerald-900">
              Student Guide
            </span>
            <h2 className="mt-4 max-w-[16ch] font-[family-name:var(--font-mono)] text-[clamp(1.75rem,4vw,2.5rem)] font-medium tracking-[-0.04em] text-[#0a2618]">
              Looking for a hostel
            </h2>
            <p className="mt-3 max-w-[42ch] text-base text-[#375245]">
              Four steps from map to phone call.
            </p>
          </Reveal>

          <ol className="mx-auto mt-16 w-full max-w-3xl">
            {studentSteps.map((step, i) => (
              <Reveal key={step.title} index={i} className="w-full">
                <li className="grid grid-cols-[3rem_1fr] items-start gap-x-4 gap-y-2 border-t border-emerald-900/10 py-8 sm:grid-cols-[4rem_11rem_1fr] sm:gap-x-8">
                  <span
                    className="flex size-9 items-center justify-center rounded-full border border-emerald-300 bg-emerald-100/80 font-[family-name:var(--font-mono)] text-sm font-semibold text-emerald-900"
                    aria-hidden
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <p className="font-medium leading-snug tracking-[-0.02em] text-[#0a2618]">
                    {step.title}
                  </p>
                  <p className="col-start-2 max-w-[48ch] text-sm leading-relaxed text-[#2e473b] sm:col-start-3 sm:text-base">
                    {step.body}
                  </p>
                </li>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* Rich Forest Feature Card for Property Owners */}
      <section className="relative border-t border-emerald-900/10 bg-gradient-to-b from-[#edf5f0] to-[#e6f0ea] py-16 sm:py-24">
        <div className={shell}>
          <div className="relative overflow-hidden rounded-3xl border border-emerald-500/25 bg-[#0a2319] p-8 text-white shadow-[0_20px_50px_rgba(10,35,25,0.2)] sm:p-14">
            <div
              className="pointer-events-none absolute -right-20 -top-20 size-96 rounded-full bg-emerald-500/15 blur-3xl"
              aria-hidden
            />

            <div className="relative z-10 max-w-xl">
              <span className="inline-flex items-center rounded-full border border-emerald-400/40 bg-emerald-500/20 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-emerald-300">
                For Property Owners
              </span>
              <h2 className="mt-4 font-[family-name:var(--font-mono)] text-[clamp(1.75rem,4vw,2.5rem)] font-medium tracking-[-0.04em] text-white">
                Run a hostel
              </h2>
              <p className="mt-3 max-w-[42ch] text-sm leading-relaxed text-emerald-100/80 sm:text-base">
                List free for now. Students reach the phone or WhatsApp number you publish directly.
              </p>
              <Link
                href="/owner"
                className="mt-8 inline-flex min-h-11 items-center justify-center rounded-full bg-white px-7 text-sm font-semibold tracking-[-0.02em] text-[#0a2319] shadow-md transition-all hover:bg-emerald-50 active:scale-[0.98]"
              >
                Owner Login
              </Link>
            </div>

            <div className="relative z-10 mt-12 grid gap-8 border-t border-white/15 pt-10 sm:grid-cols-2">
              {ownerSteps.map((row, i) => (
                <Reveal key={row.label} index={i} className="w-full">
                  <div className="h-full border-l-2 border-emerald-500/70 pl-5">
                    <p className="font-semibold tracking-[-0.02em] text-emerald-300">{row.label}</p>
                    <p className="mt-1.5 max-w-[34ch] text-sm leading-relaxed text-emerald-50/75">
                      {row.body}
                    </p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Coverage Section: Luminous Finish */}
      <section className="hh-section-coverage relative border-t border-emerald-900/10">
        <div className={`${shell} py-16 sm:py-20`}>
          <Reveal className="w-full max-w-xl">
            <h2 className="font-[family-name:var(--font-mono)] text-[clamp(1.35rem,3vw,1.85rem)] font-medium tracking-[-0.04em] text-[#0a2618]">
              Coverage
            </h2>
            <p className="mt-3 max-w-[48ch] text-sm leading-relaxed text-[#2e473b] sm:text-base">
              Islamabad is open in beta. Lahore, Karachi, and other cities open when enough listings
              are ready.{" "}
              <Link
                href="/privacy"
                className="font-medium text-emerald-800 underline underline-offset-2 hover:text-[#0a2618]"
              >
                Privacy
              </Link>{" "}
              covers GPS and sessions.
            </p>
            <Link
              href="/cities"
              className="mt-8 inline-block text-sm font-semibold tracking-[-0.02em] text-emerald-800 underline underline-offset-4 hover:text-[#0a2618]"
            >
              Browse cities
            </Link>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
