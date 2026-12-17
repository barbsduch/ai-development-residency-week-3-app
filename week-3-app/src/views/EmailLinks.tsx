"use client";

import { useLanguage } from "@/components/Language";

import { useEffect, useRef, useState } from "react";
import NextLink from "next/link";
import { useSearchParams } from "next/navigation";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { FormAlert, FormPage, PageTitle } from "@/components/ui";
import { useAuth } from "@/lib/auth/AuthContext";
import { AuthError, emailFailure } from "@/lib/auth/types";
import { claimSignupNight, emailError, getPendingEmail, landingPathFor, takeNight, track } from "@/lib/helpers";

const RESEND_WAIT_S = 60;

/** "Send it again" with the 60-second wait (FR-4.2). */
function ResendButton({ email, label }: { email: string; label: string }) {
  const { t } = useLanguage();
  const { backend } = useAuth();
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [failure, setFailure] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(0);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const t = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [secondsLeft]);

  async function send() {
    setState("sending");
    try {
      await backend.resendConfirmation(email);
      setState("sent");
      setSecondsLeft(RESEND_WAIT_S);
    } catch (err) {
      setFailure(emailFailure(err));
      setState("error");
    }
  }

  const waiting = secondsLeft > 0;
  return (
    <Box>
      <Box role="status" aria-live="polite" sx={{ minHeight: 24, mb: 1 }}>
        {state === "sent" && <Typography sx={{ fontWeight: 600 }}>{t("Link sent.")}</Typography>}
      </Box>
      {state === "error" && (
        <FormAlert>{t(failure)}</FormAlert>
      )}
      <Button variant="outlined" onClick={send} disabled={state === "sending" || waiting} aria-describedby={waiting ? "resend-wait" : undefined}>
        {state === "sending" ? t("Sending…") : label}
      </Button>
      {waiting && (
        <Typography id="resend-wait" variant="body2" sx={{ color: "text.secondary", mt: 1 }}>
          {t("You can send it again in")} {secondsLeft} {t("seconds.")}
        </Typography>
      )}
    </Box>
  );
}

// FR-4.1, FR-4.2
export function CheckEmailView() {
  const { t } = useLanguage();
  const [email, setEmail] = useState<string | null>(null);
  useEffect(() => setEmail(getPendingEmail()), []);
  if (email === null) return null;

  return (
    <FormPage>
      <PageTitle>{t("Check your email")}</PageTitle>
      <Typography sx={{ mb: 3 }}>
        {email ? (
          <>
            {t("We sent a link to")} <strong>{email}</strong>{t(". Open it to finish signing up.")}
          </>
        ) : (
          t("We sent you a link. Open it to finish signing up.")
        )}
      </Typography>
      <Typography sx={{ mb: 3 }}>{t("Open the link in this browser on this device.")}</Typography>
      {email && <ResendButton email={email} label={t("Send it again")} />}
    </FormPage>
  );
}

/** Expired confirm link: asks for the email so we can send a new one (default to confirm). */
function ExpiredConfirm() {
  const { t } = useLanguage();
  const { backend } = useAuth();
  const [email, setEmail] = useState(getPendingEmail());
  const [failure, setFailure] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [state, setState] = useState<"idle" | "sending" | "sent" | "failed">("idle");
  const inputRef = useRef<HTMLInputElement>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const err = emailError(email);
    setError(err);
    if (err) {
      inputRef.current?.focus();
      return;
    }
    setState("sending");
    try {
      await backend.resendConfirmation(email);
      setState("sent");
    } catch (err) {
      setFailure(emailFailure(err));
      setState("failed");
    }
  }

  if (state === "sent")
    return (
      <FormPage>
        <PageTitle>{t("Check your email")}</PageTitle>
        <Typography role="status" sx={{ mb: 3 }}>
          {t("If")} <strong>{email.trim()}</strong> {t("is waiting to be confirmed, we’ve sent it a new link.")}
        </Typography>
      </FormPage>
    );

  return (
    <FormPage>
      <PageTitle>{t("This link has expired")}</PageTitle>
      <Typography sx={{ mb: 3 }}>{t("Send a new one.")}</Typography>
      {state === "failed" && <FormAlert>{t(failure)}</FormAlert>}
      <Box component="form" noValidate onSubmit={onSubmit} sx={{ display: "grid", gap: 2.5 }}>
        <TextField
          label={t("Email")}
          type="email"
          autoComplete="email"
          value={email}
          inputRef={inputRef}
          onChange={(e) => setEmail(e.target.value)}
          error={!!error}
          helperText={t(error ?? "The email you signed up with.")}
        />
        <Button type="submit" variant="contained" fullWidth disabled={state === "sending"}>
          {state === "sending" ? t("Sending…") : t("Send a new link")}
        </Button>
      </Box>
    </FormPage>
  );
}

function ExpiredReset() {
  const { t } = useLanguage();
  return (
    <FormPage>
      <PageTitle>{t("This link has expired")}</PageTitle>
      <Typography sx={{ mb: 3 }}>{t("Ask for a new one.")}</Typography>
      <Button variant="contained" fullWidth component={NextLink} href="/forgot-password">
        {t("Get a new reset link")}
      </Button>
    </FormPage>
  );
}

// FR-4.3, FR-4.4, FR-7 (the page every email link opens)
export function ConfirmLinkView() {
  const { t } = useLanguage();
  const { backend, refresh } = useAuth();
  const params = useSearchParams();
  const [state, setState] = useState<"working" | "expired" | "wrong_browser" | "error">("working");
  const ran = useRef(false);
  const isRecovery = params.get("type") === "recovery" || params.get("next") === "/reset-password";

  useEffect(() => {
    if (ran.current) return;
    ran.current = true;
    (async () => {
      try {
        const kind = await backend.handleEmailLink(new URLSearchParams(params.toString()));
        const account = await refresh();
        // A full page move (not router.replace): the app reloads with the new session,
        // and the page can't get stuck on "Opening your link…" (bug found 12 Dec 2026).
        if (kind === "recovery") {
          window.location.replace("/reset-password");
          return;
        }
        if (account) {
          track("email_confirmed", { type: account.profile.account_type });
          claimSignupNight(account.profile.id);
          const landing = landingPathFor(account);
          window.location.replace(landing === "/" ? takeNight(account.profile.id) ?? landing : landing);
        } else {
          window.location.replace("/login");
        }
      } catch (err) {
        setState(err instanceof AuthError && err.code === "wrong_browser" ? "wrong_browser" :
          err instanceof AuthError && err.code === "link_expired" ? "expired" : "error");
      }
    })();
  }, [backend, params, refresh]);

  if (state === "wrong_browser") return (
    <FormPage>
      <PageTitle>{t("Open the link in the original browser")}</PageTitle>
      <Typography sx={{ mb: 3 }}>{t("Use the browser and device where you requested the email. If you already confirmed your account, you can log in.")}</Typography>
      <Button variant="contained" fullWidth component={NextLink} href={isRecovery ? "/forgot-password" : "/login"}>
        {isRecovery ? t("Get a new reset link") : t("Log in")}
      </Button>
    </FormPage>
  );
  if (state === "expired") return isRecovery ? <ExpiredReset /> : <ExpiredConfirm />;
  if (state === "error")
    return (
      <FormPage>
        <Alert severity="error" role="alert">
          {t("Couldn’t open this link. Check your connection and reload the page.")}
        </Alert>
      </FormPage>
    );
  return (
    <FormPage>
      <Box role="status" sx={{ display: "flex", alignItems: "center", gap: 2 }}>
        <CircularProgress size={24} aria-hidden="true" />
        <Typography>{t("Opening your link…")}</Typography>
      </Box>
    </FormPage>
  );
}
