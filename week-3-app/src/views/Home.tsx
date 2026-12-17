"use client";

import { useLanguage } from "@/components/Language";

// "My nights". Dancers: Going and Saved tabs. Organisers: their own nights (posting comes later).
// Preferences and organiser details live on the Profile page (/account).
import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import NextLink from "next/link";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Tab from "@mui/material/Tab";
import Tabs from "@mui/material/Tabs";
import Typography from "@mui/material/Typography";
import EventAvailable from "@mui/icons-material/EventAvailableOutlined";
import FavoriteBorder from "@mui/icons-material/FavoriteBorder";
import { SignedInOnly } from "@/components/Guards";
import { ContentPage } from "@/components/ui";
import { CARD_GRID, FeedError, FeedSkeleton } from "@/components/feed/FeedStates";
import { NightCard } from "@/components/feed/NightCard";
import { OrganiserNights } from "@/components/organiser/OrganiserNights";
import type { Account } from "@/lib/auth/types";
import { useNightActions } from "@/lib/nights/NightActions";
import { listNights } from "@/lib/nights/repository";
import type { Night } from "@/lib/nights/types";
import { color, radius } from "@/theme/tokens";

type TabKey = "going" | "saved";

function Empty({ icon: Icon, title, body }: { icon: typeof FavoriteBorder; title: string; body: string }) {
  const { t } = useLanguage();
  return (
    <Box sx={{ textAlign: "center", py: 6, px: 3, borderRadius: `${radius.card}px`, bgcolor: color.surface.canvas, border: 1, borderColor: "divider" }}>
      <Icon aria-hidden="true" sx={{ fontSize: 40, color: color.text.muted }} />
      <Typography variant="h2" sx={{ mt: 1, mb: 1 }}>
        {title}
      </Typography>
      <Typography sx={{ color: color.text.secondary, mb: 3, maxWidth: 420, mx: "auto" }}>{body}</Typography>
      <Button variant="contained" component={NextLink} href="/">
        {t("Find nights")}
      </Button>
    </Box>
  );
}

function NightGrid({ nights, label, tab }: { nights: Night[]; label: string; tab: TabKey }) {
  const { t } = useLanguage();
  const { toggleGoing, toggleSave, pending } = useNightActions();
  return (
    <Box component="ul" aria-label={label} sx={{ ...CARD_GRID, gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", md: "1fr 1fr 1fr" }, listStyle: "none", p: 0, m: 0 }}>
      {nights.map((n) => (
        <Box component="li" key={n.id} sx={{ minWidth: 0, display: "flex", flexDirection: "column" }}>
          <NightCard night={n} miles={null} />
          {n.status === "cancelled" && (
            <Button sx={{ mt: 1 }} disabled={pending(n.id)} onClick={() => tab === "going" ? toggleGoing(n) : toggleSave(n)}>
              {tab === "going" ? t("Remove from going") : t("Remove from saved")}
            </Button>
          )}
        </Box>
      ))}
    </Box>
  );
}

function DancerNights() {
  const { t } = useLanguage();
  const { isSaved, isGoing, loading, failed: plansFailed, retry } = useNightActions();
  const [nights, setNights] = useState<Night[] | null>(null);
  const [failed, setFailed] = useState(false);
  const requested = useSearchParams().get("tab");

  const load = useCallback(async () => {
    setFailed(false);
    setNights(null);
    try {
      setNights(await listNights());
    } catch {
      setFailed(true);
    }
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  const now = new Date();
  const upcoming = (nights ?? [])
    .filter((n) => new Date(n.ends_at) > now)
    .sort((a, b) => a.starts_at.localeCompare(b.starts_at));
  const going = upcoming.filter((n) => isGoing(n.id));
  const saved = upcoming.filter((n) => isSaved(n.id));

  const tab = requested === "saved" || requested === "going" ? requested
    : going.length === 0 && saved.length > 0 ? "saved" : "going";

  return (
    <>
      <Tabs
        value={tab}
        onChange={(_, v: TabKey) => window.history.replaceState(null, "", `?tab=${v}`)}
        aria-label={t("My nights")}
        sx={{
          mb: 3,
          borderBottom: `1px solid ${color.border.hairline}`,
          "& .MuiTab-root": { textTransform: "none", fontSize: "1rem", minHeight: 48, color: color.text.secondary },
          "& .Mui-selected": { color: `${color.text.primary} !important`, fontWeight: 600 },
          "& .MuiTabs-indicator": { bgcolor: color.text.primary, height: 3 },
        }}
      >
        <Tab value="going" id="tab-going" aria-controls="panel-going" label={nights ? `${t("Going")} (${going.length})` : t("Going")} />
        <Tab value="saved" id="tab-saved" aria-controls="panel-saved" label={nights ? `${t("Saved")} (${saved.length})` : t("Saved")} />
      </Tabs>

      <Box role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
        {plansFailed ? (
          <FeedError onRetry={retry} />
        ) : failed ? (
          <FeedError onRetry={load} />
        ) : !nights || loading ? (
          <FeedSkeleton count={3} />
        ) : tab === "going" ? (
          going.length ? (
            <NightGrid nights={going} tab="going" label={t("Nights you're going to")} />
          ) : (
            <Empty
              icon={EventAvailable}
              title={t("You're not going to any nights yet")}
              body={t("Choose a night and tap “I’m going” to add it to your plans.")}
            />
          )
        ) : saved.length ? (
          <NightGrid nights={saved} tab="saved" label={t("Saved nights")} />
        ) : (
          <Empty icon={FavoriteBorder} title={t("No saved nights yet")} body={t("Tap the heart on any night to keep it here for later.")} />
        )}
      </Box>
    </>
  );
}

function MyNights({ account, personal }: { account: Account; personal: boolean }) {
  const { t } = useLanguage();
  const dancer = account.profile.account_type === "dancer";
  if (!dancer && !personal)
    return (
      <ContentPage>
        <Button component={NextLink} href="/my-nights/plans" variant="outlined" startIcon={<FavoriteBorder />} sx={{ mb: 3 }}>
          {t("My plans")}
        </Button>
        <OrganiserNights account={account} />
      </ContentPage>
    );
  return (
    <ContentPage>
      {!dancer && <Button component={NextLink} href="/my-nights" sx={{ mb: 2 }}>← {t("Your nights")}</Button>}
      <Typography variant="h1" sx={{ mb: 1 }}>
        {t("My nights")}
      </Typography>
      <Typography sx={{ color: color.text.secondary, mb: 3 }}>
        {t("Nights you’re going to, and nights you saved for later.")}
      </Typography>
      <DancerNights />
    </ContentPage>
  );
}

export function HomeView({ personal = false }: { personal?: boolean }) {
  return <SignedInOnly need="onboarded">{(account) => <MyNights account={account} personal={personal} />}</SignedInOnly>;
}
