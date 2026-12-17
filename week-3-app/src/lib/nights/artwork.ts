// The organiser's own upload always wins. Only match the original demo listings.
const posters = new Map([
  ["edinburgh/Free Rueda in the Park", "rueda"],
  ["edinburgh/Latin Mix Party", "mix"],
  ["glasgow/Afro-Cuban Rumba Workshop & Social", "rumba"],
  ["manchester/Kizomba Lounge", "lounge"],
  ["manchester/Reggaeton & Merengue Party", "party"],
  ["manchester/Cha-cha & Salsa Brunch", "brunch"],
]);

export function artwork(night: { city: string; name: string; image_url: string | null; isDemo?: boolean }) {
  const poster = night.isDemo && posters.get(`${night.city}/${night.name}`);
  return night.image_url || (poster ? `/flyers/${poster}.webp` : null);
}
