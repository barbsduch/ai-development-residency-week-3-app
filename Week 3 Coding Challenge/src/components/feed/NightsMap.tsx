"use client";

// Map of nights. Free OpenStreetMap tiles through Leaflet (no key needed).
// Loaded only in the browser (see NightsMapLazy) because Leaflet needs `window`.
import "leaflet/dist/leaflet.css";
import { useEffect, useMemo } from "react";
import L from "leaflet";
import { MapContainer, Marker, TileLayer, useMap } from "react-leaflet";
import { CITY_CENTRES, priceLabel, timeRange } from "@/lib/nights/format";
import type { Night, Place } from "@/lib/nights/types";
import { color } from "@/theme/tokens";

function pinIcon(night: Night, selected: boolean) {
  const cancelled = night.status === "cancelled";
  const bg = selected ? color.text.primary : color.surface.canvas;
  const fg = selected ? color.surface.canvas : color.text.primary;
  const label = cancelled ? "Cancelled" : priceLabel(night);
  return L.divIcon({
    className: "dt-pin",
    html: `<span style="display:inline-block;padding:6px 10px;border-radius:9999px;background:${bg};color:${fg};border:1px solid ${color.border.control};font:600 14px/1.2 var(--font-inter),system-ui,sans-serif;white-space:nowrap;box-shadow:0 2px 6px rgba(0,0,0,.18);${cancelled ? "text-decoration:line-through;" : ""}">${label}</span>`,
    iconSize: undefined,
    iconAnchor: [24, 16],
  });
}

function FitToNights({ nights, place }: { nights: Night[]; place: Place | null }) {
  const map = useMap();
  const key = nights.map((n) => n.id).join(",");
  useEffect(() => {
    if (nights.length === 0) {
      const c = place?.kind === "city" ? CITY_CENTRES[place.city] : place?.kind === "near" ? place : CITY_CENTRES.edinburgh;
      map.setView([c.latitude, c.longitude], place ? 12 : 6);
      return;
    }
    const bounds = L.latLngBounds(nights.map((n) => [n.latitude, n.longitude] as [number, number]));
    map.fitBounds(bounds, { padding: [48, 48], maxZoom: 14 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, map]);
  return null;
}

/** Keeps Leaflet's size right when the map's box changes (list/map toggle, resize). */
function KeepSized() {
  const map = useMap();
  useEffect(() => {
    const el = map.getContainer();
    const ro = new ResizeObserver(() => map.invalidateSize());
    ro.observe(el);
    return () => ro.disconnect();
  }, [map]);
  return null;
}

export default function NightsMap({
  nights,
  place,
  selectedId,
  onSelect,
}: {
  nights: Night[];
  place: Place | null;
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  const start = useMemo(() => CITY_CENTRES.edinburgh, []);
  return (
    <MapContainer
      center={[start.latitude, start.longitude]}
      zoom={12}
      scrollWheelZoom={false}
      style={{ width: "100%", height: "100%" }}
      attributionControl
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <FitToNights nights={nights} place={place} />
      <KeepSized />
      {nights.map((n) => (
        <Marker
          key={n.id}
          position={[n.latitude, n.longitude]}
          icon={pinIcon(n, n.id === selectedId)}
          title={`${n.name}, ${timeRange(n)}, ${priceLabel(n)}`}
          alt={`${n.name}, ${timeRange(n)}, ${priceLabel(n)}`}
          zIndexOffset={n.id === selectedId ? 1000 : 0}
          eventHandlers={{ click: () => onSelect(n.id) }}
        />
      ))}
    </MapContainer>
  );
}
