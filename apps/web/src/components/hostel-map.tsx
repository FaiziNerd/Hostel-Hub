"use client";

import { CircleMarker, MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { HostelCard } from "@/lib/api";
import Link from "next/link";
import { useEffect } from "react";
import { formatPkr } from "@/lib/format";

type MapHostel = Pick<HostelCard, "id" | "name" | "pricePerBed" | "coordinates">;

const markerIcon = (selected: boolean) =>
  L.divIcon({
    className: "",
    html: `<span class="hh-leaflet-pin${selected ? " hh-leaflet-pin-selected" : ""}" aria-hidden="true"></span>`,
    iconSize: [34, 42],
    iconAnchor: [17, 40],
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

function FitResults({ hostels }: { hostels: MapHostel[] }) {
  const map = useMap();
  useEffect(() => {
    if (hostels.length < 2) return;
    const bounds = L.latLngBounds(hostels.map((h) => [h.coordinates.lat, h.coordinates.lng]));
    map.fitBounds(bounds, { padding: [36, 36], maxZoom: 14, animate: false });
  }, [hostels, map]);
  return null;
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
  return (
    <div
      role="region"
      aria-label={`Map showing ${hostels.length} student hostel${hostels.length === 1 ? "" : "s"}`}
      className="hh-map-frame h-[min(55vh,420px)] min-h-[260px] sm:h-[360px] md:h-[400px] lg:h-[420px]"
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
        <FitResults hostels={hostels} />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          updateWhenIdle
          keepBuffer={2}
        />
        {userLocation && (
          <CircleMarker
            center={[userLocation.lat, userLocation.lng]}
            radius={8}
            pathOptions={{ color: "#ffffff", weight: 3, fillColor: "#17714a", fillOpacity: 1 }}
          >
            <Popup>Your location</Popup>
          </CircleMarker>
        )}
        {hostels.map((h) => (
          <Marker
            key={h.id}
            position={[h.coordinates.lat, h.coordinates.lng]}
            icon={markerIcon(selectedHostelId === h.id)}
            eventHandlers={{ click: () => onSelectHostel?.(h.id) }}
            zIndexOffset={selectedHostelId === h.id ? 500 : 0}
          >
            <Popup>
              <div className="min-w-40">
                <strong className="block text-sm">{h.name}</strong>
                <span className="mt-1 block text-xs">{formatPkr(h.pricePerBed)} per bed / month</span>
                <Link href={`/hostels/${h.id}`} className="mt-3 inline-flex font-semibold">View details</Link>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
