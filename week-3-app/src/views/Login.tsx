"use client";

import { useRef, useState } from "react";
import NextLink from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Link from "@mui/material/Link";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { FormAlert, FormPage, PageTitle, PasswordField } from "@/components/ui";
import { useAuth } from "@/lib/auth/AuthContext";
import { AuthError } from "@/lib/auth/types";
import { emailError, landingPathFor, safeNext, track } from "@/lib/helpers";

type LoginProblem = "invalid" | "too_many" | "unconfirmed" | "network";

const resetLink = (
  <Link component={NextLink} href="/forgot-password" sx={{ color: "inherit" }}>
    reset your password
  </Link>
);

// FR-5
export function LoginView() {
  const { backend, refresh } = useAuth();
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [problem, setProblem] = useState<LoginProblem | null>(null);
  const [busy, setBusy] = useState(false);
  const [resend, setResend] = useState<"idle" | "sending" | "sent">("idle");
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const alertRef = useRef<HTMLDivElement>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    const next = { email: emailError(email) ?? undefined, password: password ? undefined : "Enter your password." };
    setErrors(next);
    if (next.email) return emailRef.current?.focus();
    if (next.password) return passwordRef.current?.focus();
    setBusy(true);
    setProblem(null);
    setResend("idle");
    try {
      const account = await backend.signIn(email, password);
      track("login_succeeded");
      await refresh();
      const onboarding = landingPathFor(account);
      router.replace(onboarding !== "/" ? onboarding : safeNext(params.get("next")) ?? "/");
    } catch (err) {
      track("login_failed");
      const code = err instanceof AuthError ? err.code : "network";
      setProblem(
        code === "invalid_credentials"
          ? "invalid"
          : code === "too_many_requests"
            ? "too_many"
            : code === "email_not_confirmed"
              ? "unconfirmed"
              : "network",
      );
      if (code === "invalid_credentials") setPassword("");
      setBusy(false);
      setTimeout(() => alertRef.current?.focus(), 0);
    }
  }

  async function sendNewLink() {
    setResend("sending");
    try {
      await backend.resendConfirmation(email);
      setResend("sent");
    } catch {
      setResend("idle");
      setProblem("network");
    }
  }

  return (
    <FormPage>
      <PageTitle>Welcome back</PageTitle>
      <Typography color="text.secondary" sx={{ mt: -1, mb: 4 }}>Log in to manage your nights and find your next dance.</Typography>

      {problem === "invalid" && (
        <FormAlert ref={alertRef}>Email or password is wrong. Try again or {resetLink}.</FormAlert>
      )}
      {problem === "too_many" && (
        <FormAlert ref={alertRef}>Too many tries. Wait a few minutes or {resetLink}.</FormAlert>
      )}
      {problem === "network" && (
        <FormAlert ref={alertRef}>Couldn&rsquo;t log you in. Check your connection and try again.</FormAlert>
      )}
      {problem === "unconfirmed" && (
        <FormAlert
          ref={alertRef}
          action={
            resend === "sent" ? undefined : (
              <Button color="inherit" onClick={sendNewLink} disabled={resend === "sending"} sx={{ minHeight: 40, whiteSpace: "nowrap" }}>
                {resend === "sending" ? "Sending…" : "Send a new link"}
              </Button>
            )
          }
        >
          Confirm your email first. Check your inbox or send a new link.
          {resend === "sent" && (
            <Box component="span" role="status" sx={{ display: "block", fontWeight: 600, mt: 1 }}>
              Link sent.
            </Box>
          )}
        </FormAlert>
      )}

      <Box component="form" noValidate onSubmit={onSubmit} sx={{ display: "grid", gap: 2.5, mt: problem === "unconfirmed" && resend === "sent" ? 3 : 0 }}>
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          value={email}
          inputRef={emailRef}
          onChange={(e) => setEmail(e.target.value)}
          error={!!errors.email}
          helperText={errors.email}
        />
        <Box>
          <PasswordField
            label="Password"
            autoComplete="current-password"
            value={password}
            inputRef={passwordRef}
            onChange={(e) => setPassword(e.target.value)}
            error={!!errors.password}
            helperText={errors.password}
          />
          <Link component={NextLink} href="/forgot-password" sx={{ display: "inline-block", mt: 1, py: 1 }}>
            Forgot password?
          </Link>
        </Box>
        <Button type="submit" variant="contained" fullWidth disabled={busy}>
          {busy ? "Logging in…" : "Log in"}
        </Button>
      </Box>

      <Typography sx={{ mt: 4 }}>
        New here?{" "}
        <Link component={NextLink} href="/signup">
          Join Dance Tonight
        </Link>
      </Typography>
    </FormPage>
  );
}
