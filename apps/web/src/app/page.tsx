import Link from "next/link";
import { Reveal } from "@/components/reveal";

export default function HomePage() {
  return (
    <>
      {/* Layout family: full-bleed photo hero */}
      <section className="relative flex min-h-[calc(100dvh-4rem)] w-full flex-col justify-end overflow-hidden px-4 pb-14 pt-10 sm:min-h-[min(78vh,52rem)] sm:px-8 sm:pb-20">
        <div
          className="absolute inset-0 -z-10 bg-cover bg-center grayscale-[30%]"
          style={{
            backgroundImage:
              "linear-gradient(180deg, rgba(247,246,243,0.12), rgba(47,52,55,0.74)), url(https://picsum.photos/seed/hostel-hub-islamabad/1800/1200)",
          }}
          aria-hidden
        />
        <div className="mx-auto w-full max-w-5xl">
          <h1 className="max-w-3xl font-[family-name:var(--font-display)] text-[clamp(2.75rem,9vw,4.75rem)] leading-[1.05] tracking-[-0.03em] text-white">
            Hostel Hub
          </h1>
          <p className="mt-4 max-w-md text-base leading-relaxed text-white/90 sm:text-lg">
            Map of student hostels in Islamabad. No signup. Filter, open a listing, then call or
            WhatsApp the owner.
          </p>
          <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <Link
              href="/discover"
              className="hh-btn hh-btn-primary bg-white !text-[var(--color-ink)] hover:!bg-[var(--color-canvas)]"
            >
              Open Discover
            </Link>
            <Link
              href="/owner"
              className="hh-btn border border-white/40 text-white hover:bg-white/10"
            >
              Owner login
            </Link>
          </div>
        </div>
      </section>

      {/* Layout family: numbered how-to (students only) */}
      <section className="mx-auto w-full max-w-5xl px-4 py-20 sm:px-8 sm:py-28">
        <Reveal>
          <h2 className="font-[family-name:var(--font-display)] text-3xl tracking-[-0.02em] text-[var(--color-ink)] sm:text-4xl">
            If you are looking for a hostel
          </h2>
          <p className="mt-3 max-w-xl text-base text-[var(--color-muted)] sm:text-lg">
            Four steps from map to phone call. We do not book beds or take a cut.
          </p>
        </Reveal>
        <ol className="mt-12 max-w-2xl space-y-0 border-t border-[var(--color-border)]">
          {[
            {
              title: "Go to Discover",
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
              title: "Something wrong?",
              body: "Use Report on the hostel page. Admins review fake price, location, and other issues.",
            },
          ].map((step, i) => (
            <Reveal key={step.title} index={i}>
              <li className="grid grid-cols-[3rem_1fr] gap-4 border-b border-[var(--color-border)] py-6 sm:gap-6">
                <span
                  className="font-[family-name:var(--font-display)] text-2xl leading-none tracking-[-0.02em] text-[var(--color-muted)]"
                  aria-hidden
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div>
                  <p className="font-semibold text-[var(--color-ink)]">{step.title}</p>
                  <p className="mt-1 text-base leading-relaxed text-[var(--color-muted)]">
                    {step.body}
                  </p>
                </div>
              </li>
            </Reveal>
          ))}
        </ol>
        <Reveal index={4}>
          <Link
            href="/discover"
            className="mt-10 inline-block text-sm font-semibold text-[var(--color-ink)] underline underline-offset-4 hover:text-[var(--color-muted)]"
          >
            Continue to Discover
          </Link>
        </Reveal>
      </section>

      {/* Layout family: asymmetric two-column owner brief (not another numbered list) */}
      <section className="border-y border-[var(--color-border)] bg-white px-4 py-20 sm:px-8 sm:py-28">
        <div className="mx-auto grid w-full max-w-5xl gap-12 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:gap-16 lg:items-start">
          <Reveal>
            <h2 className="font-[family-name:var(--font-display)] text-3xl tracking-[-0.02em] text-[var(--color-ink)] sm:text-4xl">
              If you run a hostel
            </h2>
            <p className="mt-4 max-w-sm text-base leading-relaxed text-[var(--color-muted)] sm:text-lg">
              List free for now. Students reach you on the phone or WhatsApp number you publish.
            </p>
            <Link href="/owner" className="hh-btn hh-btn-primary mt-8">
              Go to owner dashboard
            </Link>
          </Reveal>

          <div className="space-y-0">
            {[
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
            ].map((row, i) => (
              <Reveal key={row.label} index={i}>
                <div className="hh-row !flex !items-baseline !justify-between gap-6 !px-0">
                  <div>
                    <p className="font-semibold text-[var(--color-ink)]">{row.label}</p>
                    <p className="mt-1 max-w-md text-sm leading-relaxed text-[var(--color-muted)] sm:text-base">
                      {row.body}
                    </p>
                  </div>
                  <span className="hh-tag shrink-0">Step {i + 1}</span>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Layout family: compact coverage strip */}
      <section className="mx-auto w-full max-w-5xl px-4 py-16 sm:px-8 sm:py-20">
        <Reveal>
          <div className="flex flex-col gap-4 border-l-2 border-[var(--color-ink)] pl-5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-10">
            <div>
              <p className="hh-tag">Islamabad beta</p>
              <h2 className="mt-3 font-[family-name:var(--font-display)] text-2xl tracking-[-0.02em] text-[var(--color-ink)] sm:text-3xl">
                Coverage right now
              </h2>
            </div>
            <p className="max-w-md text-base leading-relaxed text-[var(--color-muted)]">
              Lahore, Karachi, and other cities are planned and not searchable yet. See{" "}
              <Link
                href="/privacy"
                className="font-semibold text-[var(--color-ink)] underline underline-offset-2"
              >
                Privacy
              </Link>{" "}
              for GPS and session rules.
            </p>
          </div>
        </Reveal>
      </section>
    </>
  );
}
