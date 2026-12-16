"use client";

import { useLanguage } from "@/components/Language";

import { useEffect } from "react";
import NextLink from "next/link";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Container from "@mui/material/Container";
import Link from "@mui/material/Link";
import Typography from "@mui/material/Typography";
import { useRedirectIfSignedIn } from "@/components/Guards";
import { setLeavingSession } from "@/lib/helpers";

// FR-1
export function LandingView() {
  const { t } = useLanguage();
  const redirecting = useRedirectIfSignedIn();
  useEffect(() => setLeavingSession(false), []);

  return (
    <Container maxWidth={false} sx={{ maxWidth: 720 + 32, px: 2, py: { xs: 5, sm: 12 } }}>
      <Box sx={{ visibility: redirecting ? "hidden" : "visible" }}>
        <Typography
          variant="h1"
          sx={{ fontSize: { xs: "2rem", sm: "2.75rem" }, fontWeight: 700, lineHeight: 1.2, mb: 2 }}
        >
          Know it&rsquo;s on. Know it&rsquo;s for you.
        </Typography>
        <Typography sx={{ fontSize: { xs: "1.0625rem", sm: "1.25rem" }, color: "text.secondary", mb: 4, maxWidth: 560 }}>
          Find Afro-Latin dance nights that are really happening, and that suit your style, level and city.
        </Typography>
        <Box sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 3 }}>
          <Button variant="contained" size="large" component={NextLink} href="/signup" sx={{ minWidth: 160 }}>
            Sign up
          </Button>
          <Link component={NextLink} href="/login" sx={{ fontSize: "1rem", py: 1.5 }}>
            {t("Log in")}
          </Link>
        </Box>
      </Box>
    </Container>
  );
}
