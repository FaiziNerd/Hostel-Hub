"use client";

import { MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { HostelCard } from "@/lib/api";
import Link from "next/link";
import { useEffect } from "react";
import { formatPkr } from "@/lib/format";

const icon = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

function MapSync({ center }: { center: { lat: number; lng: number } }) {
  const map = useMap();

  useEffect(() => {
    map.setView([center.lat, center.lng], map.getZoom(), { animate: false });
  }, [map, center.lat, center.lng]);

  useEffect(() => {
    const el = map.getContainer();
    const ro = new ResizeObserver(() => {
      map.invalidateSize({ animate: false });
    });
    ro.observe(el);
    // Leaflet often mounts at 0 height on mobile — fix after paint
    requestAnimationFrame(() => map.invalidateSize({ animate: false }));
    return () => ro.disconnect();
  }, [map]);

  return null;
}

export function HostelMap({
  hostels,
  center,
}: {
  hostels: HostelCard[];
  center: { lat: number; lng: number };
}) {
  return (
    <div
      role="region"
      aria-label={`Map showing ${hostels.length} student hostel${hostels.length === 1 ? "" : "s"}`}
      className="hh-map-frame h-[min(42vh,320px)] sm:h-[380px] lg:h-[420px]"
    >
      <MapContainer
        center={[center.lat, center.lng]}
        zoom={12}
        scrollWheelZoom={false}
        dragging
        touchZoom
        doubleClickZoom
        style={{ height: "100%", width: "100%" }}
      >
        <MapSync center={center} />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          updateWhenIdle
          keepBuffer={2}
        />
        {hostels.map((h) => (
          <Marker key={h.id} position={[h.coordinates.lat, h.coordinates.lng]} icon={icon}>
            <Popup>
              <strong>{h.name}</strong>
              <br />
              {formatPkr(h.pricePerBed)}
              <br />
              <Link href={`/hostels/${h.id}`}>View</Link>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
