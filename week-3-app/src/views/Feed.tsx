"use client";

import { useLanguage } from "@/components/Language";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Box from "@mui/material/Box";
import Checkbox from "@mui/material/Checkbox";
import FormControlLabel from "@mui/material/FormControlLabel";
import CircularProgress from "@mui/material/CircularProgress";
import Button from "@mui/material/Button";
import Container from "@mui/material/Container";
import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import Typography from "@mui/material/Typography";
import useMediaQuery from "@mui/material/useMediaQuery";
import { useTheme } from "@mui/material/styles";
import Close from "@mui/icons-material/Close";
import Style from "@mui/icons-material/Style";
import AutoAwesome from "@mui/icons-material/AutoAwesome";
import NextLink from "next/link";
import MapOutlined from "@mui/icons-material/MapOutlined";
import MyLocation from "@mui/icons-material/MyLocation";
import ZoomOutMap from "@mui/icons-material/ZoomOutMap";
import ViewList from "@mui/icons-material/ViewAgendaOutlined";
import { applyFilters, cityLabel, extraFilterCount, MAIN_CITIES } from "@/lib/nights/format";
import { listNights, listPublicNights } from "@/lib/nights/repository";
import { useAuth } from "@/lib/auth/AuthContext";
import { EMPTY_FILTERS, type Night, type Place } from "@/lib/nights/types";
import { useSearch } from "@/lib/nights/SearchContext";
import { CARD_GRID, FeedEmpty, FeedError, FeedSkeleton } from "@/components/feed/FeedStates";
import { FiltersButton, WhenChips } from "@/components/feed/FeedFilters";
import { LocationError, useLocationChoice } from "@/components/feed/PlaceChooser";
import { NightCard } from "@/components/feed/NightCard";
import { NightsMapLazy } from "@/components/feed/NightsMapLazy";
import { MapPreview } from "@/components/feed/MapPreview";
import { FindMyNight } from "@/components/feed/FindMyNight";
import { color, layout, radius, shadow } from "@/theme/tokens";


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
  const signedIn = !!useAuth().account;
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
  const [now, setNow] = useState(() => new Date());
  const lastFetch = useRef(0);
  const request = useRef(0);
  const { locating, locate, cancel } = useLocationChoice(place, (near) => {
    setPlace(near);
    // Text searches span every city. A deliberate "Near me" starts a local search.
    setFilters(f => f.query ? { ...f, query: "" } : f);
  });

  const fetchNights = useCallback(async (background = false) => {
    const id = ++request.current;
    lastFetch.current = Date.now();
    if (!background) setLoad({ state: "loading" });
    try {
      const nights = signedIn ? await listNights() : await listPublicNights();
      if (request.current === id) {
        setNow(new Date());
        setLoad({ state: "ready", nights });
      }
    } catch {
      if (request.current === id) setLoad(previous => background && previous.state === "ready" ? previous : { state: "error" });
    }
  }, [signedIn]);

  useEffect(() => {
    fetchNights();
    // Re-evaluate date filters and closing times without polling the database.
    const tick = window.setInterval(() => {
      if (!document.hidden) setNow(new Date());
    }, 60_000);
    const resume = () => {
      if (document.hidden) return;
      setNow(new Date());
      if (Date.now() - lastFetch.current > 120_000) fetchNights(true);
    };
    document.addEventListener("visibilitychange", resume);
    return () => {
      window.clearInterval(tick);
      document.removeEventListener("visibilitychange", resume);
    };
  }, [fetchNights]);

  useEffect(() => {
    setSelectedId(null);
    setHoverId(null);
    setVisibleCount(18);
  }, [place, filters]);

  function choosePlace(p: Place | null) {
    cancel();
    setPlace(p);
  }

  const views = useMemo(
    () => (load.state === "ready" ? applyFilters(load.nights, place, filters, now) : []),
    [load, place, filters, now],
  );
  const shownNights = useMemo(() => views.map((v) => v.night), [views]);

  // Map as a filter (like Airbnb): while the map is open, the list shows only
  // nights inside the area on screen. Switch it off to see everything.
  const [area, setArea] = useState<{ s: number; w: number; n: number; e: number } | null>(null);
  const [followMap, setFollowMap] = useState(true);
  const onBounds = useCallback((b: { getSouth(): number; getWest(): number; getNorth(): number; getEast(): number }) => {
    setArea({ s: b.getSouth(), w: b.getWest(), n: b.getNorth(), e: b.getEast() });
  }, []);
  const areaOn = view === "map" && followMap && !!area;
  const listViews = useMemo(
    () => (areaOn && area ? views.filter(({ night: n }) => n.latitude >= area.s && n.latitude <= area.n && n.longitude >= area.w && n.longitude <= area.e) : views),
    [areaOn, area, views],
  );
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

  const selectedView = views.find((v) => v.night.id === selectedId) ?? null;
  const selectedIndex = views.findIndex((v) => v.night.id === selectedId);

  let results: React.ReactNode;
  if (load.state === "loading") results = <FeedSkeleton count={wide ? 4 : 2} />;
  else if (load.state === "error") results = <FeedError onRetry={() => fetchNights()} />;
  else if (views.length === 0)
    results = filtersOn ? (
      <FeedEmpty
        title={t("No nights match")}
        body={t(typed ? "Check the spelling, or try a venue, organiser, dance or city." : "Try another day, or fewer filters.")}
        actions={[
          { label: t("Clear filters"), onClick: () => setFilters(EMPTY_FILTERS) },
          ...(place && !typed ? [{ label: t("Show all cities"), onClick: () => choosePlace(null) }] : []),
        ]}
      />
    ) : (
      <FeedEmpty
        title={t(place?.kind === "near" ? "No nights near you yet" : "No nights here yet")}
        body={t("Dance Tonight is starting in Edinburgh, Glasgow, Manchester, Liverpool and London. More cities soon.")}
        actions={place ? [{ label: t("Show all cities"), onClick: () => choosePlace(null) }] : [{ label: t("Try again"), onClick: () => fetchNights() }]}
      />
    );
  else
    results = (
      <>
        <Box component="ul" sx={{ ...CARD_GRID, gridTemplateColumns: { ...CARD_GRID.gridTemplateColumns, md: wide && view === "map" ? "repeat(2,minmax(0,1fr))" : "repeat(3,minmax(0,1fr))" }, listStyle: "none", p: 0, m: 0 }} aria-label={t("Nights")}>
          {listViews.slice(0, visibleCount).map(({ night, miles }) => (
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
        {visibleCount < listViews.length && (
          <Box sx={{ textAlign: "center", mt: 3 }}>
            <Button variant="outlined" onClick={() => setVisibleCount(n => n + 18)}>
              {t("Show more events")} ({listViews.length - visibleCount})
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
          ) : [null, ...MAIN_CITIES].map(city => {
            const active = city ? place?.kind === "city" && place.city === city : !place;
            return <Button key={city ?? "all"} aria-pressed={active} onClick={() => choosePlace(city ? { kind: "city", city } : null)}
              sx={{ px: 2, minHeight: 44, fontSize: ".9rem", bgcolor: active ? "#dbff79" : "#362258", color: active ? "#241142" : "#fff", border: "1px solid #ffffff50", "&:hover": { bgcolor: active ? "#ebffa8" : "#51367c" } }}>
              {city ? cityLabel(city) : t("All cities")}
            </Button>;
          })}
        </Box>
        <Box sx={{ mt: 2, display: "flex", flexWrap: "wrap", gap: 1 }}>
          <Button component={NextLink} href="/swipe" startIcon={<Style />} sx={{ color: "#dbff79", fontWeight: 700, px: 1.5, "&:hover": { bgcolor: "#ffffff14" } }}>{t("Swipe the week")}</Button>
          <Button component={NextLink} href="/quiz" startIcon={<AutoAwesome />} sx={{ color: "#dbff79", fontWeight: 700, px: 1.5, "&:hover": { bgcolor: "#ffffff14" } }}>{t("Which dance suits you?")}</Button>
        </Box>
      </Box>

      <FindMyNight nights={load.state === "ready" ? load.nights : null} signedIn={signedIn} city={place?.kind === "city" ? place.city : null} />

      {/* Filters */}
      <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2, minWidth: 0 }}>
        <FiltersButton value={filters} onChange={setFilters} />
        <Box sx={{ width: "1px", alignSelf: "stretch", my: 1, bgcolor: color.border.hairline, flexShrink: 0 }} aria-hidden="true" />
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <WhenChips value={filters.when} onChange={(when) => setFilters((f) => ({ ...f, when }))} />
        </Box>
      </Box>

      {shownNights.some(night => night.isDemo) && (
        <Typography variant="body2" sx={{ color: color.text.secondary, mb: 1 }}>
          {t("Demo listings are for testing. Check event details before travelling.")}
        </Typography>
      )}

      {/* Count + list/map switch */}
      <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 2, mb: 2, minHeight: 48 }}>
        <Typography role="status" aria-live="polite" sx={{ fontWeight: 600 }}>
          {load.state === "ready"
            ? `${listViews.length} ${locale === "es" ? (listViews.length === 1 ? "evento" : "eventos") : (listViews.length === 1 ? "night" : "nights")}${areaOn ? (locale === "es" ? " en esta zona" : " in this area") : ""}`
            : ""}
        </Typography>
        <ToggleButtonGroup
          exclusive
          size="small"
          value={view}
          onChange={(_, v) => { if (v) { cancel(); setView(v); setSelectedId(null); setHoverId(null); } }}
          aria-label={t("Show nights as")}
          sx={{
            display: "inline-flex",
            "& .MuiToggleButton-root": { minHeight: 44, px: 2, gap: 0.75, textTransform: "none", fontSize: "1rem", color: color.text.primary, borderColor: color.border.control },
            "& .Mui-selected": { bgcolor: `${color.selected.bg} !important`, color: `${color.selected.text} !important` },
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
                <NightsMapLazy nights={shownNights} place={typed ? null : place} selectedId={selectedView?.night.id ?? null} hoverId={hoverId} onSelect={selectFromMap} fitSignal={fitSignal} onBounds={onBounds} />

                {/* Desktop: the list beside the map follows the area on screen. */}
                {wide ? (
                  <Box sx={{ position: "absolute", top: 12, left: 56, zIndex: 1000, bgcolor: color.surface.canvas, borderRadius: `${radius.full}px`, boxShadow: shadow.card, pl: 0.5, pr: 1.5 }}>
                    <FormControlLabel
                      control={<Checkbox size="small" checked={followMap} onChange={(e) => setFollowMap(e.target.checked)} />}
                      label={t("List follows the map")}
                      sx={{ m: 0, minHeight: 40, "& .MuiFormControlLabel-label": { fontSize: "0.875rem", fontWeight: 600 } }}
                    />
                  </Box>
                ) : null}

                {/* Map buttons, top right */}
                <Box sx={{ position: "absolute", top: 12, right: 12, zIndex: 1000, display: "flex", gap: 1 }}>
                  <Button variant="outlined" size="small" onClick={() => { setSelectedId(null); setHoverId(null); setFitSignal((n) => n + 1); }} startIcon={<ZoomOutMap />} sx={mapButton}>
                    {t("Show all")}
                  </Button>
                  <Button
                    variant="outlined"
                    size="small"
                    onClick={locate}
                    disabled={locating === "finding"}
                    aria-pressed={!typed && place?.kind === "near"}
                    startIcon={locating === "finding" ? <CircularProgress size={16} aria-hidden="true" /> : <MyLocation />}
                    sx={mapButton}
                  >
                    {locating === "finding" ? t("Finding you…") : t("Near me")}
                  </Button>
                </Box>

                {locating === "denied" || locating === "failed" ? (
                  <Box sx={{ position: "absolute", top: 64, left: 12, right: 12, zIndex: 1001 }}>
                    <LocationError denied={locating === "denied"} onClose={cancel} />
                  </Box>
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
                    sx={{ position: "absolute", left: "50%", bottom: 40, transform: "translateX(-50%)", zIndex: 1000, px: 2, py: 1, borderRadius: `${radius.full}px`, bgcolor: color.text.primary, color: color.surface.canvas, fontSize: "0.875rem", fontWeight: 500, whiteSpace: "nowrap", pointerEvents: "none" }}
                  >
                    {area
                      ? `${listViews.length} ${locale === "es" ? (listViews.length === 1 ? "evento aquí" : "eventos aquí") : listViews.length === 1 ? "night here" : "nights here"} · ${t("Tap a pin")}`
                      : t("Tap a pin to explore events")}
                  </Box>
                ) : null}
              </>
            ) : null}
          </Box>

          {/* Phones and tablets: way back to the list, and the empty or error message. */}
          <Box sx={{ mt: 2, display: { lg: "none" } }}>
            {load.state === "error" || (load.state === "ready" && views.length === 0) ? results : null}
            <Button variant="text" onClick={() => { cancel(); setSelectedId(null); setView("list"); }} sx={{ mt: 1, ml: -1.5 }}>
              {t("Back to the list")}
            </Button>
          </Box>
        </Box>
      </Box>
    </Container>
  );
}
