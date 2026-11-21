"use client";

import Link from "next/link";
import { clearAuthSession, useAuthOwner } from "@/lib/auth";
import { PageShell } from "@/components/page-shell";
import { AdminLogin } from "./_components/admin-login";
import { HostelQueue } from "./_components/hostel-queue";
import { ModeratorsSection } from "./_components/moderators-section";
import { ReportQueue } from "./_components/report-queue";
import { ReviewQueue } from "./_components/review-queue";
import { useModerationQueue } from "./_components/use-moderation-queue";

export default function AdminPage() {
  const sessionOwner = useAuthOwner();
  const staff = sessionOwner && (sessionOwner.role === "admin" || sessionOwner.role === "moderator")
    ? sessionOwner
    : null;
  const isAdmin = sessionOwner?.role === "admin";

  const queue = useModerationQueue(staff != null);

  function logout() {
    clearAuthSession();
    queue.clear();
  }

  if (!staff) {
    return <AdminLogin nonStaffEmail={sessionOwner ? sessionOwner.email : null} />;
  }

  return (
    <PageShell width="wide">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="hh-page-title !text-4xl">Moderation queue</h1>
          <p className="mt-1 tracking-[0.006em] text-[var(--muted-foreground)]">
            {staff.email} · {staff.role === "admin" ? "admin" : "moderator"}
          </p>
        </div>
        <div className="flex gap-3 text-sm">
          <Link href="/owner" className="hh-btn hh-btn-ghost !py-2">
            Owner tools
          </Link>
          <button type="button" onClick={logout} className="hh-btn hh-btn-ghost !py-2">
            Sign out
          </button>
        </div>
      </div>

      {queue.error && (
        <p className="mt-4 hh-error" role="alert">
          {queue.error}
        </p>
      )}

      <HostelQueue
        hostels={queue.hostels}
        filter={queue.filter}
        busyId={queue.busyId}
        onFilter={queue.setFilter}
        onVerify={queue.toggleVerify}
        onFeature={queue.toggleFeature}
      />
      <ReportQueue reports={queue.reports} busyId={queue.busyId} onResolve={queue.resolve} />
      <ReviewQueue reviews={queue.reviews} busyId={queue.busyId} onModerate={queue.moderateReview} />

      {isAdmin && <ModeratorsSection />}
    </PageShell>
  );
}
