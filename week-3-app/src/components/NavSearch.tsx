"use client";

import { useLanguage } from "@/components/Language";

// Search in the nav: Where · When · Style. One panel to change all three, then "Show nights".
import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import ButtonBase from "@mui/material/ButtonBase";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import IconButton from "@mui/material/IconButton";
import InputAdornment from "@mui/material/InputAdornment";
import InputBase from "@mui/material/InputBase";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import useMediaQuery from "@mui/material/useMediaQuery";
import { useTheme } from "@mui/material/styles";
import Close from "@mui/icons-material/Close";
import Search from "@mui/icons-material/Search";
import { DANCE_STYLES, labelFor } from "@/lib/options";
import { WHEN_OPTIONS } from "@/lib/nights/format";
import { useSearch } from "@/lib/nights/SearchContext";
import { EMPTY_FILTERS, type Filters, type Place } from "@/lib/nights/types";
import { pillOn, WhenChips } from "@/components/feed/FeedFilters";
import { PlaceChooser, placeLabel } from "@/components/feed/PlaceChooser";
import { color, radius } from "@/theme/tokens";

type Section = "what" | "where" | "when" | "style";

function whenText(f: Filters) {
  return f.when === "any" ? "Any day" : (WHEN_OPTIONS.find((o) => o.value === f.when)?.label ?? "Any day");
}
function styleText(f: Filters) {
  if (f.styles.length === 0) return "Any style";
  const first = labelFor(DANCE_STYLES, f.styles[0]) ?? "";
  return f.styles.length === 1 ? first : `${first} +${f.styles.length - 1}`;
}

function SearchPanel({
  open,
  focus,
  onClose,
}: {
  open: boolean;
  focus: Section;
  onClose: () => void;
}) {
  const { t } = useLanguage();
  const theme = useTheme();
  const phone = useMediaQuery(theme.breakpoints.down("sm"));
  const router = useRouter();
  const pathname = usePathname();
  const { place, setPlace, filters, setFilters } = useSearch();
  const [draftPlace, setDraftPlace] = useState<Place | null>(place);
  const [draft, setDraft] = useState<Filters>(filters);

  function apply() {
    setPlace(draftPlace);
    setFilters(draft);
    onClose();
    if (pathname !== "/") router.push("/");
  }

  const section = (id: Section, title: string, children: React.ReactNode) => (
    <Box component="section" aria-labelledby={`search-${id}`} sx={{ py: 2.5, borderBottom: id === "style" ? 0 : `1px solid ${color.border.hairline}` }}>
      <Typography component="h3" id={`search-${id}`} sx={{ fontWeight: 600, fontSize: "1.0625rem", mb: 1.5 }}>
        {title}
      </Typography>
      {children}
    </Box>
  );

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      fullScreen={phone}
      aria-labelledby="search-title"
      slotProps={{
        transition: {
          onEntered: () => document.getElementById(`search-${focus}`)?.scrollIntoView({ block: "start" }),
        },
      }}
    >
      <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", pr: 1, pt: 1, borderBottom: `1px solid ${color.border.hairline}` }}>
        <DialogTitle id="search-title" component="h2" variant="h2">
          {t("Find nights")}
        </DialogTitle>
        <IconButton aria-label={t("Close")} onClick={onClose} sx={{ width: 48, height: 48 }}>
          <Close />
        </IconButton>
      </Box>
      <DialogContent sx={{ py: 0 }}>
        <Box component="form" role="search" onSubmit={(e) => { e.preventDefault(); apply(); }} sx={{ pt: 2.5, pb: 1 }}>
          <TextField
            id="search-what"
            label={t("Search")}
            placeholder={t("Night, venue, organiser or area")}
            value={draft.query}
            onChange={(e) => setDraft((d) => ({ ...d, query: e.target.value }))}
            autoFocus={focus === "what"}
            autoComplete="off"
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <Search aria-hidden="true" />
                  </InputAdornment>
                ),
              },
              htmlInput: { enterKeyHint: "search" },
            }}
          />
          <Typography variant="body2" sx={{ color: color.text.muted, mt: 1 }}>
            {t("Typing searches every city.")}
          </Typography>
        </Box>
        {section("where", t("Where"), <PlaceChooser value={draftPlace} onChoose={setDraftPlace} />)}
        {section("when", t("When"), <WhenChips wrap value={draft.when} onChange={(when) => setDraft((d) => ({ ...d, when }))} />)}
        {section(
          "style",
          t("Dance style"),
          <Box role="group" aria-labelledby="search-style" sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
            {DANCE_STYLES.map((s) => {
              const on = draft.styles.includes(s.value);
              return (
                <Button
                  key={s.value}
                  variant="outlined"
                  aria-pressed={on}
                  onClick={() =>
                    setDraft((d) => ({ ...d, styles: on ? d.styles.filter((x) => x !== s.value) : [...d.styles, s.value] }))
                  }
                  sx={{ borderRadius: `${radius.full}px`, px: 2, minHeight: 44, ...(on ? pillOn : null) }}
                >
                  {t(s.label)}
                </Button>
              );
            })}
          </Box>,
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2, borderTop: `1px solid ${color.border.hairline}`, justifyContent: "space-between" }}>
        <Button
          variant="text"
          onClick={() => {
            setDraftPlace(null);
            setDraft(EMPTY_FILTERS);
          }}
        >
          {t("Clear all")}
        </Button>
        <Button variant="contained" startIcon={<Search />} onClick={apply}>
          {t("Show nights")}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

/** Desktop: three-part pill. Phone: one full-width bar. Both open the same panel. */
export function NavSearch({ variant }: { variant: "desktop" | "phone" }) {
  const { t } = useLanguage();
  const { place, placeReady, filters, setFilters } = useSearch();
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState<Section | null>(null);
  const where = placeReady ? t(placeLabel(filters.query.trim() ? null : place)) : " ";
  const when = t(whenText(filters));
  const style = t(styleText(filters));

  const panel = open ? <SearchPanel open focus={open} onClose={() => setOpen(null)} /> : null;

  if (variant === "phone")
    return (
      <>
        <ButtonBase
          onClick={() => setOpen("what")}
          // Week 9 (WCAG 2.5.3 Label in Name): no aria-label, so the name read aloud is the
          // words on screen and voice users can say what they see.
          sx={{
            width: "100%",
            minHeight: 48,
            px: 2,
            gap: 1.5,
            justifyContent: "flex-start",
            borderRadius: `${radius.full}px`,
            border: `1px solid ${color.border.control}`,
            bgcolor: color.surface.canvas,
            "&.Mui-focusVisible": { outline: `2px solid ${color.focus}`, outlineOffset: 2 },
          }}
        >
          <Search aria-hidden="true" />
          <Box sx={{ textAlign: "left", minWidth: 0 }}>
            <Typography sx={{ fontWeight: 600, lineHeight: 1.2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              {filters.query ? `“${filters.query}”` : t("Search nights, venues…")}
            </Typography>
            <Typography variant="body2" sx={{ color: color.text.secondary, lineHeight: 1.3, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              {[where.trim(), when, style].filter(Boolean).join(" · ")}
            </Typography>
          </Box>
        </ButtonBase>
        {panel}
      </>
    );

  const seg = (id: Section, label: string, value: string, last = false) => (
    <ButtonBase
      onClick={() => setOpen(id)}
      // Week 9 (WCAG 2.5.3): the visible words are the name; "Change" is added for screen readers.
      sx={{
        flexDirection: "column",
        alignItems: "flex-start",
        px: 2,
        py: 0.75,
        minHeight: 48,
        borderRight: last ? 0 : `1px solid ${color.border.hairline}`,
        textAlign: "left",
        "&:hover": { bgcolor: color.surface.strong },
        "&.Mui-focusVisible": { outline: `2px solid ${color.focus}`, outlineOffset: -2 },
      }}
    >
      <Typography component="span" sx={{ fontSize: "0.75rem", fontWeight: 600, lineHeight: 1.2 }}>
        {label}<span className="visually-hidden">: </span>
      </Typography>
      <Typography component="span" variant="body2" sx={{ color: color.text.secondary, whiteSpace: "nowrap", lineHeight: 1.3 }}>
        {value}<span className="visually-hidden">. {t("Change")}</span>
      </Typography>
    </ButtonBase>
  );

  return (
    <>
      <Box
        role="search"
        aria-label={t("Find nights")}
        sx={{
          display: "inline-flex",
          alignItems: "center",
          borderRadius: `${radius.full}px`,
          border: `1px solid ${color.border.control}`,
          overflow: "hidden",
          bgcolor: color.surface.canvas,
        }}
      >
        <Box
          component="form"
          onSubmit={(e) => {
            e.preventDefault();
            if (pathname !== "/") router.push("/");
          }}
          sx={{ display: "flex", alignItems: "center", pl: 2, pr: 1, borderRight: `1px solid ${color.border.hairline}`, minHeight: 48 }}
        >
          <InputBase
            value={filters.query}
            onChange={(e) => setFilters((f) => ({ ...f, query: e.target.value }))}
            placeholder={t("Search nights, venues…")}
            inputProps={{ "aria-label": t("Search nights, venues, organisers or areas"), enterKeyHint: "search" }}
            sx={{ width: { md: 170, lg: 210 }, fontSize: "0.9375rem" }}
          />
          {filters.query ? (
            <IconButton aria-label={t("Clear search")} size="small" onClick={() => setFilters((f) => ({ ...f, query: "" }))} sx={{ width: 32, height: 32 }}>
              <Close fontSize="small" />
            </IconButton>
          ) : null}
        </Box>
        {seg("where", t("Where"), where)}
        <Box sx={{ display: { md: "none", lg: "flex" } }}>{seg("when", t("When"), when, true)}</Box>
        <IconButton
          aria-label={t("Search")}
          onClick={() => (pathname !== "/" ? router.push("/") : setOpen("where"))}
          sx={{ width: 40, height: 40, mx: 0.75, bgcolor: color.text.primary, color: color.surface.canvas, "&:hover": { bgcolor: "#000" } }}
        >
          <Search fontSize="small" />
        </IconButton>
      </Box>
      {panel}
    </>
  );
}
