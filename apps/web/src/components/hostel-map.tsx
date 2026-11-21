"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  LngLatBounds,
  MapLibreMap,
  Marker,
  NavigationControl,
  Popup,
  type GeoJSONSource,
} from "maplibre-gl";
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

const SOURCE = "hostels";
const BED_ICON =
  '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 4v16"/><path d="M2 8h18a2 2 0 0 1 2 2v10"/><path d="M2 17h20"/><path d="M6 8v9"/></svg>';

/** Builds the DOM for one hostel bubble. Text goes in via textContent, never HTML. */
function hostelBubble(h: MapHostel) {
  const status = availability(h.availableBeds);
  const el = document.createElement("button");
  el.type = "button";
  el.className = `hh-bubble hh-bubble-${status}${h.isFeatured ? " hh-bubble-featured" : ""}`;
  el.setAttribute(
    "aria-label",
    [h.name, availabilityText(h.availableBeds), `${formatPkr(h.pricePerBed)} per bed`].filter(Boolean).join(", "),
  );

  if (h.isFeatured) {
    // Circular "FEATURED" text riding around the ring, like pkevnts.
    const ring = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    ring.setAttribute("viewBox", "0 0 100 100");
    ring.setAttribute("class", "hh-bubble-text");
    ring.setAttribute("aria-hidden", "true");
    ring.innerHTML =
      '<defs><path id="hh-ring" d="M50,50 m-41,0 a41,41 0 1,1 82,0 a41,41 0 1,1 -82,0"/></defs>' +
      '<text><textPath href="#hh-ring">FEATURED • FEATURED • FEATURED •</textPath></text>';
    el.append(ring);
  }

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
  el.append(face);

  if (h.availableBeds != null) {
    const badge = document.createElement("span");
    badge.className = "hh-bubble-badge";
    badge.textContent = h.availableBeds > 0 ? String(h.availableBeds) : "Full";
    el.append(badge);
  }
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
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const readyRef = useRef(false);
  const markersRef = useRef(new Map<string, Marker>());
  const popupRef = useRef<Popup | null>(null);
  const userMarkerRef = useRef<Marker | null>(null);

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
    mapRef.current = map;
    const markers = markersRef.current;

    const syncMarkers = () => {
      if (!map.getSource(SOURCE) || !map.isSourceLoaded(SOURCE)) return;
      const seen = new Set<string>();
      for (const feature of map.querySourceFeatures(SOURCE)) {
        const props = feature.properties ?? {};
        const coords = (feature.geometry as GeoJSON.Point).coordinates as [number, number];
        const key = props.cluster ? `c${props.cluster_id}` : `h${props.id}`;
        if (seen.has(key)) continue; // features repeat across tile edges
        seen.add(key);
        if (markers.has(key)) continue;

        let el: HTMLElement;
        if (props.cluster) {
          el = clusterBubble(props.point_count as number);
          const clusterId = props.cluster_id as number;
          el.addEventListener("click", async () => {
            const zoom = await (map.getSource(SOURCE) as GeoJSONSource).getClusterExpansionZoom(clusterId);
            map.easeTo({ center: coords, zoom: zoom + 0.5 });
          });
        } else {
          const hostel = latest.current.hostels.find((h) => h.id === props.id);
          if (!hostel) continue;
          el = hostelBubble(hostel);
          if (hostel.id === latest.current.selectedHostelId) el.classList.add("hh-bubble-selected");
          el.addEventListener("click", (e) => {
            e.stopPropagation();
            latest.current.onSelectHostel?.(hostel.id);
            popupRef.current?.remove();
            popupRef.current = new Popup({ offset: 30, closeButton: false, maxWidth: "240px", className: "hh-map-popup-shell" })
              .setLngLat([hostel.coordinates.lng, hostel.coordinates.lat])
              .setDOMContent(popupCard(hostel, (href) => latest.current.router.push(href)))
              .addTo(map);
          });
        }
        el.dataset.key = key;
        markers.set(key, new Marker({ element: el }).setLngLat(coords).addTo(map));
      }
      for (const [key, marker] of markers) {
        if (!seen.has(key)) {
          marker.remove();
          markers.delete(key);
        }
      }
    };

    map.on("style.load", () => {
      applyMapTheme(map);
      map.addSource(SOURCE, {
        type: "geojson",
        data: toGeoJSON(latest.current.hostels),
        cluster: true,
        clusterRadius: 52,
        clusterMaxZoom: 15,
      });
      // Invisible layer: makes the source load tiles so we can read clusters,
      // while the visible bubbles are HTML markers.
      map.addLayer({ id: `${SOURCE}-hit`, type: "circle", source: SOURCE, paint: { "circle-opacity": 0, "circle-radius": 1 } });
      readyRef.current = true;
      fitTo(map, latest.current.hostels);
    });
    map.on("render", syncMarkers);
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
    (map.getSource(SOURCE) as GeoJSONSource | undefined)?.setData(toGeoJSON(hostels));
    fitTo(map, hostels);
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
      marker.getElement().classList.toggle("hh-bubble-selected", key === `h${selectedHostelId}`);
    });
  }, [selectedHostelId]);

  // "You are here" dot.
  useEffect(() => {
    const map = mapRef.current;
    userMarkerRef.current?.remove();
    userMarkerRef.current = null;
    if (!map || !userLocation) return;
    const dot = document.createElement("span");
    dot.className = "hh-map-you";
    dot.setAttribute("aria-label", "Your location");
    userMarkerRef.current = new Marker({ element: dot }).setLngLat([userLocation.lng, userLocation.lat]).addTo(map);
  }, [userLocation]);

  return (
    <div
      role="region"
      aria-label={`Map showing ${hostels.length} student hostel${hostels.length === 1 ? "" : "s"}`}
      className="hh-map-frame h-[min(55vh,420px)] min-h-[260px] sm:h-[360px] md:h-[400px] lg:h-[420px]"
      style={{ background: MAP_BACKGROUND }}
    >
      <div ref={containerRef} className="h-full w-full" />
    </div>
  );
}

function toGeoJSON(hostels: MapHostel[]): GeoJSON.FeatureCollection<GeoJSON.Point> {
  return {
    type: "FeatureCollection",
    features: hostels.map((h) => ({
      type: "Feature",
      properties: { id: h.id },
      geometry: { type: "Point", coordinates: [h.coordinates.lng, h.coordinates.lat] },
    })),
  };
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
