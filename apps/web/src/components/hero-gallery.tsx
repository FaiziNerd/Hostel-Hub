import type { CSSProperties } from "react";
import Image, { type StaticImageData } from "next/image";
import twinRoom from "../../public/hero/twin-room.jpg";
import youthHostel from "../../public/hero/youth-hostel-islamabad.jpg";
import boysHostel from "../../public/hero/boys-hostel.jpg";

type Photo = { src: StaticImageData; alt: string };

const photos = {
  room: { src: twinRoom, alt: "Sunlit twin room with two single beds" },
  youth: { src: youthHostel, alt: "Entrance of Youth Hostel Islamabad" },
  boys: { src: boysHostel, alt: "Two-storey boys hostel framed by trees" },
} satisfies Record<string, Photo>;

type Column = {
  direction: "up" | "down";
  /** Desktop loop duration; mobile runs 1.5x slower (globals.css). */
  duration: string;
  photos: Photo[];
  /** Hidden below md, where the gallery shows two columns. */
  desktopOnly?: boolean;
};

// Each column cycles the photos in a different order so neighbours rarely match.
// The sequence is listed twice so one copy is always taller than the viewport,
// even on tablets where the tiles are small.
const columns: Column[] = [
  { direction: "up", duration: "18s", photos: [photos.room, photos.youth, photos.boys] },
  { direction: "down", duration: "24s", photos: [photos.boys, photos.room, photos.youth] },
  { direction: "up", duration: "21s", photos: [photos.youth, photos.boys, photos.room], desktopOnly: true },
];

function Tile({ photo, eager }: { photo: Photo; eager: boolean }) {
  return (
    // Fixed 3:4 box reserves the space before the image loads (no layout shift);
    // the background colour is what shows if a photo ever fails to load.
    <div className="pb-3 md:pb-3.5">
      <div className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-[#d9e4dc] shadow-[0_10px_28px_rgba(16,40,29,.12)]">
        <Image
          src={photo.src}
          alt={photo.alt}
          fill
          placeholder="blur"
          sizes="(min-width: 768px) 17vw, 45vw"
          loading={eager ? "eager" : "lazy"}
          className="object-cover"
        />
      </div>
    </div>
  );
}

/** Three vertical photo columns drifting in alternating directions (two on mobile). */
export function HeroGallery() {
  return (
    <div className="hh-gallery" aria-label="Hostel photos" role="region">
      {columns.map((column, c) => {
        const sequence = [...column.photos, ...column.photos];
        return (
          <div
            key={c}
            className={`hh-gallery-col ${column.desktopOnly ? "hidden md:block" : ""}`}
          >
            <div
              className={`hh-gallery-track hh-gallery-${column.direction}`}
              style={{ "--hh-gallery-duration": column.duration } as CSSProperties}
            >
              {/* Copy A is announced; copy B exists only to close the loop. */}
              {[false, true].map((duplicate) => (
                <div key={String(duplicate)} aria-hidden={duplicate || undefined}>
                  {sequence.map((photo, i) => (
                    <Tile
                      key={`${photo.alt}-${i}`}
                      photo={duplicate ? { ...photo, alt: "" } : photo}
                      eager={!duplicate && i < 2}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
