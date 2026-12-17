import type { Night } from "./types";

function utc(value: string | Date) {
  return new Date(value).toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");
}

function escapeText(value: string) {
  return value.replace(/\\/g, "\\\\").replace(/\r\n?|\n/g, "\\n").replace(/[,;]/g, "\\$&");
}

// RFC 5545 lines are limited to 75 octets, including the continuation space.
function fold(line: string) {
  const encoder = new TextEncoder();
  let bytes = 0;
  let output = "";
  for (const character of line) {
    const size = encoder.encode(character).length;
    if (bytes + size > 75) {
      output += "\r\n ";
      bytes = 1;
    }
    output += character;
    bytes += size;
  }
  return output;
}

export function calendarFile(night: Night, url: string, now = new Date()) {
  return [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Dance Tonight//Nights//EN",
    "BEGIN:VEVENT", `UID:${night.id}@dance-tonight.vercel.app`, `DTSTAMP:${utc(now)}`,
    `DTSTART:${utc(night.starts_at)}`, `DTEND:${utc(night.ends_at)}`,
    `SUMMARY:${night.isDemo ? "[Demo] " : ""}${escapeText(night.name)}`,
    `LOCATION:${escapeText([night.venue_name, night.address].join(", "))}`,
    `DESCRIPTION:${escapeText([night.status_note, night.description, url].filter(Boolean).join("\n"))}`,
    `URL:${url}`, "END:VEVENT", "END:VCALENDAR", "",
  ].map(fold).join("\r\n");
}
