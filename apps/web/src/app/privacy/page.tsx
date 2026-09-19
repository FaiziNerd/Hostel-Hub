import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { PageShell } from "@/components/page-shell";
import { buttonVariants } from "@/components/ui/button";

export default function PrivacyPage() {
  const details = [
    ["Location", "GPS stays in your browser for nearby search. We do not store a personal GPS profile."],
    ["Anonymous analytics", "A random session ID may record page views and Call or WhatsApp clicks. Events are kept for about 90 days, then deleted or aggregated."],
    ["Owner contacts", "Phone and WhatsApp details appear because hostel owners chose to publish them."],
    ["Reviews", "A name and email help reduce spam. Email addresses are never shown publicly."],
  ] as const;

  return (
    <PageShell width="content" className="!block">
      <article>
        <header className="hh-page-header">
          <p className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-[#17714a]">
            <ShieldCheck className="size-4" /> Plain-language privacy
          </p>
          <h1 className="hh-page-title">Browse without being tracked around.</h1>
          <p className="hh-page-lede">
            Hostel Hub is designed for students to discover places without creating an account.
          </p>
        </header>

        <div className="mt-12 max-w-3xl border-t border-[var(--border)]">
          {details.map(([title, body], index) => (
            <section key={title} className="grid gap-3 border-b border-[var(--border)] py-7 md:grid-cols-[3rem_0.7fr_1fr]">
              <span className="font-[family-name:var(--font-mono)] text-xs text-[var(--muted-foreground)]">
                0{index + 1}
              </span>
              <h2 className="font-semibold tracking-[-0.02em]">{title}</h2>
              <p className="text-sm leading-6 text-[var(--muted-foreground)]">{body}</p>
            </section>
          ))}
        </div>
        <div className="mt-10 flex flex-wrap items-center gap-5">
          <Link href="/discover" className={buttonVariants()}>
            Back to Discover
          </Link>
          <p className="text-xs text-[var(--muted-foreground)]">Last updated September 2026</p>
        </div>
      </article>
    </PageShell>
  );
}
