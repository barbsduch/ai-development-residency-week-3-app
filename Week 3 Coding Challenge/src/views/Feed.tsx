"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Container from "@mui/material/Container";
import IconButton from "@mui/material/IconButton";
import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import Typography from "@mui/material/Typography";
import useMediaQuery from "@mui/material/useMediaQuery";
import { useTheme } from "@mui/material/styles";
import Close from "@mui/icons-material/Close";
import MapOutlined from "@mui/icons-material/MapOutlined";
import ViewList from "@mui/icons-material/ViewAgendaOutlined";
import { useAuth } from "@/lib/auth/AuthContext";
import { applyFilters, cityLabel, extraFilterCount } from "@/lib/nights/format";
import { listNights } from "@/lib/nights/repository";
import { EMPTY_FILTERS, type Filters, type Night, type Place } from "@/lib/nights/types";
import { CARD_GRID, FeedEmpty, FeedError, FeedSkeleton } from "@/components/feed/FeedStates";
import { FiltersButton, WhenChips } from "@/components/feed/FeedFilters";
import { NightCard } from "@/components/feed/NightCard";
import { NightsMapLazy } from "@/components/feed/NightsMapLazy";
import { PlaceButton, PlaceChooser } from "@/components/feed/PlaceChooser";
import { color, layout, radius } from "@/theme/tokens";

const CITY_KEY = "dt-place-city";
const PROMPT_KEY = "dt-place-prompt-dismissed";

type Load = { state: "loading" } | { state: "error" } | { state: "ready"; nights: Night[] };

function headingFor(place: Place | null) {
  if (!place) return "Dance nights";
  return place.kind === "near" ? "Dance nights near you" : `Dance nights in ${cityLabel(place.city)}`;
}

/** The home feed. Anyone can browse; saving or going asks visitors to join. */
export function FeedView() {
  const theme = useTheme();
  const wide = useMediaQuery(theme.breakpoints.up("lg"));
  const { account, status: authStatus } = useAuth();

  const [load, setLoad] = useState<Load>({ state: "loading" });
  const [place, setPlace] = useState<Place | null>(null);
  const [placeReady, setPlaceReady] = useState(false);
  const [promptDismissed, setPromptDismissed] = useState(true);
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);
  const [view, setView] = useState<"list" | "map">("list");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const cardRefs = useRef(new Map<string, HTMLElement>());

  const fetchNights = useCallback(async () => {
    setLoad({ state: "loading" });
    try {
      setLoad({ state: "ready", nights: await listNights() });
    } catch {
      setLoad({ state: "error" });
    }
  }, []);

  useEffect(() => {
    fetchNights();
  }, [fetchNights]);

  // Remember the chosen city (not exact location: that is never saved).
  useEffect(() => {
    const city = localStorage.getItem(CITY_KEY);
    if (city === "edinburgh" || city === "glasgow" || city === "manchester") setPlace({ kind: "city", city });
    setPromptDismissed(sessionStorage.getItem(PROMPT_KEY) === "1");
    setPlaceReady(true);
  }, []);

  function choosePlace(p: Place | null) {
    setPlace(p);
    setSelectedId(null);
    if (p?.kind === "city") localStorage.setItem(CITY_KEY, p.city);
    else localStorage.removeItem(CITY_KEY);
  }

  function dismissPrompt() {
    sessionStorage.setItem(PROMPT_KEY, "1");
    setPromptDismissed(true);
  }

  const views = useMemo(
    () => (load.state === "ready" ? applyFilters(load.nights, place, filters) : []),
    [load, place, filters],
  );
  const shownNights = useMemo(() => views.map((v) => v.night), [views]);
  const filtersOn = filters.when !== "any" || extraFilterCount(filters) > 0;

  function selectFromMap(id: string) {
    setSelectedId(id);
    if (wide) cardRefs.current.get(id)?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  const showPrompt = placeReady && !place && !promptDismissed;
  const selectedView = views.find((v) => v.night.id === selectedId) ?? null;

  let results: React.ReactNode;
  if (load.state === "loading") results = <FeedSkeleton count={wide ? 4 : 2} />;
  else if (load.state === "error") results = <FeedError onRetry={fetchNights} />;
  else if (views.length === 0)
    results = filtersOn ? (
      <FeedEmpty
        title="No nights match"
        body="Try another day, or fewer filters."
        actions={[
          { label: "Clear filters", onClick: () => setFilters(EMPTY_FILTERS) },
          ...(place ? [{ label: "Show all cities", onClick: () => choosePlace(null) }] : []),
        ]}
      />
    ) : (
      <FeedEmpty
        title={place?.kind === "near" ? "No nights near you yet" : "No nights here yet"}
        body="Dance Tonight is starting in Edinburgh, Glasgow and Manchester. More cities soon."
        actions={[{ label: "Show all cities", onClick: () => choosePlace(null) }]}
      />
    );
  else
    results = (
      <Box component="ul" sx={{ ...CARD_GRID, listStyle: "none", p: 0, m: 0 }} aria-label="Nights">
        {views.map(({ night, miles }) => (
          <li key={night.id}>
            <NightCard
              ref={(el) => {
                if (el) cardRefs.current.set(night.id, el);
                else cardRefs.current.delete(night.id);
              }}
              night={night}
              miles={miles}
              selected={night.id === selectedId}
              onFocusCard={wide ? () => setSelectedId(night.id) : undefined}
            />
          </li>
        ))}
      </Box>
    );

  return (
    <Container maxWidth={false} sx={{ maxWidth: layout.contentMax + 48, px: { xs: 2, sm: 3 }, pt: { xs: 3, sm: 4 }, pb: 2 }}>
      {/* Title + where */}
      <Box sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 2, mb: 1 }}>
        {/* Hidden until the saved city is read, so the title doesn't flash "Dance nights". */}
        <Typography variant="h1" sx={{ fontSize: { xs: "1.5rem", sm: "1.75rem" }, visibility: placeReady ? "visible" : "hidden" }}>
          {headingFor(place)}
        </Typography>
        <Box sx={{ visibility: placeReady ? "visible" : "hidden" }}>
          <PlaceButton value={place} onChoose={choosePlace} />
        </Box>
      </Box>
      {authStatus === "ready" && !account ? (
        <Typography sx={{ color: color.text.secondary, mb: 3, maxWidth: 640 }}>
          Afro-Latin dance nights that are really on, and that suit your style and level. No account needed to look.
        </Typography>
      ) : (
        <Box sx={{ mb: 3 }} />
      )}

      {/* First visit: ask where, with the reason first (browser asks only after a tap). */}
      {showPrompt ? (
        <Box
          component="section"
          aria-labelledby="where-title"
          sx={{ position: "relative", p: { xs: 2, sm: 3 }, mb: 3, borderRadius: `${radius.card}px`, bgcolor: color.surface.soft }}
        >
          <IconButton aria-label="Close, show all cities" onClick={dismissPrompt} sx={{ position: "absolute", top: 4, right: 4, width: 48, height: 48 }}>
            <Close />
          </IconButton>
          <Typography variant="h2" id="where-title" sx={{ mb: 0.5, pr: 6 }}>
            Where are you dancing?
          </Typography>
          <Typography sx={{ color: color.text.secondary, mb: 2, pr: { xs: 0, sm: 6 } }}>
            We&rsquo;ll show the nights closest to you first.
          </Typography>
          <Box sx={{ maxWidth: 420 }}>
            <PlaceChooser value={place} onChoose={choosePlace} />
          </Box>
        </Box>
      ) : null}

      {/* Filters */}
      <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2, minWidth: 0 }}>
        <FiltersButton value={filters} onChange={setFilters} />
        <Box sx={{ width: "1px", alignSelf: "stretch", my: 1, bgcolor: color.border.hairline, flexShrink: 0 }} aria-hidden="true" />
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <WhenChips value={filters.when} onChange={(when) => setFilters((f) => ({ ...f, when }))} />
        </Box>
      </Box>

      {/* Count + list/map switch (the switch is only shown below desktop width) */}
      <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 2, mb: 2, minHeight: 48 }}>
        <Typography role="status" aria-live="polite" sx={{ fontWeight: 600 }}>
          {load.state === "ready" ? `${views.length} ${views.length === 1 ? "night" : "nights"}` : ""}
        </Typography>
        <ToggleButtonGroup
          exclusive
          size="small"
          value={view}
          onChange={(_, v) => v && setView(v)}
          aria-label="Show nights as"
          sx={{
            display: { xs: "inline-flex", lg: "none" },
            "& .MuiToggleButton-root": { minHeight: 44, px: 2, gap: 0.75, textTransform: "none", fontSize: "1rem", color: color.text.primary, borderColor: color.border.control },
            "& .Mui-selected": { bgcolor: `${color.text.primary} !important`, color: `${color.surface.canvas} !important` },
          }}
        >
          <ToggleButton value="list" aria-label="List">
            <ViewList fontSize="small" aria-hidden="true" /> List
          </ToggleButton>
          <ToggleButton value="map" aria-label="Map">
            <MapOutlined fontSize="small" aria-hidden="true" /> Map
          </ToggleButton>
        </ToggleButtonGroup>
      </Box>

      {/* Layout by CSS breakpoints, so nothing jumps on load: desktop = list + map side by side. */}
      <Box sx={{ display: "grid", gap: 3, gridTemplateColumns: { xs: "1fr", lg: "minmax(0, 7fr) minmax(0, 5fr)" }, alignItems: "start" }}>
        <Box sx={{ minWidth: 0, display: { xs: view === "list" ? "block" : "none", lg: "block" } }}>{results}</Box>

        <Box sx={{ minWidth: 0, display: { xs: view === "map" ? "block" : "none", lg: "block" } }}>
          <Box
            component="section"
            aria-label="Map of nights. The list shows the same nights."
            sx={{
              position: { xs: "relative", lg: "sticky" },
              top: { lg: 96 },
              height: { xs: "60vh", sm: "64vh", lg: "calc(100vh - 120px)" },
              minHeight: 320,
              borderRadius: `${radius.card}px`,
              overflow: "hidden",
              border: `1px solid ${color.border.hairline}`,
              zIndex: 0,
            }}
          >
            {load.state === "error" ? (
              <Box sx={{ height: "100%", display: "flex", alignItems: "center", justifyContent: "center", bgcolor: color.surface.soft, p: 3 }}>
                <Typography sx={{ color: color.text.secondary, textAlign: "center" }}>The map shows once nights load.</Typography>
              </Box>
            ) : wide || view === "map" ? (
              <NightsMapLazy nights={shownNights} place={place} selectedId={selectedId} onSelect={selectFromMap} />
            ) : null}
          </Box>

          {/* Map view on phones and tablets: the tapped night shows under the map. */}
          <Box sx={{ mt: 2, display: { lg: "none" } }}>
            {selectedView ? (
              <Box sx={{ maxWidth: 480 }}>
                <NightCard night={selectedView.night} miles={selectedView.miles} selected headingLevel="h2" />
              </Box>
            ) : load.state === "ready" && views.length > 0 ? (
              <Typography sx={{ color: color.text.secondary }}>Tap a price on the map to see that night.</Typography>
            ) : load.state === "ready" || load.state === "error" ? (
              results
            ) : null}
            <Button variant="text" onClick={() => setView("list")} sx={{ mt: 1, ml: -1.5 }}>
              Back to the list
            </Button>
          </Box>
        </Box>
      </Box>
    </Container>
  );
}
