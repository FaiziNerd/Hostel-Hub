import Link from "next/link";
import { PageShell } from "@/components/page-shell";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <PageShell width="content">
      <div className="hh-panel">
        <h1 className="hh-page-title">Page not found</h1>
        <p className="hh-page-lede">The page may have moved, or the listing is no longer available.</p>
        <Link href="/discover" className={buttonVariants({ className: "mt-6" })}>
          Browse hostels
        </Link>
      </div>
    </PageShell>
  );
}
