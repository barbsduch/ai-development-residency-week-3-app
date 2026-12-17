"use client";

import { useLanguage } from "@/components/Language";

import { useState } from "react";
import Badge from "@mui/material/Badge";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Checkbox from "@mui/material/Checkbox";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import FormControlLabel from "@mui/material/FormControlLabel";
import IconButton from "@mui/material/IconButton";
import Radio from "@mui/material/Radio";
import RadioGroup from "@mui/material/RadioGroup";
import Typography from "@mui/material/Typography";
import useMediaQuery from "@mui/material/useMediaQuery";
import { useTheme } from "@mui/material/styles";
import Close from "@mui/icons-material/Close";
import Tune from "@mui/icons-material/Tune";
import { DANCE_LEVELS, DANCE_STYLES } from "@/lib/options";
import { extraFilterCount, WHEN_OPTIONS } from "@/lib/nights/format";
import { EMPTY_FILTERS, type Filters } from "@/lib/nights/types";
import { color, radius } from "@/theme/tokens";

/** Day chips are secondary to the city choice: smaller and lighter. */
const pill = { borderRadius: `${radius.full}px`, px: 1.75, minHeight: 38, fontSize: "0.875rem", fontWeight: 600, whiteSpace: "nowrap", flexShrink: 0 } as const;

/** Chosen pill: brand colour with readable text, in light and dark, also on hover. */
export const pillOn = {
  bgcolor: color.selected.bg,
  color: color.selected.text,
  borderColor: color.selected.bg,
  "&:hover": { bgcolor: color.selected.hover, borderColor: color.selected.hover, color: color.selected.text },
} as const;

/** Day chips. Scroll sideways on phones; every chip is a real button with aria-pressed. */
export function WhenChips({
  value,
  onChange,
  wrap = false,
}: {
  value: Filters["when"];
  onChange: (w: Filters["when"]) => void;
  /** Wrap onto more lines instead of scrolling sideways. */
  wrap?: boolean;
}) {
  const { t } = useLanguage();
  return (
    <Box
      role="group"
      aria-label={t("When")}
      sx={{
        display: "flex",
        gap: 1,
        flexWrap: wrap ? "wrap" : "nowrap",
        overflowX: wrap ? "visible" : "auto",
        py: 0.5,
        px: 0.5,
        mx: -0.5,
        scrollbarWidth: "none",
        "&::-webkit-scrollbar": { display: "none" },
      }}
    >
      {WHEN_OPTIONS.map((o) => {
        const on = value === o.value;
        return (
          <Button key={o.value} variant="outlined" aria-pressed={on} onClick={() => onChange(o.value)} sx={{ ...pill, ...(on ? pillOn : null) }}>
            {t(o.label)}
          </Button>
        );
      })}
    </Box>
  );
}

/** "Filters" button + dialog: dance styles, level, free entry. */
export function FiltersButton({ value, onChange }: { value: Filters; onChange: (f: Filters) => void }) {
  const { t } = useLanguage();
  const theme = useTheme();
  const phone = useMediaQuery(theme.breakpoints.down("sm"));
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<Filters>(value);
  const count = extraFilterCount(value);

  function openDialog() {
    setDraft(value);
    setOpen(true);
  }
  function toggleStyle(s: (typeof DANCE_STYLES)[number]["value"]) {
    setDraft((d) => ({ ...d, styles: d.styles.includes(s) ? d.styles.filter((x) => x !== s) : [...d.styles, s] }));
  }

  return (
    <>
      <Badge badgeContent={count} color="primary" overlap="rectangular" sx={{ flexShrink: 0, "& .MuiBadge-badge": { fontWeight: 600 } }}>
        <Button
          variant="outlined"
          onClick={openDialog}
          startIcon={<Tune />}
          aria-label={count ? `Filters, ${count} on` : t("Filters")}
          sx={pill}
        >
          {t("Filters")}
        </Button>
      </Badge>
      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm" fullScreen={phone} aria-labelledby="filters-title">
        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", pr: 1, pt: 1, borderBottom: `1px solid ${color.border.hairline}` }}>
          <DialogTitle id="filters-title" component="h2" variant="h2">
            {t("Filters")}
          </DialogTitle>
          <IconButton aria-label={t("Close")} onClick={() => setOpen(false)} sx={{ width: 48, height: 48 }}>
            <Close />
          </IconButton>
        </Box>
        <DialogContent sx={{ py: 3 }}>
          <Box component="fieldset" sx={{ border: 0, p: 0, m: 0, mb: 3 }}>
            <Typography component="legend" sx={{ fontWeight: 600, mb: 1 }}>
              {t("Dance styles")}
            </Typography>
            <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr 1fr", sm: "1fr 1fr 1fr" }, columnGap: 1 }}>
              {DANCE_STYLES.map((s) => (
                <FormControlLabel
                  key={s.value}
                  control={<Checkbox checked={draft.styles.includes(s.value)} onChange={() => toggleStyle(s.value)} />}
                  label={t(s.label)}
                />
              ))}
            </Box>
          </Box>

          <Box component="fieldset" sx={{ border: 0, p: 0, m: 0, mb: 3 }}>
            <Typography component="legend" sx={{ fontWeight: 600, mb: 1 }}>
              {t("Level")}
            </Typography>
            <RadioGroup
              value={draft.level ?? "any"}
              onChange={(e) => setDraft((d) => ({ ...d, level: e.target.value === "any" ? null : (e.target.value as Filters["level"]) }))}
              sx={{ display: "grid", gridTemplateColumns: { xs: "1fr 1fr", sm: "1fr 1fr 1fr" }, columnGap: 1 }}
            >
              <FormControlLabel value="any" control={<Radio />} label={t("Any level")} />
              {DANCE_LEVELS.map((l) => (
                <FormControlLabel key={l.value} value={l.value} control={<Radio />} label={t(l.label)} />
              ))}
            </RadioGroup>
          </Box>

          <Box component="fieldset" sx={{ border: 0, p: 0, m: 0 }}>
            <Typography component="legend" sx={{ fontWeight: 600, mb: 1 }}>
              {t("Price")}
            </Typography>
            <FormControlLabel
              control={<Checkbox checked={draft.freeOnly} onChange={(e) => setDraft((d) => ({ ...d, freeOnly: e.target.checked }))} />}
              label={t("Free entry only")}
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2, borderTop: `1px solid ${color.border.hairline}`, justifyContent: "space-between" }}>
          <Button variant="text" onClick={() => setDraft({ ...EMPTY_FILTERS, when: draft.when, query: draft.query })}>
            {t("Clear all")}
          </Button>
          <Button
            variant="contained"
            onClick={() => {
              onChange(draft);
              setOpen(false);
            }}
          >
            {t("Show nights")}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
