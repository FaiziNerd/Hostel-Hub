import { PageShell } from "@/components/page-shell";

export default function Loading() {
  return (
    <PageShell width="wide">
      <div aria-busy="true" aria-live="polite">
        <span className="sr-only">Loading page…</span>
        <div className="hh-skeleton h-9 w-48" />
        <div className="hh-skeleton mt-3 h-4 w-full max-w-lg" />
        <div className="mt-8 space-y-3">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="hh-skeleton h-20 w-full" />
          ))}
        </div>
      </div>
    </PageShell>
  );
}
