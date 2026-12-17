import type { Night } from "@/lib/nights/types";
import { useLanguage } from "@/components/Language";
import "./demoFlyer.css";

const special: Record<string, string> = {
  "Café Bachata": "cafe",
  "Salsa by Starlight": "starlight",
  "Brass & Clave": "brass",
  "Midnight Semba": "semba",
  "Neon Rueda": "neon",
  "First Steps Club": "steps",
  "Salsa on Vinyl": "vinyl",
  "Afro House Lab": "house",
  "Winter Lights": "winter",
  "Midnight Gold": "gold",
  "Christmas Community Social": "floor-6",
  "Easter Dance Picnic": "floor-7",
  "Summer Solstice in the Park": "social",
  "Dance for a Cause": "floor-8",
};
const photos: Record<string, string[]> = {
  salsa: ["floor-0", "brass", "floor-5", "vinyl", "neon", "starlight"],
  bachata: ["floor-4", "cafe", "floor-0", "floor-3", "steps"],
  kizomba: ["floor-1", "floor-3", "semba", "floor-4", "parquet"],
  cha_cha: ["floor-2", "steps", "floor-5", "parquet", "floor-0"],
  reggaeton: ["floor-3", "house", "floor-5", "solo", "floor-8"],
};
const dates = {
  en: new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", weekday: "short", timeZone: "Europe/London" }),
  es: new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "short", weekday: "short", timeZone: "Europe/London" }),
};

/** A photo that suits the night's main dance, so no night is ever shown without a picture. */
export function flyerPhoto(night: Pick<Night, "id" | "name" | "styles">) {
  const hash = Array.from(night.id).reduce((sum, char) => sum + char.charCodeAt(0), 0);
  const choices = photos[night.styles[0]] ?? ["floor-0", "solo", "parquet"];
  return `/flyers/${special[night.name] ?? choices[hash % choices.length]}.webp`;
}

export function DemoFlyer({ night }: { night: Night }) {
  const { locale } = useLanguage();
  const hash = Array.from(night.id).reduce((sum, char) => sum + char.charCodeAt(0), 0);
  const image = flyerPhoto(night).slice("/flyers/".length, -".webp".length);
  const date = dates[locale].format(new Date(night.starts_at));
  return (
    <div className={`dt-flyer variant-${hash % 4}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img alt="" loading="lazy" decoding="async" src={`/flyers/${image}.webp`} />
      <div className="dt-flyer-copy">
        <span>{night.city} · {date}</span>
        <strong>{night.name}</strong>
        <small>{night.organiser_name}</small>
      </div>
    </div>
  );
}
