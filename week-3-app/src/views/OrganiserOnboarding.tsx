"use client";

import { useLanguage } from "@/components/Language";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { SignedInOnly } from "@/components/Guards";
import { CheckboxChoices, RadioChoices, StepLayout } from "@/components/Onboarding";
import { useAuth } from "@/lib/auth/AuthContext";
import type { Account, City, OrganiserRole } from "@/lib/auth/types";
import { linkError, takeNight, track } from "@/lib/helpers";
import { CITIES, ORGANISER_ROLES } from "@/lib/options";
import { FinishedGuard } from "./DancerOnboarding";

const TOTAL = 4;
const QUESTIONS = [
  "What name do dancers know you by?",
  "What do you do?",
  "Which city are your nights in?",
  "Where do you post now?",
];

function OrganiserSteps({ account }: { account: Account }) {
  const { t } = useLanguage();
  const { backend, refresh } = useAuth();
  const router = useRouter();
  const saved = account.organiser!;
  // Returns to the first unfinished step (FR-9.4).
  const [step, setStep] = useState(Math.min(account.profile.onboarding_step + 1, TOTAL));
  const [name, setName] = useState(saved.public_name ?? "");
  const [roles, setRoles] = useState<OrganiserRole[]>(saved.roles);
  const [city, setCity] = useState<City | null>(saved.city);
  const [link, setLink] = useState(saved.public_link ?? "");
  const [error, setError] = useState<string | undefined>();
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const fieldRef = useRef<HTMLInputElement>(null);

  function validate(): string | undefined {
    if (step === 1 && !name.trim()) return "Add the name dancers know you by.";
    if (step === 2 && roles.length === 0) return "Pick at least one.";
    if (step === 3 && !city) return "Pick a city.";
    if (step === 4) return linkError(link) ?? undefined;
    return undefined;
  }

  async function next() {
    const err = validate();
    setError(err);
    if (err) {
      fieldRef.current?.focus();
      return;
    }
    setSaving(true);
    setSaveError(false);
    try {
      // Fields first: the database refuses "done" until name, roles and city are saved (S2).
      if (step === 1) await backend.saveOrganiserProfile({ public_name: name.trim() });
      if (step === 2) await backend.saveOrganiserProfile({ roles });
      if (step === 3) await backend.saveOrganiserProfile({ city });
      if (step === 4) await backend.saveOrganiserProfile({ public_link: link.trim() || null });
      const done = step === TOTAL;
      await backend.setOnboarding(done ? "done" : "in_progress", Math.max(step, account.profile.onboarding_step));
      track("onboarding_step_completed", { type: "organiser", step });
      if (done) {
        track("onboarding_completed", { type: "organiser" });
        await refresh();
        router.replace(takeNight(account.profile.id) ?? "/");
        return;
      }
      setStep(step + 1);
    } catch {
      setSaveError(true);
    }
    setSaving(false);
  }

  function back() {
    setError(undefined);
    setStep(step - 1);
  }

  const qid = `organiser-q${step}`;
  return (
    <StepLayout
      step={step}
      total={TOTAL}
      question={QUESTIONS[step - 1]}
      questionId={qid}
      saveError={saveError}
      saving={saving}
      onBack={step > 1 ? back : undefined}
      onNext={next}
    >
      {step === 1 && (
        <>
          <Typography id="name-hint" sx={{ color: "text.secondary", mb: 2 }}>
            {t("Your name, your school or your night. Dancers will see this.")}
          </Typography>
          <TextField
            value={name}
            onChange={(e) => setName(e.target.value)}
            inputRef={fieldRef}
            autoComplete="organization"
            error={!!error}
            helperText={error}
            slotProps={{
              htmlInput: { "aria-labelledby": qid, "aria-describedby": error ? "name-hint name-error" : "name-hint", maxLength: 80 },
              formHelperText: { id: "name-error" },
            }}
          />
        </>
      )}
      {step === 2 && (
        <CheckboxChoices
          labelledBy={qid}
          options={ORGANISER_ROLES}
          value={roles}
          onChange={(v) => {
            setRoles(v);
            if (v.length) setError(undefined);
          }}
          hint={t("Pick any.")}
          error={error}
          errorId="roles-error"
          firstRef={fieldRef}
        />
      )}
      {step === 3 && (
        <RadioChoices
          name="city"
          labelledBy={qid}
          options={CITIES}
          value={city}
          onChange={(v) => {
            setCity(v);
            setError(undefined);
          }}
          hint={t("Pick one.")}
          error={error}
          errorId="city-error"
          firstRef={fieldRef}
        />
      )}
      {step === 4 && (
        <>
          <Typography id="link-hint" sx={{ color: "text.secondary", mb: 2 }}>
            {t("Optional. Your Instagram, Facebook or website link.")}
          </Typography>
          <TextField
            value={link}
            onChange={(e) => setLink(e.target.value)}
            onBlur={() => setError(linkError(link) ?? undefined)}
            inputRef={fieldRef}
            type="url"
            autoComplete="url"
            placeholder="instagram.com/yourname"
            error={!!error}
            helperText={error}
            slotProps={{
              htmlInput: { "aria-labelledby": qid, "aria-describedby": error ? "link-hint link-error" : "link-hint" },
              formHelperText: { id: "link-error" },
            }}
          />
        </>
      )}
    </StepLayout>
  );
}

// FR-9
export function OrganiserOnboardingView() {
  return (
    <SignedInOnly type="organiser" skeleton="form">
      {(account) => (
        <FinishedGuard account={account}>
          <OrganiserSteps account={account} />
        </FinishedGuard>
      )}
    </SignedInOnly>
  );
}
