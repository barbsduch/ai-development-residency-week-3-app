"use client";

import { useLanguage } from "./Language";
import IconButton from "@mui/material/IconButton";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import MenuItem from "@mui/material/MenuItem";
import Switch from "@mui/material/Switch";
import { useColorScheme } from "@mui/material/styles";
import Moon from "@mui/icons-material/DarkModeOutlined";
import Sun from "@mui/icons-material/LightModeOutlined";

function useDarkMode() {
  const { mode, systemMode, setMode } = useColorScheme();
  const dark = (mode === "system" ? systemMode : mode) === "dark";
  return { dark, toggle: () => setMode(dark ? "light" : "dark") };
}

/** Icon button: only for wide screens when signed out (there is no menu to put it in). */
export function ThemeSwitch() {
  const { t } = useLanguage();
  const { dark, toggle } = useDarkMode();
  const next = dark ? "light" : "dark";
  return (
    <IconButton aria-label={t(`Switch to ${next} mode`)} onClick={toggle} sx={{ width: 44, height: 44 }}>
      {dark ? <Sun /> : <Moon />}
    </IconButton>
  );
}

/**
 * "Dark mode" row with an on/off switch, for the profile menu ("menu") and the
 * phone menu panel ("list"). Settings sit with settings, not in the top bar.
 */
export function ThemeRow({ as }: { as: "menu" | "list" }) {
  const { t } = useLanguage();
  const { dark, toggle } = useDarkMode();
  const content = (
    <>
      <ListItemIcon sx={{ minWidth: 36, color: "inherit" }}>{dark ? <Moon /> : <Sun />}</ListItemIcon>
      <ListItemText primary={t("Dark mode")} slotProps={as === "list" ? { primary: { sx: { fontSize: "1.0625rem" } } } : undefined} />
      <Switch edge="end" size="small" checked={dark} tabIndex={-1} aria-hidden="true" sx={{ pointerEvents: "none", ml: 1 }} />
    </>
  );
  return as === "menu" ? (
    <MenuItem role="menuitemcheckbox" aria-checked={dark} onClick={toggle} sx={{ minHeight: 44 }}>
      {content}
    </MenuItem>
  ) : (
    <ListItemButton role="switch" aria-checked={dark} onClick={toggle} sx={{ minHeight: 52, px: 3 }}>
      {content}
    </ListItemButton>
  );
}
