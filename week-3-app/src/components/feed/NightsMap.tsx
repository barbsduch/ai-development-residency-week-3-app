"use client";

// Map of nights. Free OpenStreetMap tiles through Leaflet (no key needed).
// Loaded only in the browser (see NightsMapLazy) because Leaflet needs `window`.
//
// How it works:
// - Each night is a price pin. Tap or press Enter on a pin to select it.
// - Tapping empty map clears the selection.
// - A selected pin turns dark and comes to the front; the map pans to it if it is off screen.
// - "Show all" fits every pin in view. With "near me", a blue dot marks where you are.
import "leaflet/dist/leaflet.css";
import { useLanguage } from "@/components/Language";
import { groupMarkers } from "@/lib/nights/markers";
import { useEffect, useState } from "react";
import L from "leaflet";
import { CircleMarker, MapContainer, Marker, TileLayer, useMap, useMapEvents } from "react-leaflet";
import { CITY_CENTRES, priceLabel, whenLabel } from "@/lib/nights/format";
import type { Night, Place } from "@/lib/nights/types";
import { color } from "@/theme/tokens";

function pinIcon(label: string, selected: boolean, cancelled: boolean) {
  const bg = selected ? color.text.primary : color.surface.canvas;
  const fg = selected ? color.surface.canvas : color.text.primary;
  const scale = selected ? "transform:scale(1.12);" : "";
  return L.divIcon({
    className: "dt-pin",
    html: `<span style="display:inline-block;padding:6px 10px;border-radius:9999px;background:${bg};color:${fg};border:1px solid ${selected ? color.text.primary : color.border.control};font:600 14px/1.2 var(--font-inter),system-ui,sans-serif;white-space:nowrap;box-shadow:0 2px 6px rgba(0,0,0,.18);${scale}${cancelled ? "text-decoration:line-through;" : ""}">${label}</span>`,
    iconSize: undefined,
    iconAnchor: [24, 16],
  });
}

function fit(map: L.Map, nights: Night[], place: Place | null) {
  if (nights.length === 0) {
    const c = place?.kind === "city" ? CITY_CENTRES[place.city] : place?.kind === "near" ? place : CITY_CENTRES.edinburgh;
    map.setView([c.latitude, c.longitude], place ? 12 : 6);
    return;
  }
  const points = nights.map((n) => [n.latitude, n.longitude] as [number, number]);
  if (place?.kind === "near") points.push([place.latitude, place.longitude]);
  map.fitBounds(L.latLngBounds(points), { padding: [56, 56], maxZoom: 14 });
}

/** Fits all pins when the list of nights changes, or when "Show all" is pressed. */
function FitToNights({ nights, place, fitSignal }: { nights: Night[]; place: Place | null; fitSignal: number }) {
  const map = useMap();
  const key = nights.map((n) => `${n.id}:${n.latitude},${n.longitude}`).join("|");
  useEffect(() => {
    fit(map, nights, place);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, map, place, fitSignal]);
  return null;
}

/**
 * Centres the selected pin in the part of the map the preview card does not cover:
 * the card sits at the bottom on phones and tablets, at the top on desktop.
 */
function PanToSelected({ night }: { night: Night | null }) {
  const map = useMap();
  useEffect(() => {
    if (!night) return;
    const h = map.getSize().y;
    const cardOnTop = window.matchMedia("(min-width: 1200px)").matches;
    const shift = cardOnTop ? -h * 0.2 : h * 0.22; // move the view so the pin sits above (or below) the card
    const point = map.project([night.latitude, night.longitude], map.getZoom()).add([0, shift]);
    map.panTo(map.unproject(point, map.getZoom()));
  }, [night, map]);
  return null;
}

function ClickEmptyToClear({ onClear }: { onClear: () => void }) {
  useMapEvents({ click: onClear });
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
  hoverId,
  onSelect,
  fitSignal = 0,
  interactive = true,
}: {
  nights: Night[];
  place: Place | null;
  selectedId: string | null;
  hoverId?: string | null;
  onSelect: (id: string | null) => void;
  /** Change this number to fit every pin in view again. */
  fitSignal?: number;
  /** false = a fixed map (night details page). */
  interactive?: boolean;
}) {
  const start = CITY_CENTRES.edinburgh;
  const selected = nights.find((n) => n.id === selectedId) ?? null;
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
      <FitToNights nights={nights} place={place} fitSignal={fitSignal} />
      <KeepSized />
      {interactive ? (
        <>
          <PanToSelected night={selected} />
          <ClickEmptyToClear onClear={() => onSelect(null)} />
        </>
      ) : null}
      {place?.kind === "near" ? (
        <CircleMarker
          center={[place.latitude, place.longitude]}
          radius={8}
          pathOptions={{ color: "#fff", weight: 3, fillColor: "#1A73E8", fillOpacity: 1 }}
          interactive={false}
        />
      ) : null}
      <Pins nights={nights} selectedId={selectedId} hoverId={hoverId} onSelect={onSelect} interactive={interactive} />
    </MapContainer>
  );
}

function Pins({ nights, selectedId, hoverId, onSelect, interactive }: {
  nights: Night[]; selectedId: string | null; hoverId?: string | null; onSelect: (id: string) => void; interactive: boolean;
}) {
  const { t, locale } = useLanguage();
  const map = useMap();
  const [zoom, setZoom] = useState(map.getZoom());
  useMapEvents({ zoomend: () => setZoom(map.getZoom()) });
  const groups = groupMarkers(nights, n => map.project([n.latitude, n.longitude], zoom));
  return groups.map(events => {
    const index = events.findIndex(n => n.id === selectedId);
    const highlighted = index >= 0 || (!selectedId && events.some(n => n.id === hoverId));
    const first = events[0];
    const multiple = events.length > 1;
    const split = events.some(n => n.latitude !== first.latitude || n.longitude !== first.longitude);
    const cancelled = !multiple && first.status === "cancelled";
    const label = multiple ? String(events.length) : cancelled ? t("Cancelled") : t(priceLabel(first));
    const title = multiple
      ? `${label} ${locale === "es" ? "eventos" : "events"} · ${split ? t("Map") : first.venue_name}`
      : `${first.name}, ${whenLabel(first, new Date(), locale)}, ${label}`;
    function select() {
      if (split && zoom < map.getMaxZoom()) {
        const bounds = L.latLngBounds(events.map(n => [n.latitude, n.longitude] as [number, number]));
        map.setView(bounds.getCenter(), Math.min(map.getMaxZoom(), Math.max(zoom + 1, map.getBoundsZoom(bounds, false, L.point(110, 110)))));
      } else {
        // Repeated taps cycle through nights at exactly the same venue.
        onSelect(events[(index + 1) % events.length].id);
      }
    }
    return (
      <Marker
        key={events.map(n => n.id).join(",")}
        position={[first.latitude, first.longitude]}
        icon={pinIcon(label, highlighted, cancelled)}
        title={title}
        alt={title}
        keyboard={interactive}
        interactive={interactive}
        zIndexOffset={highlighted ? 1000 : 0}
        eventHandlers={{ click: select }}
      />
    );
  });
}
