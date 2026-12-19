// Week 6 fix F-03: security headers on every page (security/pentest-report.md, PR-04 and PR-05).
// Two CSPs: an enforced one that blocks framing and plugins now, and a fuller allow-list in
// report-only mode first (Notion F-03 spec: "start in report-only mode, then switch on").

/** Every outside place the app really uses. Nothing else may load. */
export function allowList(supabaseUrl: string | undefined, dev: boolean) {
  const supabase = supabaseUrl ? new URL(supabaseUrl).origin : "https://*.supabase.co";
  const supabaseWs = supabase.replace(/^https:/, "wss:");
  // Week 9: analytics, loaded only after the visitor accepts (ADR 0012).
  const analytics = ["https://www.googletagmanager.com", "https://*.google-analytics.com", "https://*.analytics.google.com", "https://www.clarity.ms", "https://*.clarity.ms"];
  const gtranslate = ["https://cdn.gtranslate.net", "https://translate.google.com", "https://translate.googleapis.com", "https://translate-pa.googleapis.com", "https://www.gstatic.com"];
  return {
    "default-src": ["'self'"],
    // Next.js and MUI add small inline scripts and styles. 'unsafe-eval' only for the dev server.
    "script-src": ["'self'", "'unsafe-inline'", ...(dev ? ["'unsafe-eval'"] : []), ...gtranslate, ...analytics],
    "style-src": ["'self'", "'unsafe-inline'", ...gtranslate, "https://fonts.googleapis.com"],
    "img-src": ["'self'", "data:", "blob:", supabase, "https://tiles.openfreemap.org", ...gtranslate, ...analytics],
    "font-src": ["'self'", "data:", "https://fonts.gstatic.com", "https://tiles.openfreemap.org"],
    "connect-src": ["'self'", supabase, supabaseWs, "https://tiles.openfreemap.org", "https://nominatim.openstreetmap.org", ...gtranslate, ...analytics],
    "worker-src": ["'self'", "blob:"],
    "frame-src": ["https://translate.google.com"],
    "frame-ancestors": ["'none'"],
    "object-src": ["'none'"],
    "base-uri": ["'self'"],
    "form-action": ["'self'"],
  } as Record<string, string[]>;
}

const join = (policy: Record<string, string[]>) =>
  Object.entries(policy).map(([k, v]) => `${k} ${v.join(" ")}`).join("; ");

export function securityHeaders(supabaseUrl: string | undefined, dev = false) {
  return [
    { key: "X-Frame-Options", value: "DENY" },
    // Enforced now: nobody may frame the app, no plugins, no <base> tricks.
    { key: "Content-Security-Policy", value: "frame-ancestors 'none'; object-src 'none'; base-uri 'self'" },
    // Watched first: anything outside the allow-list shows as a warning in the browser console.
    { key: "Content-Security-Policy-Report-Only", value: join(allowList(supabaseUrl, dev)) },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    // Location stays on for "Near me"; camera, microphone and others are off.
    { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(self), payment=(), usb=()" },
    { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  ];
}
