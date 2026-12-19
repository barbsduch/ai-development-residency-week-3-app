"use client";

import Avatar from "@mui/material/Avatar";
import AvatarGroup from "@mui/material/AvatarGroup";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import { useLanguage } from "@/components/Language";
import { color } from "@/theme/tokens";

// Colour pairs that pass 4.5:1 contrast (white text on each).
const TONES = ["#6028cf", "#0f6332", "#a3264d", "#1f4fa8", "#8a4a00", "#5b3a8c"];
const LETTERS = "ABCDEFGHJKLMNOPRSTVWY";

/** Stable made-up initials for demo nights: no real person's details are shown. */
function demoInitials(seed: string, count: number) {
  let h = Array.from(seed).reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  return Array.from({ length: count }, () => {
    h = (h * 1103515245 + 12345) >>> 0;
    const a = LETTERS[h % LETTERS.length];
    const b = LETTERS[(h >>> 8) % LETTERS.length];
    return { text: a + b, tone: TONES[(h >>> 16) % TONES.length] };
  });
}

/**
 * "12 dancers are going" with overlapping initials, like Luma or Meetup.
 * Initials only appear on demo nights; real nights show the count, so nobody's
 * plans are revealed to strangers.
 */
export function GoingFaces({ nightId, count, demo }: { nightId: string; count: number; demo: boolean }) {
  const { locale } = useLanguage();
  const es = locale === "es";
  const label = es
    ? `${count} ${count === 1 ? "persona asistirá" : "personas asistirán"}`
    : `${count} ${count === 1 ? "dancer is" : "dancers are"} going`;
  const faces = demo && count > 0 ? demoInitials(nightId, Math.min(count, 4)) : [];
  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: 1.25, mt: 2 }}>
      {faces.length ? (
        <AvatarGroup
          max={4}
          total={count}
          aria-hidden="true"
          sx={{
            "& .MuiAvatar-root": { width: 32, height: 32, fontSize: "0.75rem", fontWeight: 700, border: `2px solid ${color.surface.canvas}` },
            // The "+9" bubble: MUI's default grey fails contrast (4.15:1), so white on dark.
            "& .MuiAvatar-colorDefault": { bgcolor: "#3d3a46", color: "#fff" },
          }}
        >
          {faces.map((f, i) => (
            <Avatar key={i} sx={{ bgcolor: f.tone, color: "#fff" }}>{f.text}</Avatar>
          ))}
        </AvatarGroup>
      ) : null}
      <Typography variant="body2" sx={{ color: color.text.secondary, fontWeight: 600 }}>{label}</Typography>
    </Box>
  );
}
