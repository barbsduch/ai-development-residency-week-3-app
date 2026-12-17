"use client";

import { useLanguage } from "@/components/Language";

import { useEffect, useState } from "react";
import Typography from "@mui/material/Typography";
import { useRouter } from "next/navigation";
import { SignedInOnly } from "@/components/Guards";
import { CheckboxChoices, RadioChoices, StepLayout } from "@/components/Onboarding";
import { useAuth } from "@/lib/auth/AuthContext";
import type { Account, City, DanceLevel, DanceRole, DanceStyle } from "@/lib/auth/types";
import { takeNight, track } from "@/lib/helpers";
import { CITIES, DANCE_LEVELS, DANCE_ROLES, DANCE_STYLES } from "@/lib/options";

const TOTAL = 3;
const QUESTIONS = ["Which dances do you do?", "What's your level?", "Where do you dance?"];

function DancerSteps({ account }: { account: Account }) {
  const { t } = useLanguage();
  const { backend, refresh } = useAuth();
  const router = useRouter();
  const saved = account.dancer!;
  const [step, setStep] = useState(Math.min(account.profile.onboarding_step + 1, TOTAL));
  const [styles, setStyles] = useState<DanceStyle[]>(saved.styles);
  const [level, setLevel] = useState<DanceLevel | null>(saved.level);
  const [city, setCity] = useState<City | null>(saved.city);
  const [role, setRole] = useState<DanceRole | null>(saved.dance_role ?? null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(false);

  async function next() {
    setSaving(true);
    setSaveError(false);
    try {
      // Save this step's answer before showing the next step (FR-8.2).
      if (step === 1) await backend.saveDancerPreferences({ styles });
      if (step === 2) await backend.saveDancerPreferences({ level, dance_role: role });
      if (step === 3) await backend.saveDancerPreferences({ city });
      const done = step === TOTAL;
      await backend.setOnboarding(done ? "done" : "in_progress", Math.max(step, account.profile.onboarding_step));
      track("onboarding_step_completed", { type: "dancer", step });
      if (done) {
        track("onboarding_completed", { type: "dancer" });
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

  async function skip() {
    setSaving(true);
    setSaveError(false);
    try {
      await backend.setOnboarding("skipped", account.profile.onboarding_step);
      track("onboarding_skipped", { type: "dancer", step });
      await refresh();
      router.replace(takeNight(account.profile.id) ?? "/");
    } catch {
      setSaveError(true);
      setSaving(false);
    }
  }

  const qid = `dancer-q${step}`;
  return (
    <StepLayout
      step={step}
      total={TOTAL}
      question={QUESTIONS[step - 1]}
      questionId={qid}
      saveError={saveError}
      saving={saving}
      onBack={step > 1 ? () => setStep(step - 1) : undefined}
      onSkip={skip}
      onNext={next}
    >
      {step === 1 && (
        <CheckboxChoices labelledBy={qid} options={DANCE_STYLES} value={styles} onChange={setStyles} hint={t("Pick any.")} errorId="styles-error" />
      )}
      {step === 2 && (
        <>
          <RadioChoices name="level" labelledBy={qid} options={DANCE_LEVELS} value={level} onChange={setLevel} hint={t("Pick one.")} errorId="level-error" />
          <Typography id="dancer-role-q" variant="h3" sx={{ mt: 3, mb: 1 }}>{t("How do you usually dance?")}</Typography>
          <RadioChoices name="dance_role" labelledBy="dancer-role-q" options={DANCE_ROLES} value={role} onChange={setRole} hint={t("Optional. Others only ever see totals, never your name.")} errorId="role-error" />
        </>
      )}
      {step === 3 && (
        <RadioChoices name="city" labelledBy={qid} options={CITIES} value={city} onChange={setCity} hint={t("Pick one.")} errorId="city-error" />
      )}
    </StepLayout>
  );
}

// FR-8
export function DancerOnboardingView() {
  return (
    <SignedInOnly type="dancer" skeleton="form">
      {(account) => <FinishedGuard account={account}>{<DancerSteps account={account} />}</FinishedGuard>}
    </SignedInOnly>
  );
}

/** Already finished or skipped onboarding → home. */
export function FinishedGuard({ account, children }: { account: Account; children: React.ReactNode }) {
  const router = useRouter();
  const finished = account.profile.onboarding_status === "done" || account.profile.onboarding_status === "skipped";
  const [checked] = useState(finished);
  useEffect(() => {
    if (checked) router.replace("/");
  }, [checked, router]);
  return checked ? null : <>{children}</>;
}
