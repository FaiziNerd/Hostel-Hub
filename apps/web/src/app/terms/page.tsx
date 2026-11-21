import type { Metadata } from "next";
import Link from "next/link";
import { ScrollText } from "lucide-react";
import { PageShell } from "@/components/page-shell";
import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Terms of use - Hostel Hub",
  description: "The plain-language rules for students and hostel owners using Hostel Hub.",
};

export default function TermsPage() {
  const terms = [
    [
      "What Hostel Hub is",
      "A free directory that helps students find hostels and contact owners directly. We are not a party to any rental agreement and do not take bookings, deposits or rent.",
    ],
    [
      "Visit before you pay",
      "Listings and the Verified badge reflect our checks at the time, not a guarantee. See the room, confirm the price and rules with the owner, and never pay a deposit to someone you have not met.",
    ],
    [
      "Owners publish accurate listings",
      "Owners must list hostels they run or are authorised to manage, with a real address, map pin, price, gender policy and their own photos. Keep availability and prices up to date.",
    ],
    [
      "Reviews are honest and first-hand",
      "Review only places you have stayed at or visited. Reviews are checked before they appear, and we remove fake, abusive or paid reviews.",
    ],
    [
      "We can remove content",
      "We may hide or remove listings, reviews or accounts that are misleading, reported and confirmed as fake, or that break these rules.",
    ],
    [
      "Changes",
      "We may update these terms as Hostel Hub grows. The date below shows the latest version; continuing to use the site means you accept it.",
    ],
  ] as const;

  return (
    <PageShell width="content" className="!block">
      <article>
        <header className="hh-page-header">
          <p className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-[#17714a]">
            <ScrollText className="size-4" /> Terms of use
          </p>
          <h1 className="hh-page-title">Simple rules, honest listings.</h1>
          <p className="hh-page-lede">
            What students and hostel owners agree to when they use Hostel Hub.
          </p>
        </header>

        <div className="mt-12 max-w-3xl border-t border-[var(--border)]">
          {terms.map(([title, body], index) => (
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
          <Link href="/privacy" className={buttonVariants({ variant: "outline" })}>
            Privacy
          </Link>
          <p className="text-xs text-[var(--muted-foreground)]">Last updated November 2026</p>
        </div>
      </article>
    </PageShell>
  );
}
