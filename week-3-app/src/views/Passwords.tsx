"use client";

import { AuthError, emailFailure } from "@/lib/auth/types";
import { useLanguage } from "@/components/Language";

import { useRef, useState } from "react";
import NextLink from "next/link";
import { useRouter } from "next/navigation";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import ArrowBack from "@mui/icons-material/ArrowBack";
import { FormAlert, FormPage, FormSkeleton, LoadError, PageTitle, PasswordField } from "@/components/ui";
import { useAuth } from "@/lib/auth/AuthContext";
import { emailError, landingPathFor, passwordError, setFlash, track } from "@/lib/helpers";

// FR-7.1
export function ForgotPasswordView() {
  const { t } = useLanguage();
  const { backend } = useAuth();
  const [failure, setFailure] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [state, setState] = useState<"idle" | "sending" | "sent" | "failed">("idle");
  const inputRef = useRef<HTMLInputElement>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const err = emailError(email);
    setError(err);
    if (err) return inputRef.current?.focus();
    setState("sending");
    try {
      await backend.requestPasswordReset(email);
      track("password_reset_requested");
      setState("sent");
    } catch (err) {
      setFailure(emailFailure(err));
      setState("failed");
    }
  }

  const back = (
    <Button component={NextLink} href="/login" variant="text" startIcon={<ArrowBack />} sx={{ ml: -1.5, mb: 2 }}>
      {t("Back to log in")}
    </Button>
  );

  if (state === "sent")
    return (
      <FormPage>
        {back}
        <PageTitle>{t("Check your email")}</PageTitle>
        <Typography role="status" sx={{ mb: 1 }}>
          {t("If there’s an account for")} <strong>{email.trim()}</strong>{t(", we’ve sent a reset link.")}
        </Typography>
        <Typography sx={{ color: "text.secondary" }}>{t("Open the link in this browser on this device.")}</Typography>
      </FormPage>
    );

  return (
    <FormPage>
      {back}
      <PageTitle>{t("Forgot your password?")}</PageTitle>
      <Typography sx={{ mb: 3 }}>{t("Enter your email and we’ll send you a link to set a new password.")}</Typography>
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
          helperText={error && t(error)}
        />
        <Button type="submit" variant="contained" fullWidth disabled={state === "sending"}>
          {state === "sending" ? t("Sending…") : t("Send reset link")}
        </Button>
      </Box>
    </FormPage>
  );
}

// FR-7.2 (opened from the email link, which signs the person in)
export function ResetPasswordView() {
  const { t } = useLanguage();
  const { backend, status, account, refresh } = useAuth();
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [state, setState] = useState<"idle" | "saving" | "failed">("idle");
  const inputRef = useRef<HTMLInputElement>(null);

  if (status === "loading") return <FormSkeleton />;
  if (status === "error") return <LoadError onRetry={() => refresh()} />;
  if (!account)
    return (
      <FormPage>
        <PageTitle>{t("This link has expired")}</PageTitle>
        <Typography sx={{ mb: 3 }}>{t("Ask for a new one.")}</Typography>
        <Button variant="contained" fullWidth component={NextLink} href="/forgot-password">
          {t("Get a new reset link")}
        </Button>
      </FormPage>
    );

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const err = passwordError(password);
    setError(err);
    if (err) return inputRef.current?.focus();
    setState("saving");
    try {
      await backend.updatePassword(password);
      const fresh = await refresh();
      setFlash("Password changed.");
      router.replace(fresh ? landingPathFor(fresh) : "/");
    } catch (error) {
      if (error instanceof AuthError && error.code === "same_password") {
        setError("Choose a different password from your current one.");
        setState("idle");
        inputRef.current?.focus();
        return;
      }
      setState("failed");
    }
  }

  return (
    <FormPage>
      <PageTitle>{t("Set a new password")}</PageTitle>
      {state === "failed" && <FormAlert>{t("Couldn’t save your password. Check your connection and try again.")}</FormAlert>}
      <Box component="form" noValidate onSubmit={onSubmit} sx={{ display: "grid", gap: 2.5 }}>
        {/* Hidden username helps password managers save the new password to the right account. */}
        <input type="email" name="username" autoComplete="username" value={account.email} readOnly hidden />
        <PasswordField
          label={t("New password")}
          autoComplete="new-password"
          value={password}
          inputRef={inputRef}
          onChange={(e) => { setPassword(e.target.value); setError(null); }}
          onBlur={() => password && !error && setError(passwordError(password))}
          error={!!error}
          helperText={t(error ?? "At least 8 characters.")}
        />
        <Button type="submit" variant="contained" fullWidth disabled={state === "saving"}>
          {state === "saving" ? t("Saving…") : t("Save new password")}
        </Button>
      </Box>
    </FormPage>
  );
}
