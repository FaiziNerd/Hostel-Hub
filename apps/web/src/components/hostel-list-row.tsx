"use client";

import Link from "next/link";
import { ArrowUpRight, MapPin, Star } from "lucide-react";
import type { HostelCard } from "@/lib/api";
import { mediaUrl } from "@/lib/api";
import { formatPkr } from "@/lib/format";

export function HostelListRow({
  hostel,
  selected = false,
  onSelect,
}: {
  hostel: HostelCard;
  selected?: boolean;
  onSelect?: (id: number) => void;
}) {
  const photo = mediaUrl(hostel.image);
  const gender =
    hostel.genderPolicy === "male"
      ? "Male"
      : hostel.genderPolicy === "female"
        ? "Female"
        : "Mixed";

  return (
    <Link
      href={`/hostels/${hostel.id}`}
      className={`hh-row group ${selected ? "bg-[var(--color-pale-green)]" : ""}`}
      onMouseEnter={() => onSelect?.(hostel.id)}
      onFocus={() => onSelect?.(hostel.id)}
    >
      <div className="flex items-start gap-3 sm:gap-4">
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={photo}
            alt=""
            className="hh-img hh-row-photo"
            width={96}
            height={96}
            loading="lazy"
            decoding="async"
          />
        ) : (
          <div className="hh-row-photo hh-photo-fallback" aria-hidden>HH</div>
        )}
        <div className="min-w-0 flex-1">
          <div className="flex min-w-0 flex-col gap-1 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
            <div className="min-w-0">
              <h2 className="truncate text-base font-medium tracking-[-0.03em] text-[var(--color-ink)] sm:text-[1.05rem]">
                {hostel.name}
              </h2>
              <p className="mt-0.5 truncate text-sm text-[var(--muted-foreground)]">{hostel.address}</p>
            </div>
            <p className="hh-price flex shrink-0 items-baseline gap-1 whitespace-nowrap text-left sm:block sm:text-right">
              {formatPkr(hostel.pricePerBed)}
              <span className="text-[10px] font-normal tracking-normal text-[var(--muted-foreground)] sm:block sm:text-[11px]">
                per bed / mo
              </span>
            </p>
          </div>
          <div className="mt-2 flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1.5 text-[11px] text-[var(--muted-foreground)] sm:gap-x-3 sm:text-sm">
            {hostel.isFeatured && <span className="hh-tag">Featured</span>}
            <span className={`hh-tag ${hostel.isVerified ? "" : "hh-tag-warn"}`}>
              {hostel.isVerified ? "Verified" : "Unverified"}
            </span>
            <span>{gender}</span>
            <span className="inline-flex items-center gap-1 whitespace-nowrap">
              <Star className="size-3.5 fill-current text-[#c39111]" /> {hostel.rating}<span className="hidden sm:inline"> ({hostel.totalReviews} reviews)</span>
            </span>
            {hostel.distanceKm != null && <span className="inline-flex items-center gap-1"><MapPin className="size-3.5" /> {hostel.distanceKm.toFixed(1)} km</span>}
            <span className="ml-auto hidden items-center gap-1 font-semibold text-[var(--color-brand)] sm:inline-flex">
              View <ArrowUpRight className="size-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
