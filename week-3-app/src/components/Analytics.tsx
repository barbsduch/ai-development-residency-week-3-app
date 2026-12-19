"use client";

// Week 9: Google Analytics and Microsoft Clarity, only after the visitor says yes.
// UK GDPR and PECR: analytics cookies need consent first, "Reject" must be as easy as
// "Accept", and people can change their mind later (footer "Cookie settings"). ADR 0012.
// The IDs are public, but they still come from Vercel settings, not from the code.
import { useEffect, useState } from "react";
import Script from "next/script";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Link from "@mui/material/Link";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import NextLink from "next/link";
import { useLanguage } from "@/components/Language";

const GA_ID = process.env.NEXT_PUBLIC_GA_ID;
const CLARITY_ID = process.env.NEXT_PUBLIC_CLARITY_ID;
const KEY = "dt-analytics-consent";
const OPEN_EVENT = "dt-open-cookie-settings";
// IDs are short letters, numbers and dashes. Anything else is ignored, so a bad
// setting can never inject code into the page.
const SAFE_ID = /^[A-Za-z0-9-]{4,32}$/;

type Choice = "granted" | "denied" | null;

/** True when at least one analytics tool is set up in Vercel. */
export const analyticsEnabled = Boolean((GA_ID && SAFE_ID.test(GA_ID)) || (CLARITY_ID && SAFE_ID.test(CLARITY_ID)));

/** For the footer link: show the cookie choice again. */
export function openCookieSettings() {
  window.dispatchEvent(new Event(OPEN_EVENT));
}

function readChoice(): Choice {
  try {
    const value = localStorage.getItem(KEY);
    return value === "granted" || value === "denied" ? value : null;
  } catch {
    return null;
  }
}

/** Remove cookies the tools set, so "Reject" after "Accept" really stops tracking. */
function clearAnalyticsCookies() {
  for (const part of document.cookie.split(";")) {
    const name = part.split("=")[0].trim();
    if (/^(_ga|_gid|_gat|_clck|_clsk|CLID|MUID)/.test(name)) {
      for (const domain of ["", `; domain=${location.hostname}`, `; domain=.${location.hostname}`]) {
        document.cookie = `${name}=; Max-Age=0; Path=/${domain}`;
      }
    }
  }
}

export function Analytics() {
  const { t } = useLanguage();
  const [choice, setChoice] = useState<Choice>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!analyticsEnabled) return;
    const saved = readChoice();
    setChoice(saved);
    setOpen(saved === null);
    const show = () => setOpen(true);
    window.addEventListener(OPEN_EVENT, show);
    return () => window.removeEventListener(OPEN_EVENT, show);
  }, []);

  if (!analyticsEnabled) return null;

  function decide(next: "granted" | "denied") {
    try { localStorage.setItem(KEY, next); } catch { /* private mode: ask again next visit */ }
    setOpen(false);
    if (next === "denied" && choice === "granted") {
      clearAnalyticsCookies();
      // The tools are already running in this tab; a reload stops them.
      window.location.reload();
      return;
    }
    setChoice(next);
  }

  const ga = GA_ID && SAFE_ID.test(GA_ID) ? GA_ID : null;
  const clarity = CLARITY_ID && SAFE_ID.test(CLARITY_ID) ? CLARITY_ID : null;

  return (
    <>
      {choice === "granted" && ga && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${ga}`} strategy="afterInteractive" />
          <Script id="ga-init" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}
gtag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
gtag('js',new Date());gtag('config','${ga}',{anonymize_ip:true});`}
          </Script>
        </>
      )}
      {choice === "granted" && clarity && (
        <Script id="clarity-init" strategy="afterInteractive">
          {`(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","${clarity}");`}
        </Script>
      )}
      {open && (
        <Paper
          component="section"
          role="region"
          aria-labelledby="cookie-title"
          elevation={8}
          sx={{ position: "fixed", zIndex: 1400, left: 16, right: 16, bottom: 16, mx: "auto", maxWidth: 640, p: { xs: 2, sm: 3 }, borderRadius: "20px" }}
        >
          <Typography id="cookie-title" variant="h2" sx={{ fontSize: "1.125rem", mb: 1 }}>
            {t("Can we measure how the site is used?")}
          </Typography>
          <Typography variant="body2" sx={{ color: "text.secondary", mb: 2 }}>
            {t("With your OK, Google Analytics and Microsoft Clarity set cookies to count visits and see which pages are hard to use. No ads. You can change this any time in “Cookie settings” at the bottom of the page.")}{" "}
            <Link component={NextLink} href="/privacy">{t("Privacy notice")}</Link>
          </Typography>
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1.5 }}>
            {/* Same size and style: saying no is as easy as saying yes. */}
            <Button variant="contained" onClick={() => decide("granted")}>{t("Accept analytics")}</Button>
            <Button variant="contained" onClick={() => decide("denied")}>{t("Reject analytics")}</Button>
          </Box>
        </Paper>
      )}
    </>
  );
}
