"use client";

import { useEffect, useRef } from "react";
import { MapLibreMap, Marker, NavigationControl } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { applyMapTheme, configureMapWorker, MAP_BACKGROUND, MAP_STYLE_URL } from "@/lib/map-theme";

/** Owner form: tap the map or drag the pin to set the hostel's exact location. */
export function MapPinPicker({
  latitude,
  longitude,
  onChange,
  defaultCenter,
}: {
  latitude: number;
  longitude: number;
  onChange: (lat: number, lng: number) => void;
  defaultCenter?: { lat: number; lng: number };
}) {
  const lat = Number.isFinite(latitude) ? latitude : defaultCenter?.lat ?? 30.3753;
  const lng = Number.isFinite(longitude) ? longitude : defaultCenter?.lng ?? 69.3451;

  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const pinRef = useRef<Marker | null>(null);
  const onChangeRef = useRef(onChange);
  useEffect(() => {
    onChangeRef.current = onChange;
  });

  // Create the map and the draggable pin once.
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    configureMapWorker();
    const map = new MapLibreMap({
      container,
      style: MAP_STYLE_URL,
      center: [lng, lat],
      zoom: 14,
      scrollZoom: false,
      dragRotate: false,
      pitchWithRotate: false,
      touchPitch: false,
      attributionControl: { compact: true },
    });
    map.touchZoomRotate.disableRotation();
    map.addControl(new NavigationControl({ showCompass: false }), "bottom-right");
    map.on("style.load", () => applyMapTheme(map));

    // MapLibre owns the wrapper's transform (positioning); the pin's own
    // rotate() lives on the inner element so the two never fight.
    const el = document.createElement("div");
    const shape = document.createElement("span");
    shape.className = "hh-drop-pin";
    shape.setAttribute("aria-hidden", "true");
    el.append(shape);
    const pin = new Marker({ element: el, anchor: "bottom", draggable: true }).setLngLat([lng, lat]).addTo(map);
    pin.on("dragend", () => {
      const p = pin.getLngLat();
      onChangeRef.current(p.lat, p.lng);
    });
    map.on("click", (e) => onChangeRef.current(e.lngLat.lat, e.lngLat.lng));

    mapRef.current = map;
    pinRef.current = pin;
    const resize = new ResizeObserver(() => map.resize());
    resize.observe(container);
    return () => {
      resize.disconnect();
      map.remove();
      mapRef.current = null;
      pinRef.current = null;
    };
    // Created once; position updates are handled below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep the pin on the form's coordinates; pan if it leaves the view
  // (e.g. the owner switched city or typed new coordinates).
  useEffect(() => {
    const map = mapRef.current;
    const pin = pinRef.current;
    if (!map || !pin) return;
    pin.setLngLat([lng, lat]);
    if (!map.getBounds().contains([lng, lat])) map.easeTo({ center: [lng, lat] });
  }, [lat, lng]);

  return (
    <div
      className="hh-map-frame h-[min(40vh,280px)] min-h-[240px] w-full sm:h-[min(50vh,360px)]"
      role="region"
      aria-label="Choose the hostel location on the map"
      style={{ background: MAP_BACKGROUND }}
    >
      <div ref={containerRef} className="h-full w-full" />
    </div>
  );
}
