"use client";

// Map of nights. Free OpenFreeMap vector tiles drawn by MapLibre inside Leaflet (no key needed).
// Loaded only in the browser (see NightsMapLazy) because Leaflet needs `window`.
//
// How it works:
// - Each night is a price pin. Tap or press Enter on a pin to select it.
// - Tapping empty map clears the selection.
// - A selected pin turns dark and comes to the front; the map pans to it if it is off screen.
// - "Show all" fits every pin in view. With "near me", a blue dot marks where you are.
import "leaflet/dist/leaflet.css";
import "maplibre-gl/dist/maplibre-gl.css";
import "@maplibre/maplibre-gl-leaflet";
import { setWorkerUrl } from "maplibre-gl";

// The worker file is copied to /public by scripts/copy-maplibre-worker.mjs.
setWorkerUrl("/maplibre/maplibre-gl-worker.mjs");
import { useLanguage } from "@/components/Language";
import { groupMarkers } from "@/lib/nights/markers";
import { useEffect, useState } from "react";
import L from "leaflet";
import { CircleMarker, MapContainer, Marker, useMap, useMapEvents } from "react-leaflet";
import { CITY_CENTRES, priceLabel, whenLabel } from "@/lib/nights/format";
import type { Night, Place } from "@/lib/nights/types";

/**
 * Pins, Airbnb style: a white price pill for one night, a brand-purple pill with
 * a count for several. The chosen pin turns ink and grows. A small tail points
 * at the exact venue. Styling lives in globals.css (.dt-pin).
 */
function pinIcon(label: string, selected: boolean, cancelled: boolean, group: boolean) {
  const kind = selected ? "is-selected" : group ? "is-group" : "";
  return L.divIcon({
    className: "dt-pin-wrap",
    html: `<span class="dt-pin ${kind}${cancelled ? " is-cancelled" : ""}">${label}</span>`,
    iconSize: undefined,
    iconAnchor: [0, 0],
  });
}

/**
 * Sharp vector base map from OpenFreeMap (free, no key, no limits), drawn by
 * MapLibre inside Leaflet. Crisp on every screen; light or dark to match the site.
 */
function VectorBaseMap({ dark }: { dark: boolean }) {
  const map = useMap();
  useEffect(() => {
    const layer = (L as unknown as { maplibreGL: (o: { style: string; attribution: string }) => L.Layer }).maplibreGL({
      style: `https://tiles.openfreemap.org/styles/${dark ? "dark" : "positron"}`,
      attribution: '<a href="https://openfreemap.org" target="_blank" rel="noopener">OpenFreeMap</a> &copy; <a href="https://www.openmaptiles.org/" target="_blank" rel="noopener">OpenMapTiles</a> &copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>',
    });
    layer.addTo(map);
    return () => { layer.remove(); };
  }, [map, dark]);
  return null;
}

/** Follows the site's light or dark theme. */
function useDarkMap() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const html = document.documentElement;
    const read = () => setDark(html.classList.contains("dark"));
    read();
    const mo = new MutationObserver(read);
    mo.observe(html, { attributes: true, attributeFilter: ["class"] });
    return () => mo.disconnect();
  }, []);
  return dark;
}

/** Tells the page which area the map shows, so the list can follow it. */
function WatchBounds({ onBounds }: { onBounds: (b: L.LatLngBounds) => void }) {
  const map = useMap();
  useMapEvents({ moveend: () => onBounds(map.getBounds()) });
  useEffect(() => {
    const id = window.setTimeout(() => onBounds(map.getBounds()), 400);
    return () => window.clearTimeout(id);
  }, [map, onBounds]);
  return null;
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
  onBounds,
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
  /** Called with the visible area after every pan or zoom. */
  onBounds?: (b: L.LatLngBounds) => void;
}) {
  const start = CITY_CENTRES.edinburgh;
  const dark = useDarkMap();
  const selected = nights.find((n) => n.id === selectedId) ?? null;
  return (
    <MapContainer
      center={[start.latitude, start.longitude]}
      zoom={12}
      scrollWheelZoom={false}
      style={{ width: "100%", height: "100%" }}
      attributionControl
    >
      <VectorBaseMap dark={dark} />
      {onBounds ? <WatchBounds onBounds={onBounds} /> : null}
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
    const nightsWord = locale === "es" ? "eventos" : "nights";
    const label = multiple
      ? split ? `${events.length} ${nightsWord}` : `${t(priceLabel(first))} · ${events.length}`
      : cancelled ? t("Cancelled") : t(priceLabel(first));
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
        icon={pinIcon(label, highlighted, cancelled, multiple && split)}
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
