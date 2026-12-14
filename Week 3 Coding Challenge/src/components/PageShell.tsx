"use client";

import { useState } from "react";
import NextLink from "next/link";
import { useRouter } from "next/navigation";
import AppBar from "@mui/material/AppBar";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Container from "@mui/material/Container";
import IconButton from "@mui/material/IconButton";
import Link from "@mui/material/Link";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import Toolbar from "@mui/material/Toolbar";
import Typography from "@mui/material/Typography";
import AccountCircleOutlined from "@mui/icons-material/AccountCircleOutlined";
import { useAuth } from "@/lib/auth/AuthContext";
import { setFlash, setLeavingSession } from "@/lib/helpers";
import { color, layout } from "@/theme/tokens";
import { MockPanel } from "./MockPanel";

function Logo() {
  return (
    <Link
      component={NextLink}
      href="/"
      underline="none"
      sx={{ fontWeight: 700, fontSize: "1.25rem", color: color.action.primaryBg, py: 1, "&:hover": { color: color.action.primaryBgHover } }}
    >
      Dance Tonight
    </Link>
  );
}

function AccountMenu() {
  const { backend, refresh } = useAuth();
  const router = useRouter();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);

  async function logOut() {
    setAnchor(null);
    setLeavingSession(true);
    try {
      await backend.signOut();
    } finally {
      await refresh();
      setFlash("You're logged out.");
      router.replace("/");
    }
  }

  return (
    <>
      <IconButton
        aria-label="Account menu"
        aria-haspopup="menu"
        aria-expanded={anchor ? "true" : undefined}
        aria-controls={anchor ? "account-menu" : undefined}
        onClick={(e) => setAnchor(e.currentTarget)}
        sx={{ width: 48, height: 48, color: "text.primary" }}
      >
        <AccountCircleOutlined fontSize="large" />
      </IconButton>
      <Menu
        id="account-menu"
        anchorEl={anchor}
        open={Boolean(anchor)}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <MenuItem
          component={NextLink}
          href="/account"
          onClick={() => setAnchor(null)}
          sx={{ minHeight: 44, minWidth: 160 }}
        >
          Account
        </MenuItem>
        <MenuItem onClick={logOut} sx={{ minHeight: 44 }}>
          Log out
        </MenuItem>
      </Menu>
    </>
  );
}

export function PageShell({ children }: { children: React.ReactNode }) {
  const { account, status } = useAuth();
  return (
    <Box sx={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <a className="skip-link" href="#main">
        Skip to main content
      </a>
      <AppBar position="sticky">
        <Container sx={{ maxWidth: layout.contentMax }} maxWidth={false}>
          <Toolbar disableGutters sx={{ minHeight: { xs: 64, sm: 72 }, justifyContent: "space-between" }}>
            <Logo />
            {account ? (
              <AccountMenu />
            ) : status === "ready" ? (
              <Box sx={{ display: "flex", alignItems: "center", gap: { xs: 0.5, sm: 1 } }}>
                <Button variant="text" component={NextLink} href="/login" sx={{ px: { xs: 1.5, sm: 2 } }}>
                  Log in
                </Button>
                <Button variant="contained" component={NextLink} href="/signup" sx={{ px: { xs: 2, sm: 3 } }}>
                  Join
                </Button>
              </Box>
            ) : null}
          </Toolbar>
        </Container>
      </AppBar>
      <Box component="main" id="main" tabIndex={-1} sx={{ flex: 1, outline: "none" }}>
        {children}
      </Box>
      <Box component="footer" sx={{ borderTop: `1px solid ${color.border.hairline}`, mt: 8 }}>
        <Container sx={{ maxWidth: layout.contentMax, py: 3 }} maxWidth={false}>
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2, alignItems: "center", justifyContent: "space-between" }}>
            <Typography variant="body2" sx={{ color: "text.secondary" }}>
              Dance Tonight
            </Typography>
            <Link component={NextLink} href="/privacy" variant="body2" sx={{ py: 1.5 }}>
              Privacy notice
            </Link>
          </Box>
          <MockPanel />
        </Container>
      </Box>
    </Box>
  );
}
