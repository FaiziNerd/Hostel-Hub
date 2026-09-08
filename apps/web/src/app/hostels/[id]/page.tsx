"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { api, getSessionId, mediaUrl, type HostelDetail } from "@/lib/api";

function waLink(phone: string, hostelName: string) {
  const digits = phone.replace(/\D/g, "");
  const text = encodeURIComponent(
    `Hi, I found ${hostelName} on Hostel Hub and want to ask about availability.`,
  );
  return `https://wa.me/${digits}?text=${text}`;
}

export default function HostelDetailPage() {
  const params = useParams<{ id: string }>();
  const [hostel, setHostel] = useState<HostelDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState("fake");
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const id = Number(params.id);
    if (!id) return;
    let cancelled = false;
    api
      .hostel(id)
      .then((data) => {
        if (!cancelled) setHostel(data);
      })
      .catch((e) => {
        if (!cancelled) setError(e.message);
      });
    return () => {
      cancelled = true;
    };
  }, [params.id]);

  async function track(channel: "call" | "whatsapp") {
    if (!hostel) return;
    try {
      await api.inquiry(hostel.id, { channel, sessionId: getSessionId() });
    } catch {
      // non-blocking
    }
  }

  async function submitReport() {
    if (!hostel) return;
    try {
      await api.report(hostel.id, {
        reason: reportReason,
        sessionId: getSessionId(),
      });
      setToast("Report submitted. Thanks for helping keep listings honest.");
      setReportOpen(false);
    } catch (e) {
      setToast(e instanceof Error ? e.message : "Report failed");
    }
  }

  if (error) {
    return (
      <div className="hh-page max-w-3xl">
        <p className="hh-error">{error}</p>
        <Link href="/discover" className="hh-btn hh-btn-primary mt-4">
          Back to Discover
        </Link>
      </div>
    );
  }
  if (!hostel) {
    return <p className="hh-page max-w-3xl text-[var(--muted-foreground)]">Loading hostel…</p>;
  }

  const whatsapp = hostel.whatsapp ?? hostel.phone;

  const photo = mediaUrl(hostel.images[0]?.url ?? hostel.image);

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-6 pb-28 sm:py-10 sm:pb-12">
      {photo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={photo}
          alt={hostel.name}
          className="hh-img h-52 w-full object-cover sm:h-72"
          loading="eager"
          decoding="async"
        />
      ) : (
        <div className="hh-photo-fallback h-52 w-full sm:h-72" aria-hidden>
          No photo yet
        </div>
      )}

      <div className="mt-6 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="hh-page-title">{hostel.name}</h1>
          <p className="mt-2 text-sm tracking-[0.006em] text-[var(--muted-foreground)] sm:text-base">
            {hostel.address}, {hostel.city.name}
          </p>
        </div>
        <span className={`hh-tag ${hostel.isVerified ? "" : "hh-tag-warn"}`}>
          {hostel.isVerified ? "Verified" : "Unverified"}
        </span>
      </div>

      {hostel.description && (
        <p className="mt-5 max-w-[65ch] text-base leading-relaxed text-[var(--muted-foreground)]">
          {hostel.description}
        </p>
      )}

      <dl className="mt-8 grid grid-cols-3 gap-4 border-y border-[var(--border)] py-5 text-sm sm:text-base">
        <div>
          <dt className="text-[var(--muted-foreground)]">Price / bed</dt>
          <dd className="mt-1 font-medium tracking-[-0.02em]">Rs {hostel.pricing.perBed.toLocaleString()}</dd>
        </div>
        <div>
          <dt className="text-[var(--muted-foreground)]">Beds free</dt>
          <dd className="mt-1 font-medium tracking-[-0.02em]">
            {hostel.capacity.available} of {hostel.capacity.total}
          </dd>
        </div>
        <div>
          <dt className="text-[var(--muted-foreground)]">Gender</dt>
          <dd className="mt-1 font-medium tracking-[-0.02em] capitalize">{hostel.genderPolicy}</dd>
        </div>
      </dl>

      {hostel.amenities.length > 0 && (
        <p className="mt-5 text-sm text-[var(--muted-foreground)]">
          Amenities: {hostel.amenities.map((a) => a.name).join(", ")}
        </p>
      )}

      <div className="mt-8 hidden flex-wrap gap-3 sm:flex">
        <a href={`tel:${hostel.phone}`} onClick={() => void track("call")} className="hh-btn hh-btn-primary">
          Call owner
        </a>
        <a
          href={waLink(whatsapp, hostel.name)}
          target="_blank"
          rel="noreferrer"
          onClick={() => void track("whatsapp")}
          className="hh-btn hh-btn-ghost"
        >
          WhatsApp
        </a>
        <button type="button" onClick={() => setReportOpen((v) => !v)} className="hh-btn hh-btn-ghost">
          Report listing
        </button>
      </div>

      <button
        type="button"
        onClick={() => setReportOpen((v) => !v)}
        className="mt-6 text-sm font-medium tracking-[-0.02em] underline underline-offset-2 sm:hidden"
      >
        Report listing
      </button>

      {reportOpen && (
        <div className="hh-panel mt-4">
          <label className="text-sm font-medium tracking-[-0.02em]">
            Reason
            <select className="hh-field" value={reportReason} onChange={(e) => setReportReason(e.target.value)}>
              <option value="fake">Fake listing</option>
              <option value="wrong_price">Wrong price</option>
              <option value="wrong_location">Wrong location</option>
              <option value="inappropriate">Inappropriate</option>
              <option value="other">Other</option>
            </select>
          </label>
          <button type="button" onClick={() => void submitReport()} className="hh-btn hh-btn-primary mt-3">
            Submit report
          </button>
        </div>
      )}

      {toast && <p className="mt-4 text-sm text-[var(--color-pale-green-ink)]">{toast}</p>}

      <section className="mt-12">
        <h2 className="hh-section-title text-xl">
          Reviews
        </h2>
        <div className="mt-3 border-t border-[var(--border)]">
          {hostel.reviews.length === 0 && (
            <p className="hh-empty mt-4">No reviews yet.</p>
          )}
          {hostel.reviews.map((r, idx) => (
            <div key={idx} className="border-b border-[var(--border)] py-4">
              <p className="text-sm font-medium tracking-[-0.02em]">
                {r.rating}/5 - {r.author}
              </p>
              {r.comment && <p className="mt-1 text-sm text-[var(--muted-foreground)]">{r.comment}</p>}
            </div>
          ))}
        </div>
      </section>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[var(--border)] bg-[color-mix(in_srgb,var(--color-canvas)_94%,white)] p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:hidden">
        <div className="mx-auto grid max-w-3xl grid-cols-2 gap-2">
          <a href={`tel:${hostel.phone}`} onClick={() => void track("call")} className="hh-btn hh-btn-primary">
            Call
          </a>
          <a
            href={waLink(whatsapp, hostel.name)}
            target="_blank"
            rel="noreferrer"
            onClick={() => void track("whatsapp")}
            className="hh-btn hh-btn-ghost bg-white"
          >
            WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}
