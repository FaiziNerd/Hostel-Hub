"use client";

import { FormEvent, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import dynamic from "next/dynamic";
import { BadgeCheck, Clock, MapPin, MessageCircle, Phone, Star } from "lucide-react";
import { api, getSessionId, mediaUrl, type HostelDetail } from "@/lib/api";
import { PageShell } from "@/components/page-shell";
import { formatPkr } from "@/lib/format";
import { StatusBlock } from "@/components/status-block";
import { buttonVariants } from "@/components/ui/button";

const HostelMap = dynamic(() => import("@/components/hostel-map").then((m) => m.HostelMap), {
  ssr: false,
  loading: () => <div className="hh-map-frame hh-skeleton h-72" />,
});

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
  const [reviewBusy, setReviewBusy] = useState(false);
  const [reviewMessage, setReviewMessage] = useState<string | null>(null);

  const hostelId = Number(params.id);
  const hasValidId = Number.isInteger(hostelId) && hostelId > 0;

  useEffect(() => {
    if (!hasValidId) return;
    let cancelled = false;
    api
      .hostel(hostelId)
      .then((data) => {
        if (!cancelled) setHostel(data);
      })
      .catch((e) => {
        if (!cancelled) setError(e.message);
      });
    return () => {
      cancelled = true;
    };
  }, [hostelId, hasValidId]);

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

  async function submitReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!hostel || reviewBusy) return;
    setReviewBusy(true);
    setReviewMessage(null);
    // Hold the form node: React nulls `currentTarget` once this handler awaits.
    const form = event.currentTarget;
    const data = new FormData(form);
    try {
      await api.review(hostel.id, {
        rating: Number(data.get("rating")),
        authorName: String(data.get("authorName") ?? ""),
        authorEmail: String(data.get("authorEmail") ?? ""),
        comment: String(data.get("comment") ?? "") || undefined,
      });
      // New reviews wait for moderation, so there is nothing new to refetch yet.
      form.reset();
      setReviewMessage("Thanks! Your review will appear once our team has checked it.");
    } catch (e) {
      setReviewMessage(e instanceof Error ? e.message : "Review could not be submitted");
    } finally {
      setReviewBusy(false);
    }
  }

  const shownError = hasValidId ? error : "That hostel link is not valid.";

  if (shownError) {
    return (
      <PageShell width="content">
        <StatusBlock
          variant="error"
          title="This hostel could not be opened"
          action={<Link href="/discover" className={buttonVariants()}>Back to Discover</Link>}
        >
          {shownError}
        </StatusBlock>
      </PageShell>
    );
  }
  if (!hostel) {
    return (
      <PageShell width="content">
        <div aria-busy="true" aria-live="polite">
        <span className="sr-only">Loading hostel…</span>
        <div className="hh-skeleton h-64 w-full rounded-3xl" />
        <div className="mt-0 flex items-start justify-between gap-3">
          <div className="mt-6 hh-skeleton h-10 w-3/4" />
          <div className="hh-skeleton h-5 w-20 shrink-0" />
        </div>
        <div className="mt-2 hh-skeleton h-4 w-1/2" />
        <div className="mt-8 grid grid-cols-2 gap-4 border-y border-[var(--border)] py-5 sm:grid-cols-4">
          <div className="hh-skeleton h-4 w-16" />
          <div className="hh-skeleton h-4 w-16" />
          <div className="hh-skeleton h-4 w-16" />
        </div>
        <div className="mt-5 hh-skeleton h-4 w-2/3" />
        <div className="mt-5 hh-skeleton h-4 w-1/2" />
        </div>
      </PageShell>
    );
  }

  const whatsapp = hostel.whatsapp ?? hostel.phone;

  const photo = mediaUrl(hostel.images[0]?.url ?? hostel.image);

  // The map pin shows the owner's primary photo and the real free-bed count
  // (the detail API nests them under images[] and capacity, not image/availableBeds).
  const mapPin = {
    id: hostel.id,
    name: hostel.name,
    pricePerBed: hostel.pricing?.perBed ?? hostel.pricePerBed,
    coordinates: hostel.coordinates,
    isFeatured: hostel.isFeatured,
    availableBeds: hostel.capacity?.available ?? hostel.availableBeds,
    image: (hostel.images.find((img) => img.isPrimary) ?? hostel.images[0])?.url ?? hostel.image ?? null,
  };

  return (
    <PageShell width="content" className="pb-28 sm:pb-12">
      <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap items-center gap-2 text-sm text-[var(--muted-foreground)]">
        <Link href="/cities">Cities</Link><span aria-hidden>/</span>
        <Link href={`/cities/${hostel.city.slug}`}>{hostel.city.name}</Link><span aria-hidden>/</span>
        <span className="text-[var(--color-ink)]">{hostel.name}</span>
      </nav>

      <div className="grid gap-2 overflow-hidden rounded-3xl sm:grid-cols-[2fr_1fr]">
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photo} alt={hostel.images[0]?.alt ?? hostel.name} className="hh-img h-64 w-full object-cover sm:h-96" loading="eager" decoding="async" />
        ) : (
          <div className="hh-photo-fallback h-64 rounded-3xl sm:h-96">No photo yet</div>
        )}
        {hostel.images.length > 1 && (
          <div className="hidden gap-2 sm:grid">
            {hostel.images.slice(1, 3).map((image, index) => {
              const src = mediaUrl(image.url);
              return src ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={image.url} src={src} alt={image.alt ?? `${hostel.name} photo ${index + 2}`} className="hh-img h-[calc(12rem-0.25rem)] w-full object-cover" />
              ) : null;
            })}
          </div>
        )}
      </div>
      {hostel.images.length > 1 && (
        <div className="mt-2 flex snap-x gap-2 overflow-x-auto pb-2 sm:hidden" aria-label="More hostel photos">
          {hostel.images.slice(1).map((image, index) => {
            const src = mediaUrl(image.url);
            return src ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={`${image.url}-${index}`} src={src} alt={image.alt ?? `${hostel.name} photo ${index + 2}`} className="hh-img h-24 w-36 shrink-0 snap-start rounded-xl object-cover" />
            ) : null;
          })}
        </div>
      )}

      <div className="mt-6 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="hh-app-title">{hostel.name}</h1>
          <p className="mt-2 text-sm tracking-[0.006em] text-[var(--muted-foreground)] sm:text-base">
            {hostel.address}, {hostel.city.name}
          </p>
        </div>
        <span className={`hh-tag inline-flex items-center gap-1 ${hostel.isVerified ? "" : "hh-tag-warn"}`}>
          {hostel.isVerified && <BadgeCheck className="size-3.5" />}
          {hostel.isVerified ? "Verified" : "Unverified"}
        </span>
      </div>

      {hostel.description && (
        <p className="mt-5 max-w-[65ch] text-base leading-relaxed text-[var(--muted-foreground)]">
          {hostel.description}
        </p>
      )}

      <dl className="mt-8 grid grid-cols-2 gap-5 border-y border-[var(--border)] py-6 text-sm sm:grid-cols-4 sm:text-base">
        <div>
          <dt className="text-[var(--muted-foreground)]">Price / bed</dt>
          <dd className="mt-1 font-medium tracking-[-0.02em]">{formatPkr(hostel.pricing.perBed)}</dd>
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
        <div>
          <dt className="text-[var(--muted-foreground)]">Rating</dt>
          <dd className="mt-1 inline-flex items-center gap-1 font-medium"><Star className="size-4 fill-current text-[#c39111]" /> {hostel.rating} ({hostel.totalReviews})</dd>
        </div>
      </dl>

      {hostel.amenities.length > 0 && (
        <section className="mt-10">
          <h2 className="hh-section-title">What this place offers</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {hostel.amenities.map((amenity) => <span key={amenity.id} className="hh-chip">{amenity.name}</span>)}
          </div>
        </section>
      )}

      <section className="mt-10 grid gap-6 border-y border-[var(--border)] py-7 sm:grid-cols-2">
        <div>
          <h2 className="text-sm font-semibold">House timings</h2>
          <p className="mt-2 inline-flex items-center gap-2 text-sm text-[var(--muted-foreground)]"><Clock className="size-4" /> Check-in {hostel.checkIn} · Check-out {hostel.checkOut}</p>
        </div>
        {hostel.universities.length > 0 && (
          <div>
            <h2 className="text-sm font-semibold">Near universities</h2>
            <p className="mt-2 text-sm text-[var(--muted-foreground)]">{hostel.universities.map((u) => u.name).join(" · ")}</p>
          </div>
        )}
      </section>

      <div className="mt-8 hidden flex-wrap gap-3 sm:flex">
        <a href={`tel:${hostel.phone}`} onClick={() => void track("call")} className={buttonVariants()}>
          <Phone className="size-4" /> Call owner
        </a>
        <a
          href={waLink(whatsapp, hostel.name)}
          target="_blank"
          rel="noreferrer"
          onClick={() => void track("whatsapp")}
          className={buttonVariants({ variant: "outline" })}
        >
          <MessageCircle className="size-4" /> Message on WhatsApp
        </a>
        <button type="button" aria-expanded={reportOpen} aria-controls="report-panel" onClick={() => setReportOpen((v) => !v)} className={buttonVariants({ variant: "outline" })}>
          Report listing
        </button>
      </div>

      <button
        type="button"
        aria-expanded={reportOpen}
        aria-controls="report-panel"
        onClick={() => setReportOpen((v) => !v)}
        className="mt-6 text-sm font-medium tracking-[-0.02em] underline underline-offset-2 sm:hidden"
      >
        Report listing
      </button>

      {reportOpen && (
        <div id="report-panel" className="hh-panel mt-4">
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
          <button type="button" onClick={() => void submitReport()} className={buttonVariants({ className: "mt-3" })}>
            Submit report
          </button>
        </div>
      )}

      {toast && <p className="hh-success mt-4" role="status">{toast}</p>}

      <section className="mt-12 grid gap-6 lg:grid-cols-[1fr_0.8fr]">
        <div>
          <h2 className="hh-section-title">Location</h2>
          <p className="mt-2 flex items-start gap-2 text-sm text-[var(--muted-foreground)]"><MapPin className="mt-0.5 size-4 shrink-0" /> {hostel.address}, {hostel.city.name}</p>
        </div>
        <HostelMap hostels={[mapPin]} center={hostel.coordinates} />
      </section>

      <section className="mt-12">
        <h2 className="hh-section-title text-xl">
          Reviews
        </h2>
        <form onSubmit={submitReview} className="hh-panel mt-4 grid gap-3 sm:grid-cols-2">
          <label className="text-sm font-medium" htmlFor="review-name">
            Your name
            <input id="review-name" className="hh-field" name="authorName" minLength={2} required />
          </label>
          <label className="text-sm font-medium" htmlFor="review-email">
            Email
            <input id="review-email" className="hh-field" name="authorEmail" type="email" required aria-describedby="review-email-hint" />
            <span id="review-email-hint" className="mt-1 block text-xs font-normal text-[var(--muted-foreground)]">Not shown publicly.</span>
          </label>
          <label className="text-sm font-medium" htmlFor="review-rating">
            Rating
            <select id="review-rating" className="hh-field" name="rating" defaultValue="5">
              {[5, 4, 3, 2, 1].map((rating) => (
                <option key={rating} value={rating}>{rating} / 5</option>
              ))}
            </select>
          </label>
          <label className="text-sm font-medium sm:col-span-2" htmlFor="review-comment">
            Comment
            <textarea id="review-comment" className="hh-field min-h-24 resize-y" name="comment" maxLength={2000} />
          </label>
          <button className={buttonVariants({ className: "sm:w-fit" })} type="submit" disabled={reviewBusy}>
            {reviewBusy ? "Sending…" : "Submit review"}
          </button>
          {reviewMessage && <p className="text-sm text-[var(--muted-foreground)] sm:col-span-2" role="status">{reviewMessage}</p>}
        </form>
        <div className="mt-3 border-t border-[var(--border)]">
          {hostel.reviews.length === 0 && (
            <p className="hh-empty mt-4">No reviews yet.</p>
          )}
          {hostel.reviews.map((r) => (
            <div key={`${r.author}-${r.date}`} className="border-b border-[var(--border)] py-4">
              <p className="text-sm font-medium tracking-[-0.02em]">
                {r.rating}/5 - {r.author}
              </p>
              <p className="mt-0.5 text-xs text-[var(--muted-foreground)]">{new Date(r.date).toLocaleDateString()}</p>
              {r.comment && <p className="mt-1 text-sm text-[var(--muted-foreground)]">{r.comment}</p>}
            </div>
          ))}
        </div>
      </section>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[var(--border)] bg-[color-mix(in_srgb,var(--color-canvas)_94%,white)] p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:hidden">
        <div className="mx-auto grid max-w-3xl grid-cols-2 gap-2">
          <a href={`tel:${hostel.phone}`} onClick={() => void track("call")} className={buttonVariants()}>
            Call
          </a>
          <a
            href={waLink(whatsapp, hostel.name)}
            target="_blank"
            rel="noreferrer"
            onClick={() => void track("whatsapp")}
            className={buttonVariants({ variant: "outline", className: "bg-white" })}
          >
            WhatsApp
          </a>
        </div>
      </div>
    </PageShell>
  );
}
