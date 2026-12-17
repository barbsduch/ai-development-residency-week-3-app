"use client";

import { createTheme } from "@mui/material/styles";
import { color, radius, shadow } from "./tokens";

const fontFamily = "var(--font-inter), system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";

const focusRing = {
  outline: `2px solid ${color.focus}`,
  outlineOffset: 2,
};

export const theme = createTheme({
  cssVariables: { colorSchemeSelector: "class" },
  colorSchemes: {
    light: { palette: {
      primary: { main: "#6028cf", dark: "#4915aa", contrastText: "#fff" },
      text: { primary: "#1b1727", secondary: "#635e70" },
      background: { default: "#f8f7fb", paper: "#ffffff" },
      divider: "#e3dfeb",
    } },
    dark: { palette: {
      primary: { main: "#c2a6ff", dark: "#dac7ff", contrastText: "#1e1037" },
      text: { primary: "#faf8ff", secondary: "#c1bbce" },
      background: { default: "#100e16", paper: "#1c1925" },
      divider: "#393544",
    } },
  },
  shape: { borderRadius: radius.control },
  spacing: 8,
  typography: {
    fontFamily,
    h1: { fontSize: "clamp(2rem, 4vw, 3rem)", fontWeight: 800, lineHeight: 1.1, letterSpacing: "-0.05em" },
    h2: { fontSize: "1.25rem", fontWeight: 600, lineHeight: 1.3 },
    h3: { fontSize: "1rem", fontWeight: 600, lineHeight: 1.4 },
    body1: { fontSize: "1rem", lineHeight: 1.5 },
    body2: { fontSize: "0.875rem", lineHeight: 1.45 },
    button: { fontSize: "1rem", fontWeight: 650, textTransform: "none" },
  },
  transitions: {
    // Respect "reduce motion": keep everything short; globals.css removes motion entirely when reduced.
    duration: { shortest: 100, shorter: 150, short: 150, standard: 200, complex: 200, enteringScreen: 200, leavingScreen: 150 },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: { color: color.text.primary, backgroundColor: color.surface.soft },
        "*:focus-visible": focusRing,
      },
    },
    // Every clickable (icon buttons, toggles, the heart) shows the same keyboard focus ring.
    MuiButtonBase: { defaultProps: { disableRipple: true }, styleOverrides: { root: { "&.Mui-focusVisible": focusRing } } },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: {
          minHeight: 48, paddingLeft: 24, paddingRight: 24, borderRadius: 999,
          transition: "background-color 150ms, box-shadow 150ms, transform 150ms, border-color 150ms",
          "&.Mui-focusVisible": focusRing,
        },
        /** Secondary actions (account settings, card actions): smaller and lighter. */
        sizeSmall: { minHeight: 40, paddingLeft: 16, paddingRight: 16, fontSize: "0.875rem" },
        outlined: {
          color: color.text.primary,
          borderColor: color.border.control,
          "&:hover": { borderColor: color.text.primary, backgroundColor: color.surface.strong },
        },
        text: {
          color: color.text.primary,
          paddingLeft: 12,
          paddingRight: 12,
          "&:hover": { backgroundColor: color.surface.strong, textDecoration: "underline" },
        },
        contained: {
          boxShadow: shadow.button,
          "&:hover": { boxShadow: shadow.buttonHover, transform: "translateY(-1px)" },
          "&:active": { transform: "none", boxShadow: shadow.button },
          "&.Mui-disabled": { boxShadow: "none" },
          "&.MuiButton-colorPrimary.Mui-disabled": { backgroundColor: color.action.primaryDisabledBg, color: color.text.secondary },
        },
      },
    },
    MuiLink: {
      defaultProps: { underline: "always" },
      styleOverrides: { root: { color: color.text.primary, textUnderlineOffset: 3, "&:hover": { color: color.action.primaryBgHover } } },
    },
    MuiTextField: { defaultProps: { fullWidth: true } },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: radius.control,
          "& .MuiOutlinedInput-notchedOutline": { borderColor: color.border.control },
          "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: color.text.primary },
        },
      },
    },
    MuiFormHelperText: { styleOverrides: { root: { marginLeft: 0, fontSize: "0.875rem" } } },
    MuiFormLabel: { styleOverrides: { root: { color: color.text.primary } } },
    MuiCheckbox: { styleOverrides: { root: { color: color.border.control, padding: 10 } } },
    MuiRadio: { styleOverrides: { root: { color: color.border.control, padding: 10 } } },
    MuiFormControlLabel: { styleOverrides: { root: { minHeight: 44, marginLeft: -10 } } },
    MuiCard: {
      defaultProps: { variant: "outlined" },
      styleOverrides: { root: { borderRadius: radius.card, borderColor: color.border.hairline } },
    },
    MuiPaper: { styleOverrides: { rounded: { borderRadius: radius.card } } },
    MuiMenu: { styleOverrides: { paper: { boxShadow: shadow.menu } } },
    MuiDialog: { styleOverrides: { paper: { borderRadius: radius.card } } },
    MuiAppBar: {
      defaultProps: { elevation: 0, color: "inherit" },
      styleOverrides: { root: { borderBottom: `1px solid ${color.border.hairline}`, backgroundColor: color.surface.canvas } },
    },
    MuiAlert: { styleOverrides: { root: { borderRadius: radius.control, alignItems: "flex-start" } } },
    MuiLinearProgress: { styleOverrides: { root: { height: 6, borderRadius: 3, backgroundColor: color.surface.strong } } },
  },
});
