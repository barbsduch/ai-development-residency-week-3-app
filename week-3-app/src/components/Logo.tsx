import Box from "@mui/material/Box";
import { color } from "@/theme/tokens";

/**
 * Dance Tonight mark: a dancer mid-spin, skirt swirling, on an orange tile.
 * Same drawing as src/app/icon.svg (favicon), src/app/apple-icon.tsx and public/logo.svg.
 */
export function LogoMark({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" focusable="false" style={{ display: "block", flexShrink: 0 }}>
      <DancerTile />
    </svg>
  );
}

/** The drawing itself (64 x 64), shared by the mark and the phone icon. */
export function DancerTile({ tile = color.brand.logo }: { tile?: string }) {
  return (
    <>
      <rect width="64" height="64" rx="16" fill={tile} />
      <circle cx="36" cy="10.5" r="5.3" fill="#fff" />
      <g fill="none" stroke="#fff" strokeLinecap="round" strokeLinejoin="round">
        <path d="M36.5 19 Q34 26 32 33" strokeWidth="7.5" />
        <path d="M37 21 Q44 17 49 9" strokeWidth="4.2" />
        <path d="M35 22.5 Q26 23 19 18" strokeWidth="4.2" />
        <path d="M30.5 42 L26.5 56" strokeWidth="4.4" />
        <path d="M35 42 Q40 50 47.5 52" strokeWidth="4.4" />
        <path d="M7 44 Q12 51 21 52" strokeWidth="2.6" opacity="0.85" />
      </g>
      <path d="M31 30 C26 36 18 40 9 39.5 C15 47 31 50 42 42.5 C38 39.5 36 35 36 30.5 Z" fill="#fff" />
    </>
  );
}

/** Mark + "Dance Tonight" in ink. The text is real text, so screen readers read the name. */
export function Logo({ size = 32 }: { size?: number }) {
  return (
    <Box component="span" translate="no" className="notranslate" sx={{ display: "inline-flex", alignItems: "center", gap: 1 }}>
      <LogoMark size={size} />
      <Box
        component="span"
        sx={{ fontWeight: 800, fontSize: size >= 32 ? "1.1875rem" : "1rem", letterSpacing: "-0.04em", color: color.text.primary, whiteSpace: "nowrap",
          "@media (max-width: 374px)": { whiteSpace: "normal", width: "4.1em", fontSize: "0.95rem", lineHeight: 1.02 }
        }}
      >
        Dance Tonight
      </Box>
    </Box>
  );
}
