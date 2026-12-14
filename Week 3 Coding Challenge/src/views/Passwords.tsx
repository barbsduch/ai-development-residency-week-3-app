"use client";

import { useRef, useState } from "react";
import NextLink from "next/link";
import { useRouter } from "next/navigation";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import ArrowBack from "@mui/icons-material/ArrowBack";
import { MockInbox } from "@/components/MockPanel";
import { FormAlert, FormPage, FormSkeleton, PageTitle, PasswordField } from "@/components/ui";
import { useAuth } from "@/lib/auth/AuthContext";
import { emailError, landingPathFor, passwordError, setFlash, track } from "@/lib/helpers";

// FR-7.1
export function ForgotPasswordView() {
  const { backend } = useAuth();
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
    } catch {
      setState("failed");
    }
  }

  const back = (
    <Button component={NextLink} href="/login" variant="text" startIcon={<ArrowBack />} sx={{ ml: -1.5, mb: 2 }}>
      Back to log in
    </Button>
  );

  if (state === "sent")
    return (
      <FormPage>
        {back}
        <PageTitle>Check your email</PageTitle>
        <Typography role="status" sx={{ mb: 1 }}>
          If there&rsquo;s an account for <strong>{email.trim()}</strong>, we&rsquo;ve sent a reset link.
        </Typography>
        <Typography sx={{ color: "text.secondary" }}>The link works for 1 hour.</Typography>
        <MockInbox email={email} kind="recovery" />
      </FormPage>
    );

  return (
    <FormPage>
      {back}
      <PageTitle>Forgot your password?</PageTitle>
      <Typography sx={{ mb: 3 }}>Enter your email and we&rsquo;ll send you a link to set a new password.</Typography>
      {state === "failed" && <FormAlert>Couldn&rsquo;t send the link. Check your connection and try again.</FormAlert>}
      <Box component="form" noValidate onSubmit={onSubmit} sx={{ display: "grid", gap: 2.5 }}>
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          value={email}
          inputRef={inputRef}
          onChange={(e) => setEmail(e.target.value)}
          error={!!error}
          helperText={error}
        />
        <Button type="submit" variant="contained" fullWidth disabled={state === "sending"}>
          {state === "sending" ? "Sending…" : "Send reset link"}
        </Button>
      </Box>
    </FormPage>
  );
}

// FR-7.2 (opened from the email link, which signs the person in)
export function ResetPasswordView() {
  const { backend, status, account, refresh } = useAuth();
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [state, setState] = useState<"idle" | "saving" | "failed">("idle");
  const inputRef = useRef<HTMLInputElement>(null);

  if (status === "loading") return <FormSkeleton />;
  if (!account)
    return (
      <FormPage>
        <PageTitle>This link has expired</PageTitle>
        <Typography sx={{ mb: 3 }}>Ask for a new one.</Typography>
        <Button variant="contained" fullWidth component={NextLink} href="/forgot-password">
          Get a new reset link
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
    } catch {
      setState("failed");
    }
  }

  return (
    <FormPage>
      <PageTitle>Set a new password</PageTitle>
      {state === "failed" && <FormAlert>Couldn&rsquo;t save your password. Check your connection and try again.</FormAlert>}
      <Box component="form" noValidate onSubmit={onSubmit} sx={{ display: "grid", gap: 2.5 }}>
        {/* Hidden username helps password managers save the new password to the right account. */}
        <input type="email" name="username" autoComplete="username" value={account.email} readOnly hidden />
        <PasswordField
          label="New password"
          autoComplete="new-password"
          value={password}
          inputRef={inputRef}
          onChange={(e) => setPassword(e.target.value)}
          onBlur={() => password && setError(passwordError(password))}
          error={!!error}
          helperText={error ?? "At least 8 characters."}
        />
        <Button type="submit" variant="contained" fullWidth disabled={state === "saving"}>
          {state === "saving" ? "Saving…" : "Save new password"}
        </Button>
      </Box>
    </FormPage>
  );
}
