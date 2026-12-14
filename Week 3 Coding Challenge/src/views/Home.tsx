"use client";

// "My nights". Dancers: Going and Saved tabs. Organisers: their own nights (posting comes later).
// Preferences and organiser details live on the Profile page (/account).
import { useCallback, useEffect, useState } from "react";
import NextLink from "next/link";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Tab from "@mui/material/Tab";
import Tabs from "@mui/material/Tabs";
import Typography from "@mui/material/Typography";
import EventAvailable from "@mui/icons-material/EventAvailableOutlined";
import FavoriteBorder from "@mui/icons-material/FavoriteBorder";
import PostAdd from "@mui/icons-material/PostAddOutlined";
import { SignedInOnly } from "@/components/Guards";
import { ContentPage } from "@/components/ui";
import { CARD_GRID, FeedError, FeedSkeleton } from "@/components/feed/FeedStates";
import { NightCard } from "@/components/feed/NightCard";
import type { Account } from "@/lib/auth/types";
import { useNightActions } from "@/lib/nights/NightActions";
import { listNights } from "@/lib/nights/repository";
import type { Night } from "@/lib/nights/types";
import { color, radius } from "@/theme/tokens";

type TabKey = "going" | "saved";

function Empty({ icon: Icon, title, body }: { icon: typeof FavoriteBorder; title: string; body: string }) {
  return (
    <Box sx={{ textAlign: "center", py: 6, px: 3, borderRadius: `${radius.card}px`, bgcolor: color.surface.soft }}>
      <Icon aria-hidden="true" sx={{ fontSize: 40, color: color.text.muted }} />
      <Typography variant="h2" sx={{ mt: 1, mb: 1 }}>
        {title}
      </Typography>
      <Typography sx={{ color: color.text.secondary, mb: 3, maxWidth: 420, mx: "auto" }}>{body}</Typography>
      <Button variant="contained" component={NextLink} href="/">
        Find nights
      </Button>
    </Box>
  );
}

function NightGrid({ nights, label }: { nights: Night[]; label: string }) {
  return (
    <Box component="ul" aria-label={label} sx={{ ...CARD_GRID, gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", md: "1fr 1fr 1fr" }, listStyle: "none", p: 0, m: 0 }}>
      {nights.map((n) => (
        <li key={n.id}>
          <NightCard night={n} miles={null} />
        </li>
      ))}
    </Box>
  );
}

function DancerNights() {
  const { isSaved, isGoing } = useNightActions();
  const [nights, setNights] = useState<Night[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [tab, setTab] = useState<TabKey>("going");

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

  // Open on Saved if there is nothing in Going yet.
  useEffect(() => {
    if (nights && going.length === 0 && saved.length > 0) setTab("saved");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nights]);

  return (
    <>
      <Tabs
        value={tab}
        onChange={(_, v: TabKey) => setTab(v)}
        aria-label="My nights"
        sx={{
          mb: 3,
          borderBottom: `1px solid ${color.border.hairline}`,
          "& .MuiTab-root": { textTransform: "none", fontSize: "1rem", minHeight: 48, color: color.text.secondary },
          "& .Mui-selected": { color: `${color.text.primary} !important`, fontWeight: 600 },
          "& .MuiTabs-indicator": { bgcolor: color.text.primary, height: 3 },
        }}
      >
        <Tab value="going" id="tab-going" aria-controls="panel-going" label={nights ? `Going (${going.length})` : "Going"} />
        <Tab value="saved" id="tab-saved" aria-controls="panel-saved" label={nights ? `Saved (${saved.length})` : "Saved"} />
      </Tabs>

      <Box role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
        {failed ? (
          <FeedError onRetry={load} />
        ) : !nights ? (
          <FeedSkeleton count={3} />
        ) : tab === "going" ? (
          going.length ? (
            <NightGrid nights={going} label="Nights you're going to" />
          ) : (
            <Empty
              icon={EventAvailable}
              title="You're not going to any nights yet"
              body="Open a night and tap “I'm going”. It will show here, so you can find it again."
            />
          )
        ) : saved.length ? (
          <NightGrid nights={saved} label="Saved nights" />
        ) : (
          <Empty icon={FavoriteBorder} title="No saved nights yet" body="Tap the heart on any night to keep it here for later." />
        )}
      </Box>
    </>
  );
}

function OrganiserNights() {
  return (
    <Box sx={{ textAlign: "center", py: 6, px: 3, borderRadius: `${radius.card}px`, bgcolor: color.surface.soft }}>
      <PostAdd aria-hidden="true" sx={{ fontSize: 40, color: color.text.muted }} />
      <Typography variant="h2" sx={{ mt: 1, mb: 1 }}>
        Your nights will show here
      </Typography>
      <Typography sx={{ color: color.text.secondary, mb: 3, maxWidth: 460, mx: "auto" }}>
        Posting nights is coming soon. You&rsquo;ll paste a link to a post you&rsquo;ve already made, then confirm with one tap on the day.
      </Typography>
      <Button variant="outlined" component={NextLink} href="/account">
        View your profile
      </Button>
    </Box>
  );
}

function MyNights({ account }: { account: Account }) {
  const dancer = account.profile.account_type === "dancer";
  return (
    <ContentPage>
      <Typography variant="h1" sx={{ fontSize: { xs: "1.5rem", sm: "1.75rem" }, mb: 1 }}>
        My nights
      </Typography>
      <Typography sx={{ color: color.text.secondary, mb: 3 }}>
        {dancer ? "Nights you're going to, and nights you saved for later." : `Hi ${account.organiser?.public_name ?? ""}`}
      </Typography>
      {dancer ? <DancerNights /> : <OrganiserNights />}
    </ContentPage>
  );
}

export function HomeView() {
  return <SignedInOnly need="onboarded">{(account) => <MyNights account={account} />}</SignedInOnly>;
}
