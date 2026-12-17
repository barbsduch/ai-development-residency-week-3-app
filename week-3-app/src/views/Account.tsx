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

import Typography from "@mui/material/Typography";
import { SignedInOnly } from "@/components/Guards";
import { ContentPage, PageTitle } from "@/components/ui";
import { ProfileSummary } from "@/components/ProfileSummary";
import { useAuth, useLogOut } from "@/lib/auth/AuthContext";
import { emailFailure, type Account } from "@/lib/auth/types";
import { initialsFor } from "@/lib/auth/initials";
import Avatar from "@mui/material/Avatar";
import { setFlash, setLeavingSession, track } from "@/lib/helpers";

function Section({ title, children, first = false }: { title: string; children: React.ReactNode; first?: boolean }) {
  const heading = title.replace(/\s+/g, "-");
  return (
    <Box component="section" aria-labelledby={`sec-${heading}`} sx={{ my: 2, p: { xs: 2.5, sm: 3.5 }, bgcolor: "background.paper", borderRadius: "20px", border: 1, borderColor: first ? "primary.main" : "divider" }}>
      <Typography variant="h2" id={`sec-${heading}`} sx={{ mb: 1.5 }}>
        {title}
      </Typography>
      {children}
    </Box>
  );
}

function AccountDetails({ account }: { account: Account }) {
  const { t, locale } = useLanguage();
  const es = locale === "es";
  const { backend, refresh } = useAuth();
  const router = useRouter();
  const logOut = useLogOut();
  const [resetFailure, setResetFailure] = useState("");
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
    } catch (error) {
      setResetFailure(emailFailure(error));
      setReset("failed");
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
      <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 3, "& h1": { mb: 0 } }}>
        <Avatar aria-hidden="true" sx={{ width: 56, height: 56, fontSize: "1.25rem", fontWeight: 700, bgcolor: "var(--dt-tonal-bg)", color: "var(--dt-tonal-fg)" }}>
          {initialsFor(account)}
        </Avatar>
        <PageTitle>{t("Profile")}</PageTitle>
      </Box>

      <Section first title={isDancer ? t("Your dance preferences") : t("Your organiser profile")}>
        <ProfileSummary account={account} />
      </Section>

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
              {isDancer ? t("Dancer") : t("Organiser")}
            </Typography>
          </Box>
        </Box>
        <Typography variant="body2" sx={{ color: "text.secondary", mt: 2 }}>
          {es ? "El tipo de cuenta se elige al registrarse y no se puede cambiar." : "Your account type is set at signup and can’t be changed."}
        </Typography>
      </Section>

      <Section title={t("Password")}>
        <Button variant="outlined" size="small" onClick={changePassword} disabled={reset === "sending"}>
          {reset === "sending" ? t("Sending…") : t("Change password")}
        </Button>
        <Box role="status" aria-live="polite">
          {reset === "sent" && (
            <Typography sx={{ mt: 2 }}>
              {t("We sent a link to")} <strong>{account.email}</strong>. {es ? "Ábrelo para cambiar tu contraseña." : "Open it to set a new password."}
            </Typography>
          )}
        </Box>
        {reset === "failed" && (
          <Alert severity="error" role="alert" sx={{ mt: 2 }}>
            {t(resetFailure)}
          </Alert>
        )}
      </Section>


      <Section title={t("Log out")}>
        <Button variant="outlined" size="small" onClick={logOut}>
          {t("Log out")}
        </Button>
      </Section>

      <Section title={t("Delete account")}>
        <Typography sx={{ mb: 2 }}>{es ? "Se eliminarán tu perfil, tus planes y tus eventos." : "This removes your profile, plans and event listings."}</Typography>
        <Button variant="text" size="small" color="error" onClick={() => setDialogOpen(true)} sx={{ color: "error.main" }}>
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
            {es ? "Se eliminarán tu cuenta, tus planes y tus eventos. No podrás recuperarlos." : "Your account, plans and listings will be deleted. You can’t undo this."}
          </DialogContentText>
          {deleteFailed && (
            <Alert severity="error" role="alert" sx={{ mt: 2 }}>
              {es ? "No se ha podido eliminar la cuenta. Comprueba la conexión y vuelve a intentarlo." : "Couldn’t delete your account. Check your connection and try again."}
            </Alert>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3, gap: 1, flexWrap: "wrap" }}>
          <Button variant="outlined" autoFocus onClick={() => setDialogOpen(false)} disabled={deleting}>
            {t("Cancel")}
          </Button>
          <Button variant="contained" color="error" onClick={deleteAccount} disabled={deleting}>
            {deleting ? t("Deleting…") : t("Delete account")}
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
