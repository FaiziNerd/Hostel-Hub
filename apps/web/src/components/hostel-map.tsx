"use client";

import { MapContainer, Marker, Popup, TileLayer } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { HostelCard } from "@/lib/api";
import Link from "next/link";

const icon = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

export function HostelMap({
  hostels,
  center,
}: {
  hostels: HostelCard[];
  center: { lat: number; lng: number };
}) {
  return (
    <div className="h-[420px] overflow-hidden rounded-2xl ring-1 ring-black/10">
      <MapContainer
        center={[center.lat, center.lng]}
        zoom={12}
        scrollWheelZoom={false}
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {hostels.map((h) => (
          <Marker key={h.id} position={[h.coordinates.lat, h.coordinates.lng]} icon={icon}>
            <Popup>
              <strong>{h.name}</strong>
              <br />
              Rs {h.pricePerBed.toLocaleString()}
              <br />
              <Link href={`/hostels/${h.id}`}>View</Link>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
