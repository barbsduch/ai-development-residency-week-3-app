// Shared semantic colours follow the active Material UI colour scheme.
export const color = {
  action: {
    primaryBg: "var(--mui-palette-primary-main)",
    primaryBgHover: "var(--mui-palette-primary-dark)",
    primaryText: "var(--mui-palette-primary-contrastText)",
    primaryDisabledBg: "var(--mui-palette-action-disabledBackground)",
  },
  text: {
    primary: "var(--mui-palette-text-primary)",
    secondary: "var(--mui-palette-text-secondary)",
    muted: "var(--mui-palette-text-secondary)",
  },
  surface: {
    canvas: "var(--mui-palette-background-paper)",
    soft: "var(--mui-palette-background-default)",
    strong: "var(--mui-palette-action-hover)",
  },
  border: {
    hairline: "var(--mui-palette-divider)",
    control: "var(--dt-control)",
  },
  feedback: {
    error: "var(--mui-palette-error-main)",
    success: "var(--mui-palette-success-main)",
  },
  focus: "var(--mui-palette-primary-main)",
  /** Chosen filter or toggle: brand colour, readable in light and dark. */
  selected: { bg: "var(--mui-palette-primary-main)", text: "var(--mui-palette-primary-contrastText)", hover: "var(--mui-palette-primary-dark)" },
  /** Soft purple: "Saved". */
  tonal: { bg: "var(--dt-tonal-bg)", text: "var(--dt-tonal-fg)", hover: "var(--dt-tonal-hover)" },
  /** Soft green: "You're going", confirmed. */
  going: { bg: "var(--dt-going-bg)", text: "var(--dt-going-fg)", hover: "var(--dt-going-hover)" },
  brand: { logo: "#7034EA" },
} as const;

export const radius = { control: 12, card: 20, full: 9999 } as const;

// 4 px base, 8 px rhythm. MUI spacing(1) = 8 px.
export const space = { xs: 4, sm: 8, md: 12, base: 16, lg: 24, xl: 32, xxl: 48, section: 64 } as const;

export const layout = { contentMax: 1240, formMax: 440, stepMax: 560 } as const;

export const shadow = {
  /** One subtle lift for every main (filled) button. */
  button: "0 1px 2px rgba(24, 12, 48, 0.14), 0 6px 16px -6px rgba(96, 40, 207, 0.45)",
  buttonHover: "0 2px 4px rgba(24, 12, 48, 0.16), 0 10px 22px -8px rgba(96, 40, 207, 0.55)",
  card: "0 1px 2px rgba(24, 12, 48, 0.06), 0 8px 24px -12px rgba(24, 12, 48, 0.18)",
  menu: "rgba(0,0,0,0.02) 0 0 0 1px, rgba(0,0,0,0.04) 0 2px 6px 0, rgba(0,0,0,0.1) 0 4px 8px 0",
} as const;
