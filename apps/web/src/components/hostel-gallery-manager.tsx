"use client";

import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ImagePlus, Star, Trash2 } from "lucide-react";
import { api, mediaUrl, type HostelImage } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { StatusBlock } from "@/components/status-block";

const MAX_IMAGES = 12;

export function HostelGalleryManager({
  hostelId,
  initialImages,
}: {
  hostelId: number;
  initialImages: HostelImage[];
}) {
  const [images, setImages] = useState(initialImages);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [messageType, setMessageType] = useState<"success" | "error">("success");
  const [pendingDelete, setPendingDelete] = useState<number | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  async function run(action: () => Promise<HostelImage[]>, success: string) {
    if (busy) return;
    setBusy(true);
    setMessage(null);
    try {
      setImages(await action());
      setMessageType("success");
      setMessage(success);
    } catch (error) {
      setMessageType("error");
      setMessage(error instanceof Error ? error.message : "Photo update failed");
    } finally {
      setBusy(false);
    }
  }

  async function upload(selected?: File[]) {
    const files = selected ?? Array.from(fileRef.current?.files ?? []);
    if (!files.length) return;
    if (images.length + files.length > MAX_IMAGES) {
      setMessageType("error");
      setMessage(`Choose no more than ${MAX_IMAGES - images.length} additional photos.`);
      return;
    }
    const invalid = files.find((file) => file.size > 5 * 1024 * 1024);
    if (invalid) {
      setMessageType("error");
      setMessage(`${invalid.name} is larger than 5 MB.`);
      return;
    }
    await run(() => api.uploadHostelImages(hostelId, files), "Photos added.");
    if (fileRef.current) fileRef.current.value = "";
  }

  async function move(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= images.length) return;
    const reordered = [...images];
    [reordered[index], reordered[target]] = [reordered[target], reordered[index]];
    await run(
      () => api.reorderHostelImages(hostelId, reordered.map((image) => image.id)),
      "Photo order saved.",
    );
  }

  return (
    <section className="hh-panel md:col-span-2" aria-busy={busy}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="hh-section-title">Photos</h3>
          <p className="mt-1 text-sm text-[var(--muted-foreground)]">
            Add 3–5 clear photos. The primary photo appears in search.
          </p>
        </div>
        <span className="hh-tag">{images.length} / {MAX_IMAGES}</span>
      </div>

      {images.length > 0 && (
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {images.map((image, index) => {
            const src = mediaUrl(image.url);
            return (
            <article key={image.id} className="hh-surface p-2">
              {src ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={src}
                  alt={image.altText || `Hostel photo ${index + 1}`}
                  className="h-40 w-full rounded-[10px] object-cover"
                />
              ) : null}
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                <span className={`hh-tag ${image.isPrimary ? "" : "hh-tag-warn"}`}>
                  {image.isPrimary ? "Primary" : `Photo ${index + 1}`}
                </span>
                <div className="flex gap-1">
                  <Button
                    size="icon-lg"
                    variant="ghost"
                    className="size-11 sm:size-9"
                    disabled={busy || index === 0}
                    onClick={() => void move(index, -1)}
                    aria-label="Move photo earlier"
                  >
                    <ArrowLeft />
                  </Button>
                  <Button
                    size="icon-lg"
                    variant="ghost"
                    className="size-11 sm:size-9"
                    disabled={busy || index === images.length - 1}
                    onClick={() => void move(index, 1)}
                    aria-label="Move photo later"
                  >
                    <ArrowRight />
                  </Button>
                  {!image.isPrimary && (
                    <Button
                      size="icon-lg"
                      variant="ghost"
                      className="size-11 sm:size-9"
                      disabled={busy}
                      onClick={() => void run(
                        () => api.setPrimaryHostelImage(hostelId, image.id),
                        "Primary photo updated.",
                      )}
                      aria-label="Make primary photo"
                    >
                      <Star />
                    </Button>
                  )}
                  <Button
                    size="icon-lg"
                    variant="destructive"
                    className="size-11 sm:size-9"
                    disabled={busy}
                    onClick={() => setPendingDelete(image.id)}
                    aria-label="Delete photo"
                  >
                    <Trash2 />
                  </Button>
                </div>
              </div>
              <label className="mt-2 block text-xs font-medium">
                Alt text
                <input
                  className="hh-field"
                  defaultValue={image.altText ?? ""}
                  maxLength={200}
                  placeholder="Describe this photo"
                  onBlur={(event) => {
                    const value = event.currentTarget.value.trim() || null;
                    if (value !== image.altText) {
                      void run(
                        () => api.updateHostelImage(hostelId, image.id, value),
                        "Photo description saved.",
                      );
                    }
                  }}
                />
              </label>
              {pendingDelete === image.id && (
                <div className="mt-2 flex flex-col gap-3 rounded-xl bg-[var(--color-pale-red)] p-3 text-sm text-[var(--color-pale-red-ink)] sm:flex-row sm:items-center sm:justify-between">
                  <span>Delete this photo permanently?</span>
                  <span className="flex gap-2">
                    <button type="button" className="min-h-11 rounded-full px-4 font-semibold underline" onClick={() => setPendingDelete(null)}>Cancel</button>
                    <button type="button" className="min-h-11 rounded-full px-4 font-semibold underline" onClick={() => { setPendingDelete(null); void run(() => api.deleteHostelImage(hostelId, image.id), "Photo deleted."); }}>Delete</button>
                  </span>
                </div>
              )}
            </article>
            );
          })}
        </div>
      )}

      {images.length < MAX_IMAGES && (
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
          <label className="flex-1 text-sm font-medium">
            Add photos
            <input
              ref={fileRef}
              className="hh-field"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              onChange={(event) => void upload(Array.from(event.target.files ?? []))}
            />
          </label>
          <p className="pb-2 text-xs text-[var(--muted-foreground)]"><ImagePlus className="mr-1 inline size-4" /> JPEG, PNG, or WebP · 5 MB each</p>
        </div>
      )}
      {message && <StatusBlock variant={messageType} className="mt-3">{message}</StatusBlock>}
    </section>
  );
}
