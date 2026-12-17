"use client";

import { useLanguage } from "@/components/Language";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import CircularProgress from "@mui/material/CircularProgress";
import Button from "@mui/material/Button";
import Container from "@mui/material/Container";
import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import Typography from "@mui/material/Typography";
import useMediaQuery from "@mui/material/useMediaQuery";
import { useTheme } from "@mui/material/styles";
import Close from "@mui/icons-material/Close";
import MapOutlined from "@mui/icons-material/MapOutlined";
import MyLocation from "@mui/icons-material/MyLocation";
import ZoomOutMap from "@mui/icons-material/ZoomOutMap";
import ViewList from "@mui/icons-material/ViewAgendaOutlined";
import { applyFilters, cityLabel, extraFilterCount } from "@/lib/nights/format";
import { listNights } from "@/lib/nights/repository";
import { EMPTY_FILTERS, type Night, type Place } from "@/lib/nights/types";
import { useSearch } from "@/lib/nights/SearchContext";
import { CARD_GRID, FeedEmpty, FeedError, FeedSkeleton } from "@/components/feed/FeedStates";
import { FiltersButton, WhenChips } from "@/components/feed/FeedFilters";
import { NightCard } from "@/components/feed/NightCard";
import { NightsMapLazy } from "@/components/feed/NightsMapLazy";
import { MapPreview } from "@/components/feed/MapPreview";
import { color, layout, radius } from "@/theme/tokens";


type Load = { state: "loading" } | { state: "error" } | { state: "ready"; nights: Night[] };

const mapButton = {
  bgcolor: color.surface.canvas,
  minHeight: 40,
  px: 1.5,
  fontSize: "0.875rem",
  boxShadow: "0 1px 4px rgba(0,0,0,.15)",
  "&:hover": { bgcolor: color.surface.strong },
  "&.Mui-disabled": { bgcolor: color.surface.canvas },
} as const;

function headingFor(place: Place | null) {
  if (!place) return "Find your next dance";
  return place.kind === "near" ? "Dance nights near you" : `Dance nights in ${cityLabel(place.city)}`;
}

/** The home feed. Anyone can browse; saving or going asks visitors to join. */
export function FeedView() {
  const { t, locale } = useLanguage();
  const theme = useTheme();
  const wide = useMediaQuery(theme.breakpoints.up("lg"));

  const [load, setLoad] = useState<Load>({ state: "loading" });
  const { place, placeReady, setPlace, filters, setFilters } = useSearch();
  const [view, setView] = useState<"list" | "map">("list");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  /** Card under the mouse or keyboard focus: its pin is highlighted, no card opens. */
  const [visibleCount, setVisibleCount] = useState(18);
  const [hoverId, setHoverId] = useState<string | null>(null);
  const cardRefs = useRef(new Map<string, HTMLElement>());
  const [fitSignal, setFitSignal] = useState(0);
  const [locating, setLocating] = useState(false);
  const [locateError, setLocateError] = useState<string | null>(null);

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

  useEffect(() => {
    setSelectedId(null);
    setHoverId(null);
    setVisibleCount(18);
  }, [place, filters]);

  function choosePlace(p: Place | null) {
    setPlace(p);
  }

  const views = useMemo(
    () => (load.state === "ready" ? applyFilters(load.nights, place, filters) : []),
    [load, place, filters],
  );
  const shownNights = useMemo(() => views.map((v) => v.night), [views]);
  const typed = filters.query.trim();
  const filtersOn = filters.when !== "any" || extraFilterCount(filters) > 0 || !!typed;

  function selectFromMap(id: string | null) {
    setSelectedId(id);
    if (id && wide) {
      const index = views.findIndex(v => v.night.id === id);
      setVisibleCount(count => Math.max(count, index + 1));
      requestAnimationFrame(() => cardRefs.current.get(id)?.scrollIntoView({ behavior: "smooth", block: "nearest" }));
    }
  }

  /** Previous / Next in the map card: follows the list order, wraps round. */
  function stepSelected(delta: number) {
    if (views.length === 0) return;
    const i = Math.max(0, views.findIndex((v) => v.night.id === selectedId));
    selectFromMap(views[(i + delta + views.length) % views.length].night.id);
  }

  /** "Near me" on the map: same rules as "Use my location" (never saved). */
  function nearMe() {
    if (!("geolocation" in navigator)) return setLocateError("Couldn't find where you are. Pick a city in the search bar instead.");
    setLocating(true);
    setLocateError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        setPlace({ kind: "near", latitude: pos.coords.latitude, longitude: pos.coords.longitude });
      },
      (err) => {
        setLocating(false);
        setLocateError(
          err.code === err.PERMISSION_DENIED
            ? "Location is turned off for this site. Pick a city in the search bar instead."
            : "Couldn't find where you are. Pick a city in the search bar instead.",
        );
      },
      { timeout: 10_000, maximumAge: 300_000 },
    );
  }

  const selectedView = views.find((v) => v.night.id === selectedId) ?? null;
  const selectedIndex = views.findIndex((v) => v.night.id === selectedId);

  let results: React.ReactNode;
  if (load.state === "loading") results = <FeedSkeleton count={wide ? 4 : 2} />;
  else if (load.state === "error") results = <FeedError onRetry={fetchNights} />;
  else if (views.length === 0)
    results = filtersOn ? (
      <FeedEmpty
        title={t("No nights match")}
        body={typed ? "Check the spelling, or try a venue, organiser, dance or city." : "Try another day, or fewer filters."}
        actions={[
          { label: "Clear filters", onClick: () => setFilters(EMPTY_FILTERS) },
          ...(place ? [{ label: t("Show all cities"), onClick: () => choosePlace(null) }] : []),
        ]}
      />
    ) : (
      <FeedEmpty
        title={place?.kind === "near" ? "No nights near you yet" : "No nights here yet"}
        body="Dance Tonight is starting in Edinburgh, Glasgow and Manchester. More cities soon."
        actions={[{ label: t("Show all cities"), onClick: () => choosePlace(null) }]}
      />
    );
  else
    results = (
      <>
        <Box component="ul" sx={{ ...CARD_GRID, gridTemplateColumns: { ...CARD_GRID.gridTemplateColumns, md: wide && view === "map" ? "repeat(2,minmax(0,1fr))" : "repeat(3,minmax(0,1fr))" }, listStyle: "none", p: 0, m: 0 }} aria-label={t("Nights")}>
          {views.slice(0, visibleCount).map(({ night, miles }) => (
            <li key={night.id}>
              <NightCard
                ref={(el) => {
                  if (el) cardRefs.current.set(night.id, el);
                  else cardRefs.current.delete(night.id);
                }}
                night={night}
                miles={miles}
                selected={night.id === selectedId || night.id === hoverId}
                onFocusCard={wide ? () => setHoverId(night.id) : undefined}
                onLeaveCard={wide ? () => setHoverId(null) : undefined}
              />
            </li>
          ))}
        </Box>
        {visibleCount < views.length && (
          <Box sx={{ textAlign: "center", mt: 3 }}>
            <Button variant="outlined" onClick={() => setVisibleCount(n => n + 18)}>
              {t("Show more events")} ({views.length - visibleCount})
            </Button>
          </Box>
        )}
      </>
    );

  return (
    <Container maxWidth={false} sx={{ maxWidth: layout.contentMax + 48, px: { xs: 2, sm: 3 }, pt: { xs: 3, sm: 4 }, pb: 2 }}>
      <Box component="section" sx={{ mb: 3, bgcolor: "#241142", color: "white", borderRadius: "24px", isolation: "isolate", overflow: "clip", position: "relative", p: { xs: 2.5, sm: 4, lg: 5 } }}>
        <Box aria-hidden sx={{ position: "absolute", right: "-5%", top: "-60%", width: "45%", height: "220%", zIndex: -1, transform: "rotate(-24deg)", opacity: { xs: .24, md: .85 }, background: "repeating-radial-gradient(ellipse at center,transparent 0 4%,#a873ff 4.3% 5%,transparent 5.3% 7%)" }} />
        <Typography sx={{ fontSize: ".75rem", color: "#dbff79", fontWeight: 800, textTransform: "uppercase", letterSpacing: ".16em", mb: 1 }}>{t("Afro-Latin nights")}</Typography>
        <Typography variant="h1" sx={{ maxWidth: { md: "68%" }, fontSize: "clamp(2.1rem,5vw,4.5rem)", visibility: placeReady ? "visible" : "hidden", overflowWrap: "anywhere" }}>
          {typed ? `${locale === "es" ? "Resultados para" : "Nights matching"} “${typed}”` :
            locale === "es" && place?.kind === "city" ? `Eventos en ${cityLabel(place.city)}` : t(headingFor(place))}
        </Typography>
        <Box sx={{ mt: 3, display: "flex", flexWrap: "wrap", gap: 1 }}>
          {typed ? (
            <Button startIcon={<Close />} onClick={() => setFilters((f) => ({ ...f, query: "" }))} sx={{ color: "#fff", bgcolor: "#ffffff19" }}>{t("Clear search")}</Button>
          ) : ([null, "edinburgh", "glasgow", "manchester"] as const).map(city => {
            const active = city ? place?.kind === "city" && place.city === city : !place;
            return <Button key={city ?? "all"} aria-pressed={active} onClick={() => choosePlace(city ? { kind: "city", city } : null)}
              sx={{ px: 2, minHeight: 44, fontSize: ".9rem", bgcolor: active ? "#dbff79" : "#362258", color: active ? "#241142" : "#fff", border: "1px solid #ffffff50", "&:hover": { bgcolor: active ? "#ebffa8" : "#51367c" } }}>
              {city ? cityLabel(city) : t("All cities")}
            </Button>;
          })}
        </Box>
      </Box>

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
          {load.state === "ready" ? `${views.length} ${locale === "es" ? (views.length === 1 ? "evento" : "eventos") : (views.length === 1 ? "night" : "nights")}` : ""}
        </Typography>
        <ToggleButtonGroup
          exclusive
          size="small"
          value={view}
          onChange={(_, v) => { if (v) { setView(v); setSelectedId(null); setHoverId(null); } }}
          aria-label={t("Show nights as")}
          sx={{
            display: "inline-flex",
            "& .MuiToggleButton-root": { minHeight: 44, px: 2, gap: 0.75, textTransform: "none", fontSize: "1rem", color: color.text.primary, borderColor: color.border.control },
            "& .Mui-selected": { bgcolor: `${color.text.primary} !important`, color: `${color.surface.canvas} !important` },
          }}
        >
          <ToggleButton value="list" aria-label={t("List")}>
            <ViewList fontSize="small" aria-hidden="true" /> {t("List")}
          </ToggleButton>
          <ToggleButton value="map" aria-label={t("Map")}>
            <MapOutlined fontSize="small" aria-hidden="true" /> {t("Map")}
          </ToggleButton>
        </ToggleButtonGroup>
      </Box>

      {/* Layout by CSS breakpoints, so nothing jumps on load: desktop = list + map side by side. */}
      <Box sx={{ display: "grid", gap: 3, gridTemplateColumns: { xs: "1fr", lg: view === "map" ? "minmax(0, 7fr) minmax(0, 5fr)" : "1fr" }, alignItems: "start" }}>
        <Box sx={{ minWidth: 0, display: { xs: view === "list" ? "block" : "none", lg: "block" } }}>{results}</Box>

        <Box sx={{ minWidth: 0, display: view === "map" ? "block" : "none" }}>
          <Box
            component="section"
            aria-label={t("Map of nights. The list shows the same nights.")}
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
                <Typography sx={{ color: color.text.secondary, textAlign: "center" }}>{t("The map shows once nights load.")}</Typography>
              </Box>
            ) : view === "map" ? (
              <>
                <NightsMapLazy nights={shownNights} place={place} selectedId={selectedId ?? hoverId} onSelect={selectFromMap} fitSignal={fitSignal} />

                {/* Map buttons, top right */}
                <Box sx={{ position: "absolute", top: 12, right: 12, zIndex: 1000, display: "flex", gap: 1 }}>
                  <Button variant="outlined" size="small" onClick={() => setFitSignal((n) => n + 1)} startIcon={<ZoomOutMap />} sx={mapButton}>
                    {t("Show all")}
                  </Button>
                  <Button
                    variant="outlined"
                    size="small"
                    onClick={nearMe}
                    disabled={locating}
                    aria-pressed={place?.kind === "near"}
                    startIcon={locating ? <CircularProgress size={16} aria-hidden="true" /> : <MyLocation />}
                    sx={mapButton}
                  >
                    {locating ? t("Finding you…") : t("Near me")}
                  </Button>
                </Box>

                {locateError ? (
                  <Alert severity="info" onClose={() => setLocateError(null)} sx={{ position: "absolute", top: 64, left: 12, right: 12, zIndex: 1001 }}>
                    {locateError}
                  </Alert>
                ) : null}

                {/* Tapped night: card over the bottom of the map */}
                {selectedView ? (
                  <MapPreview
                    view={selectedView}
                    index={selectedIndex}
                    total={views.length}
                    onPrev={() => stepSelected(-1)}
                    onNext={() => stepSelected(1)}
                    onClose={() => setSelectedId(null)}
                  />
                ) : load.state === "ready" && views.length > 0 ? (
                  <Box
                    aria-hidden="true"
                    sx={{ position: "absolute", left: "50%", bottom: 16, transform: "translateX(-50%)", zIndex: 1000, px: 2, py: 1, borderRadius: `${radius.full}px`, bgcolor: color.text.primary, color: color.surface.canvas, fontSize: "0.875rem", fontWeight: 500, whiteSpace: "nowrap", pointerEvents: "none" }}
                  >
                    {t("Tap a number to explore events")}
                  </Box>
                ) : null}
              </>
            ) : null}
          </Box>

          {/* Phones and tablets: way back to the list, and the empty or error message. */}
          <Box sx={{ mt: 2, display: { lg: "none" } }}>
            {load.state === "error" || (load.state === "ready" && views.length === 0) ? results : null}
            <Button variant="text" onClick={() => setView("list")} sx={{ mt: 1, ml: -1.5 }}>
              {t("Back to the list")}
            </Button>
          </Box>
        </Box>
      </Box>
    </Container>
  );
}
