"use client";

import { useCallback, useEffect, useState } from "react";
import NextLink from "next/link";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Link from "@mui/material/Link";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import InfoOutlined from "@mui/icons-material/InfoOutlined";
import { SignedInOnly } from "@/components/Guards";
import { ContentPage } from "@/components/ui";
import type { Account } from "@/lib/auth/types";
import { linkHref, linkLabel } from "@/lib/helpers";
import { CITIES, DANCE_LEVELS, DANCE_STYLES, ORGANISER_ROLES, labelFor, labelsFor } from "@/lib/options";
import { color } from "@/theme/tokens";
import { CARD_GRID, FeedError, FeedSkeleton } from "@/components/feed/FeedStates";
import { NightCard } from "@/components/feed/NightCard";
import { useNightActions } from "@/lib/nights/NightActions";
import { listNights } from "@/lib/nights/repository";
import type { Night } from "@/lib/nights/types";

const NOT_ADDED = "Not added";

function SummaryList({ rows }: { rows: { term: string; value: React.ReactNode }[] }) {
  return (
    <Box component="dl" sx={{ m: 0, display: "grid", gap: 2 }}>
      {rows.map((r) => (
        <Box key={r.term}>
          <Typography component="dt" variant="h3">
            {r.term}
          </Typography>
          <Typography component="dd" sx={{ m: 0, color: r.value === NOT_ADDED ? "text.secondary" : "text.primary" }}>
            {r.value}
          </Typography>
        </Box>
      ))}
    </Box>
  );
}

function ComingSoon({ children }: { children: React.ReactNode }) {
  return (
    <Paper
      variant="outlined"
      component="section"
      aria-label="Coming soon"
      sx={{ p: 3, bgcolor: color.surface.soft, borderColor: color.border.hairline, display: "flex", gap: 1.5 }}
    >
      <InfoOutlined aria-hidden="true" sx={{ mt: "2px" }} />
      <Typography>{children}</Typography>
    </Paper>
  );
}

function HomeGrid({ main, side }: { main: React.ReactNode; side: React.ReactNode }) {
  return (
    <Box sx={{ display: "grid", gap: 3, alignItems: "start", gridTemplateColumns: { xs: "1fr", md: "7fr 5fr" } }}>
      {main}
      {side}
    </Box>
  );
}

// Dancer "My nights": saved and going nights, plus dance preferences (FR-10).
function NightGroup({ title, nights, empty }: { title: string; nights: Night[]; empty: string }) {
  const id = `group-${title.toLowerCase().replace(/[^a-z]+/g, "-")}`;
  return (
    <Box component="section" aria-labelledby={id} sx={{ mb: 4 }}>
      <Typography variant="h2" id={id} sx={{ mb: 2 }}>
        {title}
      </Typography>
      {nights.length === 0 ? (
        <Typography sx={{ color: "text.secondary" }}>{empty}</Typography>
      ) : (
        <Box component="ul" sx={{ ...CARD_GRID, listStyle: "none", p: 0, m: 0 }}>
          {nights.map((n) => (
            <li key={n.id}>
              <NightCard night={n} miles={null} headingLevel="h3" />
            </li>
          ))}
        </Box>
      )}
    </Box>
  );
}

function MyDancerNights() {
  const { isSaved, isGoing } = useNightActions();
  const [nights, setNights] = useState<Night[] | null>(null);
  const [failed, setFailed] = useState(false);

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

  if (failed) return <FeedError onRetry={load} />;
  if (!nights) return <FeedSkeleton count={2} />;
  const going = nights.filter((n) => isGoing(n.id));
  const saved = nights.filter((n) => isSaved(n.id) && !isGoing(n.id));
  if (going.length === 0 && saved.length === 0)
    return (
      <Box sx={{ textAlign: "center", py: 6, px: 3, borderRadius: "14px", bgcolor: color.surface.soft }}>
        <Typography variant="h2" sx={{ mb: 1 }}>
          No nights yet
        </Typography>
        <Typography sx={{ color: "text.secondary", mb: 3 }}>
          Tap the heart on a night to save it, or say you&rsquo;re going. They&rsquo;ll show up here.
        </Typography>
        <Button variant="contained" component={NextLink} href="/">
          Find nights
        </Button>
      </Box>
    );
  return (
    <>
      <NightGroup title="Going" nights={going} empty="You haven't said you're going to any nights yet." />
      <NightGroup title="Saved" nights={saved} empty="No other saved nights." />
    </>
  );
}

function DancerHome({ account }: { account: Account }) {
  const p = account.dancer!;
  const nothing = p.styles.length === 0 && !p.level && !p.city;
  return (
    <ContentPage>
      <Typography variant="h1" sx={{ fontSize: { xs: "1.5rem", sm: "1.75rem" }, mb: 4 }}>
        My nights
      </Typography>
      <HomeGrid
        main={
          <Box sx={{ minWidth: 0 }}>
            <MyDancerNights />
          </Box>
        }
        side={
          <Card component="section" aria-labelledby="prefs-title">
            <CardContent sx={{ p: 3, "&:last-child": { pb: 3 } }}>
              {nothing ? (
                <>
                  <Typography variant="h2" id="prefs-title" sx={{ mb: 1 }}>
                    Tell us what you dance
                  </Typography>
                  <Typography sx={{ color: "text.secondary", mb: 3 }}>
                    Add your dances, level and city so we can show nights that suit you.
                  </Typography>
                  <Button variant="contained" component={NextLink} href="/account/edit">
                    Add your preferences
                  </Button>
                </>
              ) : (
                <>
                  <Typography variant="h2" id="prefs-title" sx={{ mb: 2 }}>
                    Your dance preferences
                  </Typography>
                  <SummaryList
                    rows={[
                      { term: "Styles", value: labelsFor(DANCE_STYLES, p.styles) || NOT_ADDED },
                      { term: "Level", value: labelFor(DANCE_LEVELS, p.level) ?? NOT_ADDED },
                      { term: "City", value: labelFor(CITIES, p.city) ?? NOT_ADDED },
                    ]}
                  />
                  <Button variant="outlined" component={NextLink} href="/account/edit" sx={{ mt: 3 }}>
                    Edit preferences
                  </Button>
                </>
              )}
            </CardContent>
          </Card>
        }
      />
    </ContentPage>
  );
}

// FR-11
function OrganiserHome({ account }: { account: Account }) {
  const o = account.organiser!;
  return (
    <ContentPage>
      <Typography variant="h1" sx={{ fontSize: { xs: "1.5rem", sm: "1.75rem" }, mb: 1 }}>
        My nights
      </Typography>
      <Typography sx={{ color: "text.secondary", mb: 4, overflowWrap: "anywhere" }}>Hi {o.public_name}</Typography>
      <HomeGrid
        main={
          <Card component="section" aria-labelledby="profile-title">
            <CardContent sx={{ p: 3, "&:last-child": { pb: 3 } }}>
              <Typography variant="h2" id="profile-title" sx={{ mb: 2 }}>
                Your organiser profile
              </Typography>
              <SummaryList
                rows={[
                  { term: "Name", value: o.public_name || NOT_ADDED },
                  { term: "What you do", value: labelsFor(ORGANISER_ROLES, o.roles) || NOT_ADDED },
                  { term: "City", value: labelFor(CITIES, o.city) ?? NOT_ADDED },
                  {
                    term: "Link",
                    value: o.public_link ? (
                      <Link href={linkHref(o.public_link)} target="_blank" rel="noopener noreferrer" sx={{ overflowWrap: "anywhere" }}>
                        {linkLabel(o.public_link)}
                        <span className="visually-hidden"> (opens in a new tab)</span>
                      </Link>
                    ) : (
                      NOT_ADDED
                    ),
                  },
                ]}
              />
              <Button variant="outlined" component={NextLink} href="/account/edit" sx={{ mt: 3 }}>
                Edit profile
              </Button>
            </CardContent>
          </Card>
        }
        side={
          <ComingSoon>
            Posting nights is coming soon. You&rsquo;ll paste a link to a post you&rsquo;ve already made, then confirm with
            one tap on the day.
          </ComingSoon>
        }
      />
    </ContentPage>
  );
}

export function HomeView() {
  return (
    <SignedInOnly need="onboarded">
      {(account) =>
        account.profile.account_type === "dancer" ? <DancerHome account={account} /> : <OrganiserHome account={account} />
      }
    </SignedInOnly>
  );
}
