"use client";

import { LanguageSwitch, useLanguage } from "@/components/Language";

import { useEffect, useState } from "react";
import NextLink from "next/link";
import { usePathname } from "next/navigation";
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
import Avatar from "@mui/material/Avatar";
import Close from "@mui/icons-material/Close";
import MenuIcon from "@mui/icons-material/Menu";
import Add from "@mui/icons-material/Add";
import Favorite from "@mui/icons-material/Favorite";
import FavoriteBorder from "@mui/icons-material/FavoriteBorder";
import { useAuth, useLogOut } from "@/lib/auth/AuthContext";
import { useNightActions } from "@/lib/nights/NightActions";
import { color, layout, radius } from "@/theme/tokens";
import { ThemeRow, ThemeSwitch } from "./ThemeSwitch";
import { MoreLanguages } from "./MoreLanguages";
import { initialsFor } from "@/lib/auth/initials";
import { Logo } from "./Logo";
import { NavSearch } from "./NavSearch";
import { analyticsEnabled, openCookieSettings } from "./Analytics";

type NavLink = { href: string; label: string };

/** Main links. Visitors see the organiser page; signed-in people see their own nights. */
function useNavLinks(): NavLink[] {
  const { account } = useAuth();
  if (account?.profile.account_type === "organiser")
    return [
      { href: "/", label: "Nights" },
      { href: "/my-nights", label: "Your nights" },
      { href: "/my-nights/new", label: "Post a night" },
    ];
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
  if (href === "/my-nights" && pathname === "/my-nights/new") return false;
  return pathname === href || pathname.startsWith(`${href}/`);
}

function HomeLogo() {
  const { t } = useLanguage();
  return (
    <Link component={NextLink} href="/" underline="none" aria-label={t("Dance Tonight, home")} sx={{ py: 1, flexShrink: 0, borderRadius: 1 }}>
      <Logo />
    </Link>
  );
}

function AccountMenu() {
  const { t } = useLanguage();
  const { account } = useAuth();
  const logOut = useLogOut();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  return (
    <>
      <IconButton
        aria-label={t("Profile menu")}
        aria-haspopup="menu"
        aria-expanded={anchor ? "true" : undefined}
        aria-controls={anchor ? "account-menu" : undefined}
        onClick={(e) => setAnchor(e.currentTarget)}
        sx={{ width: 48, height: 48, p: 0.5 }}
      >
        <Avatar aria-hidden="true" sx={{ width: 36, height: 36, fontSize: ".875rem", fontWeight: 700, bgcolor: "var(--dt-tonal-bg)", color: "var(--dt-tonal-fg)" }}>
          {account ? initialsFor(account) : ""}
        </Avatar>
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
          {t("Profile")}
        </MenuItem>
        <MenuItem
          onClick={() => {
            setAnchor(null);
            logOut();
          }}
          sx={{ minHeight: 44 }}
        >
          {t("Log out")}
        </MenuItem>
        <Divider />
        <ThemeRow as="menu" />
      </Menu>
    </>
  );
}

/** Phone and small tablet: ☰ opens a panel from the right with every link. */
function MobileMenu({ links, joinHref = "/signup" }: { links: NavLink[]; joinHref?: string }) {
  const { t } = useLanguage();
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
      <IconButton aria-label={t("Menu")} aria-expanded={open} aria-controls={open ? "main-menu" : undefined} onClick={() => setOpen(true)} sx={{ width: 48, height: 48, color: "text.primary" }}>
        <MenuIcon />
      </IconButton>
      <Drawer anchor="right" open={open} onClose={() => setOpen(false)} slotProps={{ paper: { sx: { width: "min(320px, 88vw)" } } }}>
        <Box id="main-menu" sx={{ display: "flex", flexDirection: "column", height: "100%" }}>
          <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", pl: 3, pr: 1, minHeight: 64, borderBottom: `1px solid ${color.border.hairline}` }}>
            <Typography sx={{ fontWeight: 600 }}>{t("Menu")}</Typography>
            <IconButton aria-label={t("Close menu")} onClick={() => setOpen(false)} sx={{ width: 48, height: 48 }}>
              <Close />
            </IconButton>
          </Box>
          <Box component="nav" aria-label={t("Main")}>
            <List>{links.map((l) => item(l.href, t(l.label)))}</List>
            <Box sx={{ px: 1.5, display: "flex", flexWrap: "wrap" }}><LanguageSwitch /><MoreLanguages /></Box>
            <ThemeRow as="list" />
          </Box>
          <Divider />
          {account ? (
            <List>
              {item("/account", t("Profile"))}
              <ListItemButton
                onClick={() => {
                  setOpen(false);
                  logOut();
                }}
                sx={{ minHeight: 52, px: 3 }}
              >
                <ListItemText primary={t("Log out")} slotProps={{ primary: { sx: { fontSize: "1.0625rem" } } }} />
              </ListItemButton>
            </List>
          ) : (
            <Box sx={{ p: 3, display: "grid", gap: 1.5 }}>
              <Button variant="contained" component={NextLink} href={joinHref} onClick={() => setOpen(false)}>
                {t("Join")}
              </Button>
              <Button variant="outlined" component={NextLink} href="/login" onClick={() => setOpen(false)}>
                {t("Log in")}
              </Button>
            </Box>
          )}
        </Box>
      </Drawer>
    </Box>
  );
}

/** Pages where searching makes no sense (forms, onboarding). */
const NO_SEARCH = ["/signup", "/login", "/welcome", "/forgot-password", "/reset-password", "/check-email", "/auth"];

function Header() {
  const { t } = useLanguage();
  const { account, status } = useAuth();
  const { count } = useNightActions();
  const pathname = usePathname();
  const links = useNavLinks();
  const showSearch = !NO_SEARCH.some((p) => pathname.startsWith(p));
  // On the organiser page, "Join" goes straight to the organiser sign-up.
  const joinHref = pathname.startsWith("/organisers") ? "/signup/organiser" : "/signup";
  const myNightsCurrent = isCurrent(pathname, "/my-nights");

  return (
    <AppBar position="sticky">
      <Container sx={{ maxWidth: layout.contentMax + 48, px: { xs: 2, sm: 3 } }} maxWidth={false}>
        <Toolbar disableGutters sx={{ minHeight: { xs: 64, sm: 76 }, gap: { xs: 0.25, sm: 1 } }}>
          <HomeLogo />
          <Box sx={{ flex: 1, display: "flex", justifyContent: "center", minWidth: 0 }}>
            {showSearch ? (
              <Box sx={{ display: { xs: "none", md: "block" } }}>
                <NavSearch variant="desktop" />
              </Box>
            ) : null}
          </Box>
          <Box sx={{ display: { xs: "none", lg: "flex" } }}><LanguageSwitch /><MoreLanguages /></Box>
          {/* Signed in: dark mode lives in the profile menu. Phones: in the ☰ panel. */}
          {status === "ready" && !account ? <Box sx={{ display: { xs: "none", md: "block" } }}><ThemeSwitch /></Box> : null}
          {status !== "ready" ? null : account?.profile.account_type === "organiser" ? (
            <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
              {/* Organisers: their own nights, and one clear way to post a new one. */}
              <Button
                variant="text"
                component={NextLink}
                href="/my-nights"
                aria-current={myNightsCurrent && pathname !== "/my-nights/new" ? "page" : undefined}
                sx={{
                  display: { xs: "none", md: "inline-flex" },
                  fontWeight: myNightsCurrent ? 600 : 500,
                  textDecoration: myNightsCurrent && pathname !== "/my-nights/new" ? "underline" : "none",
                  textDecorationThickness: 2,
                  textUnderlineOffset: 8,
                  whiteSpace: "nowrap",
                }}
              >
                {t("Your nights")}
              </Button>
              {pathname !== "/my-nights/new" ? (
                <Button variant="contained" component={NextLink} href="/my-nights/new" startIcon={<Add />} sx={{ display: { xs: "none", md: "inline-flex" }, whiteSpace: "nowrap", px: 2 }}>
                  {t("Post a night")}
                </Button>
              ) : null}
              <Box sx={{ display: { xs: "none", md: "block" } }}>
                <AccountMenu />
              </Box>
              <MobileMenu links={links} />
            </Box>
          ) : account ? (
            <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
              <Button
                variant="text"
                component={NextLink}
                href="/my-nights"
                aria-current={myNightsCurrent ? "page" : undefined}
                aria-label={count ? `${t("My nights")} (${count})` : t("My nights")}
                startIcon={count ? <Favorite sx={{ color: color.action.primaryBg }} /> : <FavoriteBorder />}
                sx={{
                  display: { xs: "none", md: "inline-flex" },
                  fontWeight: myNightsCurrent ? 600 : 500,
                  textDecoration: myNightsCurrent ? "underline" : "none",
                  textDecorationThickness: 2,
                  textUnderlineOffset: 8,
                  whiteSpace: "nowrap",
                }}
              >
                {t("My nights")}
                {count ? (
                  <Box component="span" aria-hidden="true" sx={{ ml: 1, px: 0.75, minWidth: 22, borderRadius: `${radius.full}px`, bgcolor: color.text.primary, color: color.surface.canvas, fontSize: "0.75rem", fontWeight: 600, lineHeight: "20px", textAlign: "center" }}>
                    {count}
                  </Box>
                ) : null}
              </Button>
              <Box sx={{ display: { xs: "none", md: "block" } }}>
                <AccountMenu />
              </Box>
              <MobileMenu links={links} />
            </Box>
          ) : (
            <Box sx={{ display: "flex", alignItems: "center", gap: { xs: 0.5, sm: 1 } }}>
              <Button
                variant="text"
                component={NextLink}
                href="/organisers"
                aria-current={isCurrent(pathname, "/organisers") ? "page" : undefined}
                sx={{ display: { xs: "none", lg: "inline-flex" }, whiteSpace: "nowrap", fontWeight: isCurrent(pathname, "/organisers") ? 600 : 500, textDecoration: isCurrent(pathname, "/organisers") ? "underline" : "none", textDecorationThickness: 2, textUnderlineOffset: 8 }}
              >
                {t("For organisers")}
              </Button>
              <Button variant="text" component={NextLink} href="/login" sx={{ display: { xs: "none", md: "inline-flex" }, whiteSpace: "nowrap" }}>
                {t("Log in")}
              </Button>
              <Button variant="contained" component={NextLink} href={joinHref} sx={{ px: { xs: 2, sm: 3 } }}>
                {t("Join")}
              </Button>
              <MobileMenu links={links} joinHref={joinHref} />
            </Box>
          )}
        </Toolbar>
        {/* Phones and small tablets: search sits on its own row under the logo. */}
        {showSearch ? (
          <Box sx={{ display: { xs: "block", md: "none" }, pb: 1.5 }}>
            <NavSearch variant="phone" />
          </Box>
        ) : null}
      </Container>
    </AppBar>
  );
}

function Footer() {
  const { t } = useLanguage();
  const links = [
    { href: "/", label: t("Nights") },
    { href: "/organisers", label: t("For organisers") },
    { href: "/privacy", label: "Privacy notice" },
  ];
  return (
    <Box component="footer" sx={{ borderTop: `1px solid ${color.border.hairline}`, bgcolor: color.surface.soft, mt: 8 }}>
      <Container sx={{ maxWidth: layout.contentMax + 48, px: { xs: 2, sm: 3 }, py: { xs: 4, sm: 5 } }} maxWidth={false}>
        <Box sx={{ display: "flex", flexDirection: { xs: "column", sm: "row" }, justifyContent: "space-between", gap: 3 }}>
          <Box sx={{ maxWidth: 360 }}>
            <Box sx={{ mb: 1 }}>
              <Logo size={28} />
            </Box>
            <Typography variant="body2" sx={{ color: color.text.secondary }}>
              {t("Afro-Latin dance nights that are really on.")}
            </Typography>
          </Box>
          <Box component="nav" aria-label={t("Footer")}>
            <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0, display: "flex", flexDirection: { xs: "column", sm: "row" }, gap: { xs: 0, sm: 3 } }}>
              {links.map((l) => (
                <li key={l.href}>
                  <Link component={NextLink} href={l.href} variant="body2" sx={{ display: "inline-block", py: 1.25 }}>
                    {l.label}
                  </Link>
                </li>
              ))}
              {analyticsEnabled && (
                <li>
                  <Link component="button" type="button" variant="body2" onClick={openCookieSettings} sx={{ display: "inline-block", py: 1.25 }}>
                    {t("Cookie settings")}
                  </Link>
                </li>
              )}
            </Box>
          </Box>
        </Box>
        <Typography variant="body2" sx={{ color: color.text.muted, mt: 3 }}>
          © 2026 Dance Tonight <LanguageSwitch />
        </Typography>
      </Container>
    </Box>
  );
}

export function PageShell({ children }: { children: React.ReactNode }) {
  const { t } = useLanguage();
  return (
    <Box sx={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <a className="skip-link" href="#main">
        {t("Skip to main content")}
      </a>
      <Header />
      <Box component="main" id="main" tabIndex={-1} sx={{ flex: 1, outline: "none" }}>
        {children}
      </Box>
      <Footer />
    </Box>
  );
}
