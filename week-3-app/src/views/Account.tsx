"use client";

import { useLanguage } from "@/components/Language";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";
import DialogTitle from "@mui/material/DialogTitle";
import Divider from "@mui/material/Divider";
import Typography from "@mui/material/Typography";
import { SignedInOnly } from "@/components/Guards";
import { ContentPage, PageTitle } from "@/components/ui";
import { ProfileSummary } from "@/components/ProfileSummary";
import { useAuth } from "@/lib/auth/AuthContext";
import type { Account } from "@/lib/auth/types";
import { setFlash, setLeavingSession, track } from "@/lib/helpers";

function Section({ title, children, first = false }: { title: string; children: React.ReactNode; first?: boolean }) {
  return (
    <Box component="section" aria-labelledby={`sec-${title}`} sx={{ pt: first ? 0 : 3, pb: 3 }}>
      <Typography variant="h2" id={`sec-${title}`} sx={{ mb: 1.5 }}>
        {title}
      </Typography>
      {children}
    </Box>
  );
}

function AccountDetails({ account }: { account: Account }) {
  const { t } = useLanguage();
  const { backend, refresh } = useAuth();
  const router = useRouter();
  const isDancer = account.profile.account_type === "dancer";
  const [reset, setReset] = useState<"idle" | "sending" | "sent" | "failed">("idle");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteFailed, setDeleteFailed] = useState(false);

  async function changePassword() {
    setReset("sending");
    try {
      await backend.requestPasswordReset(account.email);
      track("password_reset_requested");
      setReset("sent");
    } catch {
      setReset("failed");
    }
  }

  async function logOut() {
    setLeavingSession(true);
    try {
      await backend.signOut();
    } finally {
      await refresh();
      setFlash("You're logged out.");
      router.replace("/");
    }
  }

  async function deleteAccount() {
    setDeleting(true);
    setDeleteFailed(false);
    setLeavingSession(true);
    try {
      await backend.deleteAccount();
      track("account_deleted", { type: account.profile.account_type });
      await refresh();
      setFlash("Your account is deleted.");
      router.replace("/");
    } catch {
      setLeavingSession(false);
      setDeleting(false);
      setDeleteFailed(true);
    }
  }

  return (
    <ContentPage width={640}>
      <PageTitle>{t("Profile")}</PageTitle>

      <Section first title={isDancer ? "Your dance preferences" : "Your organiser profile"}>
        <ProfileSummary account={account} />
      </Section>
      <Divider />

      <Section title={t("Your details")}>
        <Box component="dl" sx={{ m: 0, display: "grid", gap: 2 }}>
          <Box>
            <Typography component="dt" variant="h3">
              {t("Email")}
            </Typography>
            <Typography component="dd" sx={{ m: 0, overflowWrap: "anywhere" }}>
              {account.email}
            </Typography>
          </Box>
          <Box>
            <Typography component="dt" variant="h3">
              {t("Account type")}
            </Typography>
            <Typography component="dd" sx={{ m: 0 }}>
              {isDancer ? "Dancer" : "Organiser"}
            </Typography>
          </Box>
        </Box>
        <Typography variant="body2" sx={{ color: "text.secondary", mt: 2 }}>
          Need a different account type? Delete this account, then join again with the right one.
        </Typography>
      </Section>
      <Divider />

      <Section title={t("Password")}>
        <Button variant="outlined" onClick={changePassword} disabled={reset === "sending"}>
          {reset === "sending" ? t("Sending…") : "Change password"}
        </Button>
        <Box role="status" aria-live="polite">
          {reset === "sent" && (
            <Typography sx={{ mt: 2 }}>
              We&rsquo;ve sent a link to <strong>{account.email}</strong>. Open it to set a new password.
            </Typography>
          )}
        </Box>
        {reset === "failed" && (
          <Alert severity="error" role="alert" sx={{ mt: 2 }}>
            {t("Couldn’t send the link. Check your connection and try again.")}
          </Alert>
        )}
      </Section>
      <Divider />


      <Section title={t("Log out")}>
        <Button variant="outlined" onClick={logOut}>
          {t("Log out")}
        </Button>
      </Section>
      <Divider />

      <Section title={t("Delete account")}>
        <Typography sx={{ mb: 2 }}>This deletes your account and everything you&rsquo;ve told us.</Typography>
        <Button variant="contained" color="error" onClick={() => setDialogOpen(true)}>
          {t("Delete account")}
        </Button>
      </Section>

      <Dialog
        open={dialogOpen}
        onClose={() => !deleting && setDialogOpen(false)}
        aria-labelledby="delete-title"
        aria-describedby="delete-body"
      >
        <DialogTitle id="delete-title" sx={{ fontWeight: 600 }}>
          {t("Delete your account?")}
        </DialogTitle>
        <DialogContent>
          <DialogContentText id="delete-body" sx={{ color: "text.primary" }}>
            Your account and everything you&rsquo;ve told us will be deleted. You can&rsquo;t undo this.
          </DialogContentText>
          {deleteFailed && (
            <Alert severity="error" role="alert" sx={{ mt: 2 }}>
              Couldn&rsquo;t delete your account. Check your connection and try again.
            </Alert>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3, gap: 1, flexWrap: "wrap" }}>
          <Button variant="outlined" autoFocus onClick={() => setDialogOpen(false)} disabled={deleting}>
            {t("Cancel")}
          </Button>
          <Button variant="contained" color="error" onClick={deleteAccount} disabled={deleting}>
            {deleting ? "Deleting…" : t("Delete account")}
          </Button>
        </DialogActions>
      </Dialog>
    </ContentPage>
  );
}

// FR-12
export function AccountView() {
  return <SignedInOnly need="onboarded">{(account) => <AccountDetails account={account} />}</SignedInOnly>;
}
