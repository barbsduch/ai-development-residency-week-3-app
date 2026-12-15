// Design tokens from DESIGN.md (repo root). Screens use the semantic tokens only.
// Primitive → semantic → component (component tokens live in theme.ts overrides).

export const primitive = {
  orange100: "#FFEDD5",
  /** Logo tile only (bright; too light for white text). */
  orange500: "#F76707",
  /** Buttons, links, focus: white text on it is 4.7:1 (WCAG AA). */
  orange600: "#C84B11",
  orange700: "#9A3412",
  ink: "#222222",
  grey800: "#3F3F3F",
  grey600: "#6A6A6A",
  grey500: "#8C8C8C",
  grey300: "#DDDDDD",
  grey100: "#F2F2F2",
  grey50: "#F7F7F7",
  white: "#FFFFFF",
  red700: "#C13515",
  green700: "#0B7A3E",
} as const;

export const color = {
  action: {
    primaryBg: primitive.orange600,
    primaryBgHover: primitive.orange700,
    primaryText: primitive.white,
    primaryDisabledBg: primitive.orange100,
  },
  text: {
    primary: primitive.ink,
    secondary: primitive.grey800,
    muted: primitive.grey600,
  },
  surface: {
    canvas: primitive.white,
    soft: primitive.grey50,
    strong: primitive.grey100,
  },
  border: {
    hairline: primitive.grey300,
    control: primitive.grey500,
  },
  feedback: {
    error: primitive.red700,
    success: primitive.green700,
  },
  focus: primitive.orange600,
  brand: { logo: primitive.orange500 },
} as const;

export const radius = { control: 8, card: 14, full: 9999 } as const;

// 4 px base, 8 px rhythm. MUI spacing(1) = 8 px.
export const space = { xs: 4, sm: 8, md: 12, base: 16, lg: 24, xl: 32, xxl: 48, section: 64 } as const;

export const layout = { contentMax: 1120, formMax: 440, stepMax: 560 } as const;

export const shadow = {
  menu: "rgba(0,0,0,0.02) 0 0 0 1px, rgba(0,0,0,0.04) 0 2px 6px 0, rgba(0,0,0,0.1) 0 4px 8px 0",
} as const;
