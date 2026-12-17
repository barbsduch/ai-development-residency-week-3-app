"use client";

import { useLanguage } from "./Language";
import IconButton from "@mui/material/IconButton";
import { useColorScheme } from "@mui/material/styles";
import Moon from "@mui/icons-material/DarkModeOutlined";
import Sun from "@mui/icons-material/LightModeOutlined";

export function ThemeSwitch() {
  const { t } = useLanguage();
  const { mode, systemMode, setMode } = useColorScheme();
  const dark = (mode === "system" ? systemMode : mode) === "dark";
  const next = dark ? "light" : "dark";
  return (
    <IconButton aria-label={t(`Switch to ${next} mode`)} onClick={() => setMode(next)} sx={{ width: 44, height: 44 }}>
      {dark ? <Sun /> : <Moon />}
    </IconButton>
  );
}
