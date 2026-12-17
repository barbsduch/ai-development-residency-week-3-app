"use client";

import { useLanguage } from "@/components/Language";

import { useRef, useState } from "react";
import NextLink from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Checkbox from "@mui/material/Checkbox";
import FormControl from "@mui/material/FormControl";
import FormControlLabel from "@mui/material/FormControlLabel";
import FormHelperText from "@mui/material/FormHelperText";
import Link from "@mui/material/Link";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import ArrowBack from "@mui/icons-material/ArrowBack";
import { FormAlert, FormPage, PageTitle, PasswordField } from "@/components/ui";
import { useAuth } from "@/lib/auth/AuthContext";
import { AuthError, PRIVACY_VERSION, type AccountType } from "@/lib/auth/types";
import { bindNightToAccount, emailError, nightQuery, passwordError, setPendingEmail, track } from "@/lib/helpers";

type Field = "email" | "password" | "adult" | "privacy";

// FR-3
export function SignupFormView({ type }: { type: AccountType }) {
  const { t, locale } = useLanguage();
  const { backend, refresh } = useAuth();
  const destination = useSearchParams().get("next");
  const query = nightQuery(destination);
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [adult, setAdult] = useState(false);
  const [privacy, setPrivacy] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [formError, setFormError] = useState<"email_taken" | "email_delivery" | "too_many_requests" | "network" | null>(null);
  const [busy, setBusy] = useState(false);
  const refs = {
    email: useRef<HTMLInputElement>(null),
    password: useRef<HTMLInputElement>(null),
    adult: useRef<HTMLInputElement>(null),
    privacy: useRef<HTMLInputElement>(null),
  };
  const alertRef = useRef<HTMLDivElement>(null);
  const started = useRef(false);

  const title = type === "dancer" ? t("Join as a dancer") : t("Join as an organiser");

  function markStarted() {
    if (!started.current) {
      started.current = true;
      track("signup_started", { type });
    }
  }

  function validate(): Partial<Record<Field, string>> {
    const e: Partial<Record<Field, string>> = {};
    const em = emailError(email);
    const pw = passwordError(password);
    if (em) e.email = em;
    if (pw) e.password = pw;
    if (!adult) e.adult = "Confirm you’re 18 or over.";
    if (!privacy) e.privacy = "Confirm you’ve read the privacy notice.";
    return e;
  }

  async function onSubmit(ev: React.FormEvent) {
    ev.preventDefault();
    if (busy) return;
    const e = validate();
    setErrors(e);
    const first = (["email", "password", "adult", "privacy"] as Field[]).find((f) => e[f]);
    if (first) {
      refs[first].current?.focus();
      return;
    }
    setBusy(true);
    setFormError(null);
    try {
      const { userId, signedIn } = await backend.signUp({ email, password, accountType: type, confirmed18Plus: true, privacyVersion: PRIVACY_VERSION });
      track("signup_completed", { type });
      bindNightToAccount(destination, userId, !signedIn);
      if (signedIn) {
        // Supabase can create a session immediately when email confirmation is off.
        await refresh();
        router.replace(`/welcome/${type}`);
        return;
      }
      setPendingEmail(email.trim());
      router.push("/check-email");
    } catch (err) {
      if (err instanceof AuthError && err.code === "email_invalid") {
        setErrors((x) => ({ ...x, email: "We can't send an email to this address. Check it, or use another one." }));
        setBusy(false);
        setTimeout(() => refs.email.current?.focus(), 0);
        return;
      }
      setPassword("");
      setFormError(err instanceof AuthError && ["email_taken", "email_delivery", "too_many_requests"].includes(err.code) ? err.code as "email_taken" | "email_delivery" | "too_many_requests" : "network");
      setBusy(false);
      setTimeout(() => alertRef.current?.focus(), 0);
    }
  }

  return (
    <FormPage>
      <Button component={NextLink} href={`/signup${query}`} variant="text" startIcon={<ArrowBack />} sx={{ ml: -1.5, mb: 2 }}>
        {t("Back")}
      </Button>
      <PageTitle>{title}</PageTitle>

      {formError === "email_taken" && (
        <FormAlert ref={alertRef}>
          {t("This email already has an account.")}{" "}
          <Link component={NextLink} href={`/login${query}`} sx={{ color: "inherit" }}>
            {t("Log in")}
          </Link>{" "}
          {t("or")}{" "}
          <Link component={NextLink} href="/forgot-password" sx={{ color: "inherit" }}>
            {t("reset your password")}
          </Link>
          .
        </FormAlert>
      )}
      {formError === "email_delivery" && (
        <FormAlert ref={alertRef}>{locale === "es" ? "No podemos enviar correos de confirmación a esta dirección por ahora. Puedes seguir explorando sin una cuenta." : "We can’t deliver a confirmation email to this address right now. You can still browse without an account."} <Link component={NextLink} href="/">{t("Find nights")}</Link></FormAlert>
      )}
      {formError === "too_many_requests" && (
        <FormAlert ref={alertRef}>{locale === "es" ? "Espera unos minutos antes de volver a intentarlo." : "Please wait a few minutes before trying again."}</FormAlert>
      )}
      {formError === "network" && (
        <FormAlert ref={alertRef}>{t("Couldn’t create your account. Check your connection and try again.")}</FormAlert>
      )}

      <Box component="form" noValidate onSubmit={onSubmit} onChange={markStarted} sx={{ display: "grid", gap: 2.5 }}>
        <TextField
          label={t("Email")}
          type="email"
          autoComplete="email"
          value={email}
          inputRef={refs.email}
          onChange={(e) => setEmail(e.target.value)}
          onBlur={() => email && setErrors((x) => ({ ...x, email: emailError(email) ?? undefined }))}
          error={!!errors.email}
          helperText={errors.email && t(errors.email)}
          required
        />
        <PasswordField
          label={t("Password")}
          autoComplete="new-password"
          value={password}
          inputRef={refs.password}
          onChange={(e) => setPassword(e.target.value)}
          onBlur={() => password && setErrors((x) => ({ ...x, password: passwordError(password) ?? undefined }))}
          error={!!errors.password}
          helperText={t(errors.password ?? "At least 8 characters.")}
          required
        />

        <FormControl error={!!errors.adult}>
          <FormControlLabel
            control={
              <Checkbox
                checked={adult}
                onChange={(e) => {
                  setAdult(e.target.checked);
                  if (e.target.checked) setErrors((x) => ({ ...x, adult: undefined }));
                }}
                slotProps={{ input: { ref: refs.adult, "aria-describedby": errors.adult ? "adult-error" : undefined, "aria-invalid": !!errors.adult } as React.InputHTMLAttributes<HTMLInputElement> & { ref: React.Ref<HTMLInputElement> } }}
              />
            }
            label={t("I'm 18 or over")}
          />
          {errors.adult && <FormHelperText id="adult-error">{t(errors.adult)}</FormHelperText>}
        </FormControl>

        <FormControl error={!!errors.privacy} sx={{ mt: -1.5 }}>
          <FormControlLabel
            control={
              <Checkbox
                checked={privacy}
                onChange={(e) => {
                  setPrivacy(e.target.checked);
                  if (e.target.checked) setErrors((x) => ({ ...x, privacy: undefined }));
                }}
                slotProps={{ input: { ref: refs.privacy, "aria-describedby": errors.privacy ? "privacy-error" : undefined, "aria-invalid": !!errors.privacy } as React.InputHTMLAttributes<HTMLInputElement> & { ref: React.Ref<HTMLInputElement> } }}
              />
            }
            label={
              <span>
                {t("I’ve read the")}{" "}
                <Link href="/privacy" target="_blank" rel="noopener">
                  {t("privacy notice")}<span className="visually-hidden"> {t("(opens in a new tab)")}</span>
                </Link>
              </span>
            }
          />
          {errors.privacy && <FormHelperText id="privacy-error">{t(errors.privacy)}</FormHelperText>}
        </FormControl>

        <Button type="submit" variant="contained" fullWidth disabled={busy} aria-disabled={busy}>
          {busy ? t("Creating account…") : t("Create account")}
        </Button>
      </Box>

      <Typography sx={{ mt: 4 }}>
        {t("Already have an account?")}{" "}
        <Link component={NextLink} href={`/login${query}`}>
          {t("Log in")}
        </Link>
      </Typography>
    </FormPage>
  );
}
