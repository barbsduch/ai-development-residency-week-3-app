"use client";

import { DemoFlyer } from "./DemoFlyer";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import { useState } from "react";
import { stylesLabel } from "@/lib/nights/format";
import type { Night } from "@/lib/nights/types";
import { artwork } from "@/lib/nights/artwork";
import { color } from "@/theme/tokens";

const palettes = [
  ["#301367", "#e0ff78", "#7541ed"],
  ["#531431", "#ffefc0", "#cc3260"],
  ["#053932", "#fff0af", "#00886f"],
  ["#171841", "#ffc5ea", "#4549dc"],
];

export function NightImage({
  night,
  ratio = "3 / 2",
  rounded = true,
  maxHeight,
}: {
  night: Night;
  ratio?: string;
  rounded?: boolean;
  maxHeight?: number | Record<string, number>;
}) {
  const [failed, setFailed] = useState<string>();
  const image = artwork(night);
  const [base, ink, accent] = palettes[night.name.length % palettes.length];
  return (
    <Box
      aria-hidden="true"
      sx={{
        position: "relative",
        aspectRatio: ratio,
        width: "100%",
        maxHeight,
        bgcolor: color.surface.strong,
        borderRadius: rounded ? "14px" : 0,
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 0.5,
        color: color.text.muted,
      }}
    >
      {image && image !== failed ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={image} onError={() => setFailed(image)} decoding="async" loading="lazy" alt="" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
      ) : night.description?.startsWith("Demo event · ") ? (
        <DemoFlyer night={night} />
      ) : (
        <Box sx={{ position: "absolute", inset: 0, containerType: "inline-size", bgcolor: base, color: ink, display: "grid", alignContent: "center", p: "7%", isolation: "isolate" }}>
          <Box aria-hidden sx={{ position: "absolute", inset: "-50% -65% -50% 24%", borderRadius: "50%", background: `repeating-radial-gradient(circle, transparent 0 4%, ${accent} 4% 5%)`, zIndex: -1 }} />
          <Typography sx={{ fontWeight: 800, letterSpacing: ".16em", fontSize: "3.2cqw", textTransform: "uppercase" }}>{night.city}</Typography>
          <Typography sx={{ my: "4%", fontWeight: 900, fontSize: night.name.length > 38 ? "6cqw" : "9cqw", letterSpacing: "-.055em", lineHeight: 1, textTransform: "uppercase", textWrap: "balance", overflowWrap: "anywhere", display: "-webkit-box", WebkitLineClamp: 4, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
            {night.name}
          </Typography>
          <Typography noWrap sx={{ fontSize: "3.5cqw", fontWeight: 600 }}>{stylesLabel(night)}</Typography>
        </Box>
      )}
    </Box>
  );
}
