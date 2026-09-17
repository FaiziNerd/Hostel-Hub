import Link from "next/link";
import { PageShell } from "@/components/page-shell";
import { buttonVariants } from "@/components/ui/button";

export default function PrivacyPage() {
  return (
    <PageShell width="content" className="!block">
      <article>
      <h1 className="hh-page-title">Privacy</h1>
      <p className="hh-page-lede">
        Hostel Hub is for students discovering hostels without creating an account.
      </p>
      <ul className="mt-8 max-w-[65ch] list-disc space-y-3 pl-5 text-[var(--muted-foreground)]">
        <li>
          <strong className="text-[var(--color-ink)]">Location:</strong> GPS stays in your browser
          for nearby search. We do not store a personal GPS profile.
        </li>
        <li>
          <strong className="text-[var(--color-ink)]">Anonymous analytics:</strong> A random session
          ID may log page views and Call / WhatsApp clicks. Events are kept about{" "}
          <strong className="text-[var(--color-ink)]">90 days</strong>, then deleted or aggregated.
        </li>
        <li>
          <strong className="text-[var(--color-ink)]">Owner contacts:</strong> Phone and WhatsApp show
          because owners published them.
        </li>
        <li>
          <strong className="text-[var(--color-ink)]">Reviews:</strong> Name and email help reduce
          spam. Email is not shown publicly.
        </li>
      </ul>
      <p className="mt-10 text-sm text-[var(--muted-foreground)]">Last updated: September 2026</p>
      <Link href="/discover" className={buttonVariants({ className: "mt-6" })}>
        Back to Discover
      </Link>
      </article>
    </PageShell>
  );
}
