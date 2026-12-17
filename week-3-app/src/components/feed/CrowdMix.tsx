"use client";

import { useEffect, useState } from "react";
import Box from "@mui/material/Box";
import Checkbox from "@mui/material/Checkbox";
import FormControlLabel from "@mui/material/FormControlLabel";
import Typography from "@mui/material/Typography";
import PersonOutline from "@mui/icons-material/PersonOutlined";
import { useLanguage } from "@/components/Language";
import { useAuth } from "@/lib/auth/AuthContext";
import { balanceOf, demoCrowd } from "@/lib/nights/crowd";
import { readCrowd, readSolo, writeSolo, type Crowd } from "@/lib/nights/plans";
import { color } from "@/theme/tokens";

const BALANCE_TEXT = {
  balanced: "Good balance of leads and follows",
  more_follows: "More follows than leads",
  more_leads: "More leads than follows",
} as const;

/**
 * "Who's going": leader/follower balance and how many are coming on their own.
 * Totals only, from 3 people up. Going dancers can tick "I'm coming solo".
 */
export function CrowdMix({ nightId, demo, going, attending }: { nightId: string; demo: boolean; going: number; attending: boolean }) {
  const { t } = useLanguage();
  const { account } = useAuth();
  const userId = account?.profile.id;
  const [real, setReal] = useState<Crowd | null>(null);
  const [solo, setSolo] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (demo) return;
    let live = true;
    readCrowd(nightId).then((c) => { if (live) setReal(c); });
    return () => { live = false; };
  }, [nightId, demo, attending, solo]);

  useEffect(() => {
    if (!userId || !attending) { setSolo(false); return; }
    let live = true;
    readSolo(userId, nightId).then((s) => { if (live) setSolo(s); }).catch(() => {});
    return () => { live = false; };
  }, [userId, nightId, attending]);

  async function toggleSolo(next: boolean) {
    if (!userId) return;
    setBusy(true);
    setError(false);
    setSolo(next);
    try { await writeSolo(userId, nightId, next); }
    catch { setSolo(!next); setError(true); }
    setBusy(false);
  }

  const crowd = demo ? demoCrowd(nightId, going) : real;
  const balance = crowd ? balanceOf(crowd) : null;
  const told = crowd ? crowd.leads + crowd.follows + crowd.both : 0;
  if (!crowd && !attending) return null;

  return (
    <Box sx={{ mt: 2, p: 2, borderRadius: "16px", border: 1, borderColor: "divider" }}>
      {crowd && balance ? (
        <>
          <Typography sx={{ fontWeight: 700, mb: 1 }}>{t(BALANCE_TEXT[balance])}</Typography>
          <Box aria-hidden="true" sx={{ display: "flex", height: 10, borderRadius: 5, overflow: "hidden", mb: 1, bgcolor: color.surface.strong }}>
            <Box sx={{ width: `${(crowd.leads / told) * 100}%`, bgcolor: "var(--dt-tonal-fg)" }} />
            <Box sx={{ width: `${(crowd.both / told) * 100}%`, bgcolor: "var(--mui-palette-text-disabled)" }} />
            <Box sx={{ width: `${(crowd.follows / told) * 100}%`, bgcolor: "var(--dt-going-fg)" }} />
          </Box>
          <Typography variant="body2" sx={{ color: color.text.secondary }}>
            {crowd.leads} {t("leads")} · {crowd.both} {t("both")} · {crowd.follows} {t("follows")}
          </Typography>
        </>
      ) : null}
      {crowd && crowd.solo > 0 ? (
        <Typography variant="body2" sx={{ display: "flex", alignItems: "center", gap: 0.75, mt: balance ? 1.5 : 0, fontWeight: 600 }}>
          <PersonOutline fontSize="small" aria-hidden="true" />
          {crowd.solo} {crowd.solo === 1 ? t("is coming solo") : t("are coming solo")} · {t("you won’t be the only one")}
        </Typography>
      ) : null}
      {attending && userId ? (
        <FormControlLabel
          sx={{ mt: crowd ? 1 : 0, ml: -1 }}
          control={<Checkbox checked={solo} disabled={busy} onChange={(e) => toggleSolo(e.target.checked)} />}
          label={t("I’m coming solo. Count me in the total.")}
        />
      ) : null}
      {error ? <Typography variant="body2" role="alert" sx={{ color: color.feedback.error }}>{t("Couldn’t save. Try again.")}</Typography> : null}
    </Box>
  );
}
