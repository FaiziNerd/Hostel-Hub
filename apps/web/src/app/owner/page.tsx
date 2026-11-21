"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { api, type OwnerHostel } from "@/lib/api";
import { clearAuthSession, useAuthOwner } from "@/lib/auth";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { PageShell } from "@/components/page-shell";
import { OwnerAuth } from "./_components/owner-auth";
import { OwnerListings } from "./_components/owner-listings";
import { ListingForm } from "./_components/listing-form";
import { useListingEditor } from "./_components/use-listing-editor";

export default function OwnerPage() {
  const activeOwner = useAuthOwner();
  const ownerId = activeOwner?.id ?? null;

  const [hostels, setHostels] = useState<OwnerHostel[]>([]);
  const [dashError, setDashError] = useState<string | null>(null);
  const [loadingHostels, setLoadingHostels] = useState(false);

  const refreshHostels = useCallback(async () => {
    setHostels(await api.ownerHostels());
  }, []);
  const editor = useListingEditor(ownerId, refreshHostels);

  useEffect(() => {
    if (ownerId == null) return;
    let cancelled = false;

    void (async () => {
      if (!cancelled) {
        setLoadingHostels(true);
        setDashError(null);
      }
      try {
        const list = await api.ownerHostels();
        if (!cancelled) setHostels(list);
      } catch (e) {
        if (cancelled) return;
        setDashError(e instanceof Error ? e.message : "Failed to load listings");
        if (
          String((e as Error).message).includes("signed in") ||
          String((e as Error).message).includes("token")
        ) {
          clearAuthSession();
        }
      } finally {
        if (!cancelled) setLoadingHostels(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [ownerId]);

  function logout() {
    clearAuthSession();
    setHostels([]);
    editor.resetForm();
  }

  if (!activeOwner) return <OwnerAuth />;

  return (
    <PageShell width="dashboard">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="hh-app-title">Owner dashboard</h1>
          <p className="mt-1 break-words text-[var(--muted-foreground)] tracking-[0.006em]">
            Signed in as {activeOwner.name} ({activeOwner.email})
            {activeOwner.role === "admin"
              ? " · admin"
              : activeOwner.role === "moderator"
                ? " · moderator"
                : ""}
          </p>
        </div>
        <div className="flex gap-3 text-sm">
          {(activeOwner.role === "admin" || activeOwner.role === "moderator") && (
            <Link href="/admin" className={cn(buttonVariants({ size: "sm" }))}>
              Moderation panel
            </Link>
          )}
          <button
            type="button"
            onClick={logout}
            className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}
          >
            Sign Out
          </button>
        </div>
      </div>

      <OwnerListings
        hostels={hostels}
        loading={loadingHostels}
        error={dashError}
        editLoading={editor.editLoading}
        onEdit={(id) => void editor.startEdit(id)}
      />

      <ListingForm editor={editor} />
    </PageShell>
  );
}
