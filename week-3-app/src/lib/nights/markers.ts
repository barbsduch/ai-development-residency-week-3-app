import type { Night } from "./types";

// Work in screen pixels so nearby venues separate naturally as the map zooms.
export function groupMarkers(nights: Night[], project: (night: Night) => { x: number; y: number }) {
  const groups: { x: number; y: number; events: Night[] }[] = [];
  for (const night of nights) {
    const { x, y } = project(night);
    const group = groups.find(g => Math.abs(x - g.x) < 70 && Math.abs(y - g.y) < 40);
    if (group) group.events.push(night);
    else groups.push({ x, y, events: [night] });
  }
  return groups.map(group => group.events);
}
