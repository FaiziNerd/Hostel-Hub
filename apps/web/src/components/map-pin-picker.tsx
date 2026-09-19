"use client";

import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useEffect } from "react";

const icon = L.divIcon({
  className: "",
  html: '<span class="hh-leaflet-pin hh-leaflet-pin-selected" aria-hidden="true"></span>',
  iconSize: [34, 42],
  iconAnchor: [17, 40],
});

function ClickToPin({ onPick }: { onPick: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      onPick(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

function MapResize() {
  const map = useMap();
  useEffect(() => {
    const container = map.getContainer();
    const observer = new ResizeObserver(() => map.invalidateSize({ animate: false }));
    observer.observe(container);
    requestAnimationFrame(() => map.invalidateSize({ animate: false }));
    return () => observer.disconnect();
  }, [map]);
  return null;
}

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

  return (
    <div className="hh-map-frame h-[min(40vh,280px)] min-h-[240px] w-full sm:h-[min(50vh,360px)]" role="region" aria-label="Choose the hostel location on the map">
      <MapContainer
        center={[lat, lng]}
        zoom={13}
        scrollWheelZoom={false}
        dragging
        touchZoom
        doubleClickZoom
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <ClickToPin onPick={onChange} />
        <MapResize />
        <Marker
          position={[lat, lng]}
          icon={icon}
          draggable
          eventHandlers={{
            dragend: (e) => {
              const m = e.target as L.Marker;
              const p = m.getLatLng();
              onChange(p.lat, p.lng);
            },
          }}
        />
      </MapContainer>
    </div>
  );
}
