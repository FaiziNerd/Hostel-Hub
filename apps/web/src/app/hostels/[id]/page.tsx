"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { api, getSessionId, type HostelDetail } from "@/lib/api";

function waLink(phone: string, hostelName: string) {
  const digits = phone.replace(/\D/g, "");
  const text = encodeURIComponent(`Hi, I found ${hostelName} on Hostel Hub and want to ask about availability.`);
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
    api
      .hostel(id)
      .then(setHostel)
      .catch((e) => setError(e.message));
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
    return <p className="mx-auto max-w-3xl px-4 py-10 text-red-700">{error}</p>;
  }
  if (!hostel) {
    return <p className="mx-auto max-w-3xl px-4 py-10 text-black/60">Loading…</p>;
  }

  const whatsapp = hostel.whatsapp ?? hostel.phone;

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-8">
      <div className="overflow-hidden rounded-3xl bg-white/70 shadow-sm ring-1 ring-black/5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={hostel.images[0]?.url ?? hostel.image ?? "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=1200"}
          alt={hostel.name}
          className="h-64 w-full object-cover"
        />
        <div className="p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h1 className="font-[family-name:var(--font-display)] text-4xl text-[var(--color-forest)]">
                {hostel.name}
              </h1>
              <p className="mt-1 text-black/70">
                {hostel.address} · {hostel.city.name}
              </p>
            </div>
            <span className="rounded-full bg-[var(--color-mist)] px-3 py-1 text-xs font-bold">
              {hostel.isVerified ? "Verified" : "Unverified"}
            </span>
          </div>

          <p className="mt-4 max-w-2xl text-black/80">{hostel.description}</p>

          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl bg-[var(--color-sand)] p-4">
              <p className="text-xs uppercase tracking-wide text-black/50">Price</p>
              <p className="text-xl font-semibold">Rs {hostel.pricing.perBed.toLocaleString()}</p>
            </div>
            <div className="rounded-2xl bg-[var(--color-sand)] p-4">
              <p className="text-xs uppercase tracking-wide text-black/50">Beds</p>
              <p className="text-xl font-semibold">
                {hostel.capacity.available}/{hostel.capacity.total}
              </p>
            </div>
            <div className="rounded-2xl bg-[var(--color-sand)] p-4">
              <p className="text-xs uppercase tracking-wide text-black/50">Policy</p>
              <p className="text-xl font-semibold capitalize">{hostel.genderPolicy}</p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-2">
            {hostel.amenities.map((a) => (
              <span key={a.id} className="rounded-full bg-black/5 px-3 py-1 text-sm">
                {a.name}
              </span>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href={`tel:${hostel.phone}`}
              onClick={() => void track("call")}
              className="rounded-full bg-[var(--color-forest)] px-5 py-3 text-sm font-bold text-white"
            >
              Call owner
            </a>
            <a
              href={waLink(whatsapp, hostel.name)}
              target="_blank"
              rel="noreferrer"
              onClick={() => void track("whatsapp")}
              className="rounded-full bg-[var(--color-clay)] px-5 py-3 text-sm font-bold text-white"
            >
              WhatsApp
            </a>
            <button
              type="button"
              onClick={() => setReportOpen((v) => !v)}
              className="rounded-full px-5 py-3 text-sm font-semibold ring-1 ring-black/15"
            >
              Report listing
            </button>
          </div>

          {reportOpen && (
            <div className="mt-4 rounded-2xl bg-black/5 p-4">
              <label className="text-sm font-semibold">
                Reason
                <select
                  className="mt-1 block w-full rounded-lg border border-black/15 bg-white px-3 py-2"
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                >
                  <option value="fake">Fake listing</option>
                  <option value="wrong_price">Wrong price</option>
                  <option value="wrong_location">Wrong location</option>
                  <option value="inappropriate">Inappropriate</option>
                  <option value="other">Other</option>
                </select>
              </label>
              <button
                type="button"
                onClick={() => void submitReport()}
                className="mt-3 rounded-full bg-black px-4 py-2 text-sm font-semibold text-white"
              >
                Submit report
              </button>
            </div>
          )}

          {toast && <p className="mt-4 text-sm text-[var(--color-forest)]">{toast}</p>}

          <section className="mt-10">
            <h2 className="text-xl font-semibold">Reviews</h2>
            <div className="mt-3 space-y-3">
              {hostel.reviews.length === 0 && (
                <p className="text-sm text-black/60">No reviews yet.</p>
              )}
              {hostel.reviews.map((r, idx) => (
                <div key={idx} className="rounded-xl bg-white p-3 ring-1 ring-black/5">
                  <p className="text-sm font-semibold">
                    ★ {r.rating} · {r.author}
                  </p>
                  {r.comment && <p className="mt-1 text-sm text-black/75">{r.comment}</p>}
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
