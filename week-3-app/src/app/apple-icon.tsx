import { ImageResponse } from "next/og";

// Home-screen icon for phones (180 x 180 PNG): the dancer mark, full bleed (phones round the corners).
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#F76707" }}>
        <svg width="180" height="180" viewBox="0 0 64 64">
          <circle cx="36" cy="10.5" r="5.3" fill="#fff" />
          <path d="M36.5 19 Q34 26 32 33" stroke="#fff" strokeWidth="7.5" strokeLinecap="round" fill="none" />
          <path d="M37 21 Q44 17 49 9" stroke="#fff" strokeWidth="4.2" strokeLinecap="round" fill="none" />
          <path d="M35 22.5 Q26 23 19 18" stroke="#fff" strokeWidth="4.2" strokeLinecap="round" fill="none" />
          <path d="M30.5 42 L26.5 56" stroke="#fff" strokeWidth="4.4" strokeLinecap="round" fill="none" />
          <path d="M35 42 Q40 50 47.5 52" stroke="#fff" strokeWidth="4.4" strokeLinecap="round" fill="none" />
          <path d="M7 44 Q12 51 21 52" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" fill="none" opacity="0.85" />
          <path d="M31 30 C26 36 18 40 9 39.5 C15 47 31 50 42 42.5 C38 39.5 36 35 36 30.5 Z" fill="#fff" />
        </svg>
      </div>
    ),
    size,
  );
}
