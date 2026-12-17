import type { Night } from "@/lib/nights/types";
import { useLanguage } from "@/components/Language";
import "./demoFlyer.css";

const special: Record<string, string> = {
  "Christmas Community Social": "floor-6",
  "Easter Dance Picnic": "floor-7",
  "Summer Solstice in the Park": "social",
  "Dance for a Cause": "floor-8",
};
const photos: Record<string, number[]> = {
  salsa: [0, 5, 4], bachata: [4, 0, 3], kizomba: [1, 3, 4],
  cha_cha: [2, 5, 0], reggaeton: [3, 5, 8],
};

export function DemoFlyer({ night }: { night: Night }) {
  const { locale } = useLanguage();
  const hash = Array.from(night.id).reduce((sum, char) => sum + char.charCodeAt(0), 0);
  const choices = photos[night.styles[0]] ?? [0, 1, 2];
  const image = special[night.name] ?? `floor-${choices[hash % choices.length]}`;
  const date = new Date(night.starts_at).toLocaleDateString(locale === "es" ? "es-ES" : "en-GB", {
    day: "numeric", month: "short", weekday: "short", timeZone: "Europe/London",
  });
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
