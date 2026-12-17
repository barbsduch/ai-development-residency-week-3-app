"use client";

import { useLanguage } from "@/components/Language";

import { useEffect, useRef } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Checkbox from "@mui/material/Checkbox";
import FormControl from "@mui/material/FormControl";
import FormControlLabel from "@mui/material/FormControlLabel";
import FormGroup from "@mui/material/FormGroup";
import FormHelperText from "@mui/material/FormHelperText";
import LinearProgress from "@mui/material/LinearProgress";
import Radio from "@mui/material/Radio";
import RadioGroup from "@mui/material/RadioGroup";
import Typography from "@mui/material/Typography";
import { FormAlert, FormPage } from "./ui";
import { layout } from "@/theme/tokens";

/** Layout shared by dancer and organiser onboarding (FR-8, FR-9). */
export function StepLayout({
  step,
  total,
  question,
  questionId,
  saveError,
  children,
  onBack,
  onSkip,
  onNext,
  saving,
}: {
  step: number;
  total: number;
  question: string;
  questionId: string;
  saveError: boolean;
  children: React.ReactNode;
  onBack?: () => void;
  onSkip?: () => void;
  onNext: () => void;
  saving: boolean;
}) {
  const { t } = useLanguage();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const first = useRef(true);

  // Move focus to the new question so screen readers hear "Step 2 of 3" (FR-8.5).
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    headingRef.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  }, [step]);

  return (
    <FormPage width={layout.stepMax}>
      <Typography sx={{ color: "text.secondary", fontWeight: 500, mb: 1 }} aria-hidden="true">
        {t("Step")} {step} {t("of")} {total}
      </Typography>
      <LinearProgress
        variant="determinate"
        value={(step / total) * 100}
        aria-label={`Step ${step} of ${total}`}
        sx={{ mb: 4 }}
      />
      {saveError && <FormAlert>{t("Couldn’t save. Try again.")}</FormAlert>}
      <Typography
        variant="h1"
        id={questionId}
        ref={headingRef}
        tabIndex={-1}
        sx={{ fontSize: "clamp(1.75rem, 3vw, 2.375rem)", mb: 1, outline: "none" }}
      >
        <span className="visually-hidden">
          {t("Step")} {step} {t("of")} {total}:{" "}
        </span>
        {t(question)}
      </Typography>
      <Box
        component="form"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          if (!saving) onNext();
        }}
      >
        {children}
        <Box
          sx={{
            mt: 4,
            display: "flex",
            flexWrap: "wrap",
            gap: 1.5,
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Box sx={{ display: "flex", gap: 1.5 }}>
            {onBack && (
              <Button variant="outlined" onClick={onBack} disabled={saving}>
                {t("Back")}
              </Button>
            )}
          </Box>
          <Box sx={{ display: "flex", gap: 1.5, flexWrap: "wrap", justifyContent: "flex-end", ml: "auto" }}>
            {onSkip && (
              <Button variant="text" onClick={onSkip} disabled={saving}>
                {t("Skip for now")}
              </Button>
            )}
            <Button type="submit" variant="contained" disabled={saving} sx={{ minWidth: 120 }}>
              {saving ? t("Saving…") : step === total ? t("Finish") : t("Next")}
            </Button>
          </Box>
        </Box>
      </Box>
    </FormPage>
  );
}

export function CheckboxChoices<T extends string>({
  labelledBy,
  options,
  value,
  onChange,
  hint,
  error,
  errorId,
  firstRef,
}: {
  labelledBy: string;
  options: { value: T; label: string }[];
  value: T[];
  onChange: (v: T[]) => void;
  hint: string;
  error?: string;
  errorId: string;
  firstRef?: React.Ref<HTMLInputElement>;
}) {
  const { t } = useLanguage();
  const hintId = `${labelledBy}-hint`;
  return (
    <FormControl error={!!error} sx={{ width: "100%" }}>
      <Typography id={hintId} sx={{ color: "text.secondary", mb: 2 }}>
        {hint}
      </Typography>
      {error && (
        <FormHelperText id={errorId} sx={{ mt: -1, mb: 1 }}>
          {error}
        </FormHelperText>
      )}
      <FormGroup
        role="group"
        aria-labelledby={labelledBy}
        aria-describedby={[hintId, error ? errorId : null].filter(Boolean).join(" ")}
        sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 1.25,
          "& .MuiFormControlLabel-root": {
            m: 0, pr: 1, minHeight: 54, border: "1px solid", borderColor: "divider", borderRadius: "14px",
            transition: "border-color 150ms, background-color 150ms",
            "&:hover, &:focus-within": { borderColor: "primary.main" },
            "&:has(input:checked)": {
              borderColor: "primary.main",
              backgroundColor: "color-mix(in srgb, var(--mui-palette-primary-main) 10%, transparent)",
              "& .MuiTypography-root": { fontWeight: 700 },
            },
          } }}
      >
        {options.map((o, i) => (
          <FormControlLabel
            key={o.value}
            label={t(o.label)}
            control={
              <Checkbox
                checked={value.includes(o.value)}
                slotProps={{ input: { ref: i === 0 ? firstRef : undefined } }}
                onChange={(e) =>
                  onChange(e.target.checked ? [...value, o.value] : value.filter((v) => v !== o.value))
                }
              />
            }
          />
        ))}
      </FormGroup>
    </FormControl>
  );
}

export function RadioChoices<T extends string>({
  name,
  labelledBy,
  options,
  value,
  onChange,
  hint,
  error,
  errorId,
  firstRef,
}: {
  name: string;
  labelledBy: string;
  options: { value: T; label: string }[];
  value: T | null;
  onChange: (v: T) => void;
  hint: string;
  error?: string;
  errorId: string;
  firstRef?: React.Ref<HTMLInputElement>;
}) {
  const { t } = useLanguage();
  const hintId = `${labelledBy}-hint`;
  return (
    <FormControl error={!!error} sx={{ width: "100%" }}>
      <Typography id={hintId} sx={{ color: "text.secondary", mb: 2 }}>
        {hint}
      </Typography>
      {error && (
        <FormHelperText id={errorId} sx={{ mt: -1, mb: 1 }}>
          {error}
        </FormHelperText>
      )}
      <RadioGroup
        name={name}
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value as T)}
        aria-labelledby={labelledBy}
        aria-describedby={[hintId, error ? errorId : null].filter(Boolean).join(" ")}
        sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 1.25,
          "& .MuiFormControlLabel-root": {
            m: 0, pr: 1, minHeight: 54, border: "1px solid", borderColor: "divider", borderRadius: "14px",
            transition: "border-color 150ms, background-color 150ms",
            "&:hover, &:focus-within": { borderColor: "primary.main" },
            "&:has(input:checked)": {
              borderColor: "primary.main",
              backgroundColor: "color-mix(in srgb, var(--mui-palette-primary-main) 10%, transparent)",
              "& .MuiTypography-root": { fontWeight: 700 },
            },
          } }}
      >
        {options.map((o, i) => (
          <FormControlLabel
            key={o.value}
            value={o.value}
            label={t(o.label)}
            control={<Radio slotProps={{ input: { ref: i === 0 ? firstRef : undefined } }} />}
          />
        ))}
      </RadioGroup>
    </FormControl>
  );
}
