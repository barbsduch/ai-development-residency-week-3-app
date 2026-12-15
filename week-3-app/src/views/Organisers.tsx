"use client";

import NextLink from "next/link";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Container from "@mui/material/Container";
import Link from "@mui/material/Link";
import Typography from "@mui/material/Typography";
import CheckCircleOutline from "@mui/icons-material/CheckCircleOutlined";
import LinkIcon from "@mui/icons-material/Link";
import TouchApp from "@mui/icons-material/TouchAppOutlined";
import { useAuth } from "@/lib/auth/AuthContext";
import { color, radius } from "@/theme/tokens";

// Copy follows PRD v1.1 (organiser home note, FR-11.2). Proposed wording: needs Barbara's OK.
const STEPS = [
  {
    icon: LinkIcon,
    title: "Paste a link",
    body: "Use a post you’ve already made, for example on Instagram. No new form to fill in.",
  },
  {
    icon: TouchApp,
    title: "One tap on the day",
    body: "We ask “Is it on tonight?” Tap yes, or tell us what changed.",
  },
  {
    icon: CheckCircleOutline,
    title: "Dancers know it’s on",
    body: "Your night shows “Confirmed today”, so new dancers feel sure enough to come.",
  },
];

export function OrganisersView() {
  const { account } = useAuth();
  return (
    <Container maxWidth={false} sx={{ maxWidth: 960 + 48, px: { xs: 2, sm: 3 }, py: { xs: 5, sm: 8 } }}>
      <Typography variant="h1" sx={{ fontSize: { xs: "1.75rem", sm: "2.25rem" }, fontWeight: 700, lineHeight: 1.2, mb: 2, maxWidth: 640 }}>
        Fill your floor with dancers who know it&rsquo;s on
      </Typography>
      <Typography sx={{ fontSize: { xs: "1.0625rem", sm: "1.25rem" }, color: color.text.secondary, mb: 4, maxWidth: 600 }}>
        For hosts, teachers, DJs and promoters of Afro-Latin nights. Free, and no extra work.
      </Typography>

      {!account ? (
        <Box sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 3, mb: { xs: 6, sm: 8 } }}>
          <Button variant="contained" size="large" component={NextLink} href="/signup/organiser">
            Join as an organiser
          </Button>
          <Typography>
            Already have an account?{" "}
            <Link component={NextLink} href="/login">
              Log in
            </Link>
          </Typography>
        </Box>
      ) : (
        <Box sx={{ mb: { xs: 6, sm: 8 } }} />
      )}

      <Typography variant="h2" sx={{ mb: 3 }}>
        How it works
      </Typography>
      <Box component="ol" sx={{ listStyle: "none", p: 0, m: 0, display: "grid", gap: 2, gridTemplateColumns: { xs: "1fr", md: "1fr 1fr 1fr" } }}>
        {STEPS.map(({ icon: Icon, title, body }, i) => (
          <Box
            component="li"
            key={title}
            sx={{ p: 3, borderRadius: `${radius.card}px`, border: `1px solid ${color.border.hairline}`, bgcolor: color.surface.canvas }}
          >
            <Icon aria-hidden="true" sx={{ fontSize: 32, mb: 1.5 }} />
            <Typography variant="h3" component="h3" sx={{ fontSize: "1.125rem", mb: 1 }}>
              <span className="visually-hidden">Step {i + 1}: </span>
              {title}
            </Typography>
            <Typography sx={{ color: color.text.secondary }}>{body}</Typography>
          </Box>
        ))}
      </Box>

      <Box sx={{ mt: 4, p: 3, borderRadius: `${radius.card}px`, bgcolor: color.surface.soft }}>
        <Typography>
          <strong>Posting nights is coming soon.</strong> Join now to set up your organiser profile, so you&rsquo;re ready
          when it opens.
        </Typography>
      </Box>
    </Container>
  );
}
