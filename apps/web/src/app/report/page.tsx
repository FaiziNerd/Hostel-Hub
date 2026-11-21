import type { Metadata } from "next";
import Link from "next/link";
import { Flag } from "lucide-react";
import { PageShell } from "@/components/page-shell";
import { buttonVariants } from "@/components/ui/button";
import { siteContact } from "@/lib/site";

export const metadata: Metadata = {
  title: "Report a listing - Hostel Hub",
  description: "How to report a fake, outdated or misleading hostel listing on Hostel Hub.",
};

export default function ReportPage() {
  const steps = [
    ["Open the listing", "Find the hostel in Discover or on a city page and open its detail page."],
    ["Tap Report listing", "It sits at the bottom of every hostel page. No account needed."],
    ["Pick a reason", "Fake listing, wrong price, wrong location, inappropriate content or something else, plus an optional note."],
    ["We review it", "Moderators check every report. Confirmed fakes are unpublished, and listings with many reports in a short time are hidden while we look."],
  ] as const;

  return (
    <PageShell width="content" className="!block">
      <article>
        <header className="hh-page-header">
          <p className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-[#17714a]">
            <Flag className="size-4" /> Report a listing
          </p>
          <h1 className="hh-page-title">Spotted something wrong?</h1>
          <p className="hh-page-lede">
            Reports keep listings honest. Here is how to flag a fake, outdated or misleading hostel.
          </p>
        </header>

        <ol className="mt-12 max-w-3xl border-t border-[var(--border)]">
          {steps.map(([title, body], index) => (
            <li key={title} className="grid gap-3 border-b border-[var(--border)] py-7 md:grid-cols-[3rem_0.7fr_1fr]">
              <span className="font-[family-name:var(--font-mono)] text-xs text-[var(--muted-foreground)]">
                0{index + 1}
              </span>
              <h2 className="font-semibold tracking-[-0.02em]">{title}</h2>
              <p className="text-sm leading-6 text-[var(--muted-foreground)]">{body}</p>
            </li>
          ))}
        </ol>

        {siteContact.hasAny && (
          <p className="mt-8 max-w-3xl text-sm text-[var(--muted-foreground)]">
            Can&apos;t find the listing, or it&apos;s urgent? Contact us
            {siteContact.email && (
              <>
                {" "}at{" "}
                <a className="font-semibold text-[var(--color-ink)] underline" href={`mailto:${siteContact.email}`}>
                  {siteContact.email}
                </a>
              </>
            )}
            {siteContact.email && siteContact.whatsapp && " or"}
            {siteContact.whatsapp && (
              <>
                {" "}on{" "}
                <a className="font-semibold text-[var(--color-ink)] underline" href={siteContact.whatsappHref} target="_blank" rel="noopener noreferrer">
                  WhatsApp
                </a>
              </>
            )}
            .
          </p>
        )}

        <div className="mt-10">
          <Link href="/discover" className={buttonVariants()}>
            Find the listing in Discover
          </Link>
        </div>
      </article>
    </PageShell>
  );
}
