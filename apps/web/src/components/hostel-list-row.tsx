import Link from "next/link";
import type { HostelCard } from "@/lib/api";
import { mediaUrl } from "@/lib/api";
import { formatPkr } from "@/lib/format";

export function HostelListRow({ hostel }: { hostel: HostelCard }) {
  const photo = mediaUrl(hostel.image);
  const gender =
    hostel.genderPolicy === "male"
      ? "Male"
      : hostel.genderPolicy === "female"
        ? "Female"
        : "Mixed";

  return (
    <Link href={`/hostels/${hostel.id}`} className="hh-row">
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
        ) : null}
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 className="truncate text-base font-medium tracking-[-0.03em] text-[var(--color-ink)] sm:text-[1.05rem]">
                {hostel.name}
              </h2>
              <p className="mt-0.5 truncate text-sm text-[var(--muted-foreground)]">{hostel.address}</p>
            </div>
            <p className="hh-price shrink-0 text-right">
              {formatPkr(hostel.pricePerBed)}
              <span className="block text-[11px] font-normal tracking-normal text-[var(--muted-foreground)]">
                per bed / mo
              </span>
            </p>
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--muted-foreground)] sm:text-sm">
            {hostel.isFeatured && <span className="hh-tag">Featured</span>}
            <span className={`hh-tag ${hostel.isVerified ? "" : "hh-tag-warn"}`}>
              {hostel.isVerified ? "Verified" : "Unverified"}
            </span>
            <span>{gender}</span>
            <span>
              {hostel.rating} ({hostel.totalReviews})
            </span>
            {hostel.distanceKm != null && <span>{hostel.distanceKm.toFixed(1)} km</span>}
          </div>
        </div>
      </div>
    </Link>
  );
}
