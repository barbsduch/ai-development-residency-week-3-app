"use client";

import { useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import MusicNote from "@mui/icons-material/MusicNoteOutlined";
import People from "@mui/icons-material/PeopleOutlined";
import Checkroom from "@mui/icons-material/CheckroomOutlined";
import Payments from "@mui/icons-material/PaymentsOutlined";
import Accessible from "@mui/icons-material/AccessibleOutlined";
import LocalParking from "@mui/icons-material/LocalParkingOutlined";
import Diversity from "@mui/icons-material/Diversity3Outlined";
import SwapHoriz from "@mui/icons-material/SwapHorizOutlined";
import { useLanguage } from "@/components/Language";
import type { NightDetails } from "@/lib/nights/types";
import { color } from "@/theme/tokens";

type Item = { key: string; icon: typeof MusicNote; label: string; value: string };

/** The questions newcomers asked in the survey, answered in one scannable grid. */
export function detailItems(d: NightDetails, es: boolean): Item[] {
  const items: Item[] = [];
  if (d.music) items.push({ key: "music", icon: MusicNote, label: es ? "Música" : "Music", value: d.music });
  if (d.partner_needed !== undefined)
    items.push({ key: "partner", icon: People, label: es ? "Pareja" : "Partner", value: d.partner_needed ? (es ? "Ven con pareja" : "Bring a partner") : (es ? "No hace falta pareja" : "No partner needed") });
  if (d.lgbtq_friendly) items.push({ key: "lgbtq", icon: Diversity, label: "LGBTQ+", value: es ? "Espacio LGBTQ+ friendly" : "LGBTQ+ friendly" });
  if (d.switch_friendly) items.push({ key: "switch", icon: SwapHoriz, label: es ? "Roles" : "Roles", value: es ? "Puedes bailar como líder o seguidor" : "Lead or follow, switching welcome" });
  if (d.dress) items.push({ key: "dress", icon: Checkroom, label: es ? "Qué llevar" : "What to wear", value: d.dress });
  if (d.payment) items.push({ key: "payment", icon: Payments, label: es ? "Pago" : "Payment", value: d.payment });
  if (d.accessibility) items.push({ key: "access", icon: Accessible, label: es ? "Accesibilidad" : "Access", value: d.accessibility });
  if (d.parking) items.push({ key: "parking", icon: LocalParking, label: es ? "Aparcamiento" : "Parking", value: d.parking });
  return items;
}

export function GoodToKnow({ details }: { details: NightDetails }) {
  const { locale } = useLanguage();
  const es = locale === "es";
  const items = detailItems(details ?? {}, es);
  const [all, setAll] = useState(false);
  if (!items.length) return null;
  const shown = all ? items : items.slice(0, 4);
  return (
    <Box component="section" aria-labelledby="good-to-know" sx={{ mt: 4 }}>
      <Typography variant="h2" id="good-to-know" sx={{ mb: 1.5 }}>
        {es ? "Bueno saber" : "Good to know"}
      </Typography>
      <Box component="ul" id="good-to-know-list" sx={{ listStyle: "none", p: 0, m: 0, display: "grid", gap: 2, gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" } }}>
        {shown.map(({ key, icon: Icon, label, value }) => (
          <Box component="li" key={key} sx={{ display: "flex", gap: 1.5, alignItems: "flex-start" }}>
            <Box aria-hidden="true" sx={{ width: 40, height: 40, borderRadius: "12px", flexShrink: 0, display: "grid", placeItems: "center", bgcolor: color.tonal.bg, color: color.tonal.text }}>
              <Icon sx={{ fontSize: 22 }} />
            </Box>
            <Box sx={{ minWidth: 0 }}>
              <Typography sx={{ fontSize: "0.8125rem", fontWeight: 650, color: color.text.secondary }}>{label}</Typography>
              <Typography sx={{ fontWeight: 550, lineHeight: 1.35 }}>{value}</Typography>
            </Box>
          </Box>
        ))}
      </Box>
      {items.length > 4 ? (
        <Button variant="outlined" size="small" aria-expanded={all} aria-controls="good-to-know-list" onClick={() => setAll((v) => !v)} sx={{ mt: 2 }}>
          {all ? (es ? "Ver menos" : "Show less") : es ? `Ver los ${items.length}` : `Show all ${items.length}`}
        </Button>
      ) : null}
    </Box>
  );
}
