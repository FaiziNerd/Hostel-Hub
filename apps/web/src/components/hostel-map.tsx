"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { FullscreenControl, LngLatBounds, MapLibreMap, Marker, NavigationControl, Popup } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import type { HostelCard } from "@/lib/api";
import { mediaUrl } from "@/lib/api";
import { formatPkr } from "@/lib/format";
import { applyMapTheme, MAP_BACKGROUND, MAP_STYLE_URL, configureMapWorker } from "@/lib/map-theme";

type MapHostel = Pick<HostelCard, "id" | "name" | "pricePerBed" | "coordinates"> &
  Partial<Pick<HostelCard, "availableBeds" | "image" | "isFeatured">>;

type Availability = "free" | "few" | "full" | "unknown";

/** Ring colour on each bubble: green = beds free, amber = 3 or fewer, grey = full. */
function availability(beds: number | undefined): Availability {
  if (beds == null) return "unknown";
  if (beds <= 0) return "full";
  if (beds <= 3) return "few";
  return "free";
}

function availabilityText(beds: number | undefined) {
  if (beds == null) return "";
  if (beds <= 0) return "Full";
  return `${beds} bed${beds === 1 ? "" : "s"} free`;
}

/** Hostels closer than this on screen merge into one count bubble. */
const CLUSTER_PX = 68;
/** Past this zoom, always show individual hostels. */
const MAX_CLUSTER_ZOOM = 16;
const BED_ICON =
  '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 4v16"/><path d="M2 8h18a2 2 0 0 1 2 2v10"/><path d="M2 17h20"/><path d="M6 8v9"/></svg>';

/**
 * Builds the DOM for one hostel pin: the owner's photo (or a bed icon) in a
 * circle with an availability ring, a free-bed badge, a small tail whose tip
 * marks the exact spot, and a "Featured" tag on featured listings.
 * Text goes in via textContent, never HTML.
 */
function hostelBubble(h: MapHostel) {
  const status = availability(h.availableBeds);
  const el = document.createElement("button");
  el.type = "button";
  el.className = `hh-bubble hh-bubble-${status}${h.isFeatured ? " hh-bubble-featured" : ""}`;
  el.setAttribute(
    "aria-label",
    [h.name, h.isFeatured ? "featured" : "", availabilityText(h.availableBeds), `${formatPkr(h.pricePerBed)} per bed`]
      .filter(Boolean)
      .join(", "),
  );

  const head = document.createElement("span");
  head.className = "hh-bubble-head";

  const face = document.createElement("span");
  face.className = "hh-bubble-face";
  const photo = mediaUrl(h.image);
  if (photo) {
    const img = document.createElement("img");
    img.src = photo;
    img.alt = "";
    img.loading = "lazy";
    img.decoding = "async";
    img.onerror = () => {
      img.remove();
      face.innerHTML = BED_ICON;
    };
    face.append(img);
  } else {
    face.innerHTML = BED_ICON;
  }
  head.append(face);

  if (h.availableBeds != null) {
    const badge = document.createElement("span");
    badge.className = "hh-bubble-badge";
    badge.textContent = h.availableBeds > 0 ? String(h.availableBeds) : "Full";
    head.append(badge);
  }
  el.append(head);

  if (h.isFeatured) {
    const tag = document.createElement("span");
    tag.className = "hh-bubble-tag";
    tag.textContent = "Featured";
    el.append(tag);
  }

  const tail = document.createElement("span");
  tail.className = "hh-bubble-tail";
  el.append(tail);
  return el;
}

function clusterBubble(count: number) {
  const el = document.createElement("button");
  el.type = "button";
  el.className = "hh-bubble-cluster";
  el.style.setProperty("--hh-cluster-size", `${Math.min(64, 40 + Math.log2(count) * 6)}px`);
  el.textContent = String(count);
  el.setAttribute("aria-label", `${count} hostels here, zoom in`);
  return el;
}

/** Popup card: name, price, availability and a link that keeps client-side navigation. */
function popupCard(h: MapHostel, go: (href: string) => void) {
  const root = document.createElement("div");
  root.className = "hh-map-popup";
  const name = document.createElement("strong");
  name.textContent = h.name;
  const meta = document.createElement("span");
  meta.textContent = [`${formatPkr(h.pricePerBed)} / bed`, availabilityText(h.availableBeds)]
    .filter(Boolean)
    .join(" · ");
  const link = document.createElement("a");
  link.href = `/hostels/${h.id}`;
  link.textContent = "View details →";
  link.addEventListener("click", (e) => {
    e.preventDefault();
    go(link.pathname);
  });
  root.append(name, meta, link);
  return root;
}

export function HostelMap({
  hostels,
  center,
  userLocation,
  selectedHostelId,
  onSelectHostel,
}: {
  hostels: MapHostel[];
  center: { lat: number; lng: number };
  userLocation?: { lat: number; lng: number } | null;
  selectedHostelId?: number | null;
  onSelectHostel?: (id: number) => void;
}) {
  const router = useRouter();
  const frameRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const readyRef = useRef(false);
  const markersRef = useRef(new Map<string, Marker>());
  const popupRef = useRef<Popup | null>(null);
  const popupHostelRef = useRef<number | null>(null);
  const userMarkerRef = useRef<Marker | null>(null);
  const syncRef = useRef<() => void>(() => {});

  // Latest props for handlers created once at map setup (kept fresh after each render).
  const latest = useRef({ hostels, selectedHostelId, onSelectHostel, router });
  useEffect(() => {
    latest.current = { hostels, selectedHostelId, onSelectHostel, router };
  });

  // Create the map once.
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    configureMapWorker();
    const map = new MapLibreMap({
      container,
      style: MAP_STYLE_URL,
      center: [center.lng, center.lat],
      zoom: 12,
      scrollZoom: false, // the page scrolls; pinch / buttons / double-click zoom
      dragRotate: false,
      pitchWithRotate: false,
      touchPitch: false,
      attributionControl: { compact: true },
    });
    map.touchZoomRotate.disableRotation();
    map.addControl(new NavigationControl({ showCompass: false }), "bottom-right");
    // Fullscreen the whole frame (map + bubbles + popup), not just the canvas.
    map.addControl(new FullscreenControl({ container: frameRef.current ?? undefined }), "top-right");
    mapRef.current = map;
    const markers = markersRef.current;

    const openPopup = (hostel: MapHostel) => {
      latest.current.onSelectHostel?.(hostel.id);
      popupRef.current?.remove();
      popupHostelRef.current = hostel.id;
      // focusAfterOpen off: otherwise the link gets a focus ring on every mouse tap.
      popupRef.current = new Popup({
        // Pin is anchored at its tail tip, so lift the card above the photo circle.
        offset: {
          center: [0, -34],
          bottom: [0, -68],
          "bottom-left": [0, -68],
          "bottom-right": [0, -68],
          top: [0, 6],
          "top-left": [0, 6],
          "top-right": [0, 6],
          left: [30, -34],
          right: [-30, -34],
        },
        closeButton: false,
        focusAfterOpen: false,
        maxWidth: "240px",
        className: "hh-map-popup-shell",
      })
        .setLngLat([hostel.coordinates.lng, hostel.coordinates.lat])
        .setDOMContent(popupCard(hostel, (href) => latest.current.router.push(href)))
        .addTo(map);
    };

    // Group hostels by on-screen distance, then add/keep/remove one marker per
    // group. Runs after every move/zoom; markers follow the map in between.
    const syncMarkers = () => {
      const groups = groupByScreen(map, latest.current.hostels);
      const seen = new Set<string>();
      for (const group of groups) {
        const single = group.length === 1;
        const key = single ? `h${group[0].id}` : `c${group.map((h) => h.id).sort((a, b) => a - b).join("-")}`;
        seen.add(key);
        if (markers.has(key)) continue;

        let inner: HTMLElement;
        let at: [number, number];
        if (single) {
          const hostel = group[0];
          at = [hostel.coordinates.lng, hostel.coordinates.lat];
          inner = hostelBubble(hostel);
          if (hostel.id === latest.current.selectedHostelId) inner.classList.add("hh-bubble-selected");
          inner.addEventListener("click", (e) => {
            e.stopPropagation();
            openPopup(hostel);
          });
        } else {
          const bounds = new LngLatBounds();
          group.forEach((h) => bounds.extend([h.coordinates.lng, h.coordinates.lat]));
          const c = bounds.getCenter();
          at = [c.lng, c.lat];
          inner = clusterBubble(group.length);
          inner.addEventListener("click", (e) => {
            e.stopPropagation();
            map.fitBounds(bounds, { padding: 80, maxZoom: Math.max(map.getZoom() + 2, 15) });
          });
        }
        // MapLibre positions the marker element with its own transform, so all
        // our styling lives on an inner element, never on the wrapper.
        const wrapper = document.createElement("div");
        wrapper.append(inner);
        markers.set(
          key,
          new Marker({ element: wrapper, anchor: single ? "bottom" : "center" }).setLngLat(at).addTo(map),
        );
      }
      for (const [key, marker] of markers) {
        if (!seen.has(key)) {
          marker.remove();
          markers.delete(key);
        }
      }
      // The open card belongs to one hostel; once that hostel is folded into
      // a cluster it would point at the wrong bubble, so close it.
      if (popupHostelRef.current != null && !seen.has(`h${popupHostelRef.current}`)) {
        popupRef.current?.remove();
        popupHostelRef.current = null;
      }
    };
    syncRef.current = syncMarkers;

    map.on("load", () => {
      readyRef.current = true;
      fitTo(map, latest.current.hostels);
      syncMarkers();
    });
    map.on("style.load", () => applyMapTheme(map));
    map.on("moveend", syncMarkers);
    map.on("click", () => popupRef.current?.remove());

    const resize = new ResizeObserver(() => map.resize());
    resize.observe(container);

    return () => {
      resize.disconnect();
      popupRef.current?.remove();
      markers.forEach((m) => m.remove());
      markers.clear();
      readyRef.current = false;
      map.remove();
      mapRef.current = null;
    };
    // Created once; later prop changes are applied by the effects below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // New results: replace the data, drop old bubbles, frame the results.
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !readyRef.current) return;
    markersRef.current.forEach((m) => m.remove());
    markersRef.current.clear();
    popupRef.current?.remove();
    fitTo(map, hostels);
    // fitTo moves without animation; regroup now for the new results.
    syncRef.current();
  }, [hostels]);

  // Follow the requested centre (city change, "near me").
  useEffect(() => {
    const map = mapRef.current;
    if (!map || hostels.length >= 2) return;
    map.jumpTo({ center: [center.lng, center.lat] });
  }, [center.lat, center.lng, hostels.length]);

  // Highlight the selected hostel (list hover/click or bubble click).
  useEffect(() => {
    markersRef.current.forEach((marker, key) => {
      marker.getElement().firstElementChild?.classList.toggle("hh-bubble-selected", key === `h${selectedHostelId}`);
    });
  }, [selectedHostelId]);

  // "You are here" dot.
  useEffect(() => {
    const map = mapRef.current;
    userMarkerRef.current?.remove();
    userMarkerRef.current = null;
    if (!map || !userLocation) return;
    const wrapper = document.createElement("div");
    const dot = document.createElement("span");
    dot.className = "hh-map-you";
    dot.setAttribute("aria-label", "Your location");
    wrapper.append(dot);
    userMarkerRef.current = new Marker({ element: wrapper }).setLngLat([userLocation.lng, userLocation.lat]).addTo(map);
  }, [userLocation]);

  return (
    <div
      ref={frameRef}
      role="region"
      aria-label={`Map showing ${hostels.length} student hostel${hostels.length === 1 ? "" : "s"}`}
      className="hh-map-frame h-[min(55vh,420px)] min-h-[260px] sm:h-[360px] md:h-[400px] lg:h-[420px]"
      style={{ background: MAP_BACKGROUND }}
    >
      <div ref={containerRef} className="h-full w-full" />
    </div>
  );
}

/** Greedy screen-space clustering: fine for the tens of hostels a city has. */
function groupByScreen(map: MapLibreMap, hostels: MapHostel[]): MapHostel[][] {
  if (map.getZoom() >= MAX_CLUSTER_ZOOM) return hostels.map((h) => [h]);
  const groups: Array<{ x: number; y: number; members: MapHostel[] }> = [];
  for (const h of hostels) {
    const p = map.project([h.coordinates.lng, h.coordinates.lat]);
    const near = groups.find((g) => Math.hypot(g.x - p.x, g.y - p.y) < CLUSTER_PX);
    if (near) near.members.push(h);
    else groups.push({ x: p.x, y: p.y, members: [h] });
  }
  return groups.map((g) => g.members);
}

function fitTo(map: MapLibreMap, hostels: MapHostel[]) {
  if (hostels.length === 0) return;
  if (hostels.length === 1) {
    map.jumpTo({ center: [hostels[0].coordinates.lng, hostels[0].coordinates.lat], zoom: 14 });
    return;
  }
  const bounds = new LngLatBounds();
  hostels.forEach((h) => bounds.extend([h.coordinates.lng, h.coordinates.lat]));
  map.fitBounds(bounds, { padding: 56, maxZoom: 14, animate: false });
}
