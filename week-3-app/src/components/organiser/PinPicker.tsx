"use client";

// Small map where the organiser checks (and can drag) the pin for their venue.
import "leaflet/dist/leaflet.css";
import { useEffect } from "react";
import L from "leaflet";
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from "react-leaflet";
import { useLanguage } from "@/components/Language";
import { color } from "@/theme/tokens";

const pin = L.divIcon({
  className: "dt-pin",
  html: `<span style="display:block;width:22px;height:22px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);background:${color.action.primaryBg};border:3px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.3)"></span>`,
  iconSize: [22, 22],
  iconAnchor: [11, 22],
});

function Follow({ lat, lng }: { lat: number; lng: number }) {
  const map = useMap();
  useEffect(() => {
    map.setView([lat, lng], Math.max(map.getZoom(), 15));
  }, [lat, lng, map]);
  return null;
}

function ClickToMove({ onMove }: { onMove: (lat: number, lng: number) => void }) {
  const map = useMapEvents({
    click: (e) => onMove(e.latlng.lat, e.latlng.lng),
    keydown: (e) => {
      if (e.originalEvent.key !== "Enter" || e.originalEvent.target !== map.getContainer()) return;
      e.originalEvent.preventDefault();
      const centre = map.getCenter().wrap();
      onMove(centre.lat, centre.lng);
    },
  });
  return null;
}

export default function PinPicker({
  latitude,
  longitude,
  onMove,
}: {
  latitude: number;
  longitude: number;
  onMove: (lat: number, lng: number) => void;
}) {
  const { locale } = useLanguage();
  const es = locale === "es";
  return (
    <MapContainer center={[latitude, longitude]} zoom={15} scrollWheelZoom={false} style={{ width: "100%", height: "100%" }}>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <Follow lat={latitude} lng={longitude} />
      <ClickToMove onMove={onMove} />
      <Marker
        position={[latitude, longitude]}
        icon={pin}
        draggable
        title={es ? "Marcador del local. Arrástralo o toca el mapa para moverlo." : "Venue pin. Drag it, or tap the map, to move it."}
        alt={es ? "Marcador del local" : "Venue pin"}
        eventHandlers={{
          dragend: (e) => {
            const ll = (e.target as L.Marker).getLatLng();
            onMove(ll.lat, ll.lng);
          },
        }}
      />
    </MapContainer>
  );
}
