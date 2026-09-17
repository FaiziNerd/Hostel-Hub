"use client";

import { PageShell } from "@/components/page-shell";
import { Button } from "@/components/ui/button";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <PageShell width="content">
      <div className="hh-panel">
        <h1 className="hh-page-title">This page did not load</h1>
        <p className="hh-page-lede">Check your connection, then try the request again.</p>
        <Button className="mt-6" onClick={reset}>Try again</Button>
      </div>
    </PageShell>
  );
}
