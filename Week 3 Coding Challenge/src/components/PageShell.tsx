"use client";

import { useEffect, useState } from "react";
import NextLink from "next/link";
import { usePathname, useRouter } from "next/navigation";
import AppBar from "@mui/material/AppBar";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Container from "@mui/material/Container";
import Divider from "@mui/material/Divider";
import Drawer from "@mui/material/Drawer";
import IconButton from "@mui/material/IconButton";
import Link from "@mui/material/Link";
import List from "@mui/material/List";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemText from "@mui/material/ListItemText";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import Toolbar from "@mui/material/Toolbar";
import Typography from "@mui/material/Typography";
import AccountCircleOutlined from "@mui/icons-material/AccountCircleOutlined";
import Close from "@mui/icons-material/Close";
import MenuIcon from "@mui/icons-material/Menu";
import { useAuth } from "@/lib/auth/AuthContext";
import { setFlash, setLeavingSession } from "@/lib/helpers";
import { color, layout } from "@/theme/tokens";

type NavLink = { href: string; label: string };

/** Main links. Visitors see the organiser page; signed-in people see their own nights. */
function useNavLinks(): NavLink[] {
  const { account } = useAuth();
  return account
    ? [
        { href: "/", label: "Nights" },
        { href: "/my-nights", label: "My nights" },
      ]
    : [
        { href: "/", label: "Nights" },
        { href: "/organisers", label: "For organisers" },
      ];
}

function isCurrent(pathname: string, href: string) {
  if (href === "/") return pathname === "/" || pathname.startsWith("/nights");
  return pathname === href || pathname.startsWith(`${href}/`);
}

function useLogOut() {
  const { backend, refresh } = useAuth();
  const router = useRouter();
  return async () => {
    setLeavingSession(true);
    try {
      await backend.signOut();
    } finally {
      await refresh();
      setFlash("You're logged out.");
      router.replace("/");
    }
  };
}

function Logo() {
  return (
    <Link
      component={NextLink}
      href="/"
      underline="none"
      sx={{ fontWeight: 700, fontSize: "1.25rem", color: color.action.primaryBg, py: 1, flexShrink: 0, "&:hover": { color: color.action.primaryBgHover } }}
    >
      Dance Tonight
    </Link>
  );
}

/** Desktop links. The current page is underlined and marked with aria-current. */
function DesktopLinks({ links }: { links: NavLink[] }) {
  const pathname = usePathname();
  return (
    <Box component="nav" aria-label="Main" sx={{ display: { xs: "none", md: "block" } }}>
      <Box component="ul" sx={{ display: "flex", gap: 1, listStyle: "none", m: 0, p: 0 }}>
        {links.map((l) => {
          const current = isCurrent(pathname, l.href);
          return (
            <li key={l.href}>
              <Button
                variant="text"
                component={NextLink}
                href={l.href}
                aria-current={current ? "page" : undefined}
                sx={{
                  fontWeight: current ? 600 : 500,
                  textDecoration: current ? "underline" : "none",
                  textDecorationThickness: 2,
                  textUnderlineOffset: 8,
                }}
              >
                {l.label}
              </Button>
            </li>
          );
        })}
      </Box>
    </Box>
  );
}

function AccountMenu() {
  const logOut = useLogOut();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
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
        <MenuItem component={NextLink} href="/account" onClick={() => setAnchor(null)} sx={{ minHeight: 44, minWidth: 160 }}>
          Account
        </MenuItem>
        <MenuItem
          onClick={() => {
            setAnchor(null);
            logOut();
          }}
          sx={{ minHeight: 44 }}
        >
          Log out
        </MenuItem>
      </Menu>
    </>
  );
}

/** Phone and small tablet: ☰ opens a panel from the right with every link. */
function MobileMenu({ links }: { links: NavLink[] }) {
  const { account } = useAuth();
  const pathname = usePathname();
  const logOut = useLogOut();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [pathname]);

  const item = (href: string, label: string) => (
    <ListItemButton
      key={href}
      component={NextLink}
      href={href}
      aria-current={isCurrent(pathname, href) ? "page" : undefined}
      onClick={() => setOpen(false)}
      sx={{ minHeight: 52, px: 3, "&[aria-current=page]": { bgcolor: color.surface.strong } }}
    >
      <ListItemText primary={label} slotProps={{ primary: { sx: { fontSize: "1.0625rem", fontWeight: isCurrent(pathname, href) ? 600 : 400 } } }} />
    </ListItemButton>
  );

  return (
    <Box sx={{ display: { xs: "block", md: "none" } }}>
      <IconButton aria-label="Menu" aria-expanded={open} aria-controls={open ? "main-menu" : undefined} onClick={() => setOpen(true)} sx={{ width: 48, height: 48, color: "text.primary" }}>
        <MenuIcon />
      </IconButton>
      <Drawer anchor="right" open={open} onClose={() => setOpen(false)} slotProps={{ paper: { sx: { width: "min(320px, 88vw)" } } }}>
        <Box id="main-menu" sx={{ display: "flex", flexDirection: "column", height: "100%" }}>
          <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", pl: 3, pr: 1, minHeight: 64, borderBottom: `1px solid ${color.border.hairline}` }}>
            <Typography sx={{ fontWeight: 600 }}>Menu</Typography>
            <IconButton aria-label="Close menu" onClick={() => setOpen(false)} sx={{ width: 48, height: 48 }}>
              <Close />
            </IconButton>
          </Box>
          <Box component="nav" aria-label="Main">
            <List>{links.map((l) => item(l.href, l.label))}</List>
          </Box>
          <Divider />
          {account ? (
            <List>
              {item("/account", "Account")}
              <ListItemButton
                onClick={() => {
                  setOpen(false);
                  logOut();
                }}
                sx={{ minHeight: 52, px: 3 }}
              >
                <ListItemText primary="Log out" slotProps={{ primary: { sx: { fontSize: "1.0625rem" } } }} />
              </ListItemButton>
            </List>
          ) : (
            <Box sx={{ p: 3, display: "grid", gap: 1.5 }}>
              <Button variant="contained" component={NextLink} href="/signup" onClick={() => setOpen(false)}>
                Join
              </Button>
              <Button variant="outlined" component={NextLink} href="/login" onClick={() => setOpen(false)}>
                Log in
              </Button>
            </Box>
          )}
        </Box>
      </Drawer>
    </Box>
  );
}

function Header() {
  const { account, status } = useAuth();
  const links = useNavLinks();
  return (
    <AppBar position="sticky">
      <Container sx={{ maxWidth: layout.contentMax + 48, px: { xs: 2, sm: 3 } }} maxWidth={false}>
        <Toolbar disableGutters sx={{ minHeight: { xs: 64, sm: 72 }, gap: 2 }}>
          <Logo />
          <Box sx={{ flex: 1, display: "flex", justifyContent: "center" }}>
            <DesktopLinks links={links} />
          </Box>
          {status !== "ready" ? null : account ? (
            <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
              <Box sx={{ display: { xs: "none", md: "block" } }}>
                <AccountMenu />
              </Box>
              <MobileMenu links={links} />
            </Box>
          ) : (
            <Box sx={{ display: "flex", alignItems: "center", gap: { xs: 0.5, sm: 1 } }}>
              <Button variant="text" component={NextLink} href="/login" sx={{ display: { xs: "none", md: "inline-flex" } }}>
                Log in
              </Button>
              <Button variant="contained" component={NextLink} href="/signup" sx={{ px: { xs: 2, sm: 3 } }}>
                Join
              </Button>
              <MobileMenu links={links} />
            </Box>
          )}
        </Toolbar>
      </Container>
    </AppBar>
  );
}

function Footer() {
  const links = [
    { href: "/", label: "Nights" },
    { href: "/organisers", label: "For organisers" },
    { href: "/privacy", label: "Privacy notice" },
  ];
  return (
    <Box component="footer" sx={{ borderTop: `1px solid ${color.border.hairline}`, bgcolor: color.surface.soft, mt: 8 }}>
      <Container sx={{ maxWidth: layout.contentMax + 48, px: { xs: 2, sm: 3 }, py: { xs: 4, sm: 5 } }} maxWidth={false}>
        <Box sx={{ display: "flex", flexDirection: { xs: "column", sm: "row" }, justifyContent: "space-between", gap: 3 }}>
          <Box sx={{ maxWidth: 360 }}>
            <Typography sx={{ fontWeight: 700, color: color.action.primaryBg, mb: 0.5 }}>Dance Tonight</Typography>
            <Typography variant="body2" sx={{ color: color.text.secondary }}>
              Afro-Latin dance nights that are really on.
            </Typography>
          </Box>
          <Box component="nav" aria-label="Footer">
            <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0, display: "flex", flexDirection: { xs: "column", sm: "row" }, gap: { xs: 0, sm: 3 } }}>
              {links.map((l) => (
                <li key={l.href}>
                  <Link component={NextLink} href={l.href} variant="body2" sx={{ display: "inline-block", py: 1.25 }}>
                    {l.label}
                  </Link>
                </li>
              ))}
            </Box>
          </Box>
        </Box>
        <Typography variant="body2" sx={{ color: color.text.muted, mt: 3 }}>
          © 2026 Dance Tonight
        </Typography>
      </Container>
    </Box>
  );
}

export function PageShell({ children }: { children: React.ReactNode }) {
  return (
    <Box sx={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <a className="skip-link" href="#main">
        Skip to main content
      </a>
      <Header />
      <Box component="main" id="main" tabIndex={-1} sx={{ flex: 1, outline: "none" }}>
        {children}
      </Box>
      <Footer />
    </Box>
  );
}
