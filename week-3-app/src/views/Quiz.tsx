"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import LinearProgress from "@mui/material/LinearProgress";
import Typography from "@mui/material/Typography";
import ArrowBack from "@mui/icons-material/ArrowBack";
import { useLanguage } from "@/components/Language";
import { ContentPage, PageTitle } from "@/components/ui";
import { labelFor, DANCE_STYLES } from "@/lib/options";
import { QUIZ, STYLE_BLURB, quizResult } from "@/lib/quiz";
import { useSearch } from "@/lib/nights/SearchContext";
import { EMPTY_FILTERS } from "@/lib/nights/types";
import { color } from "@/theme/tokens";

/** "Which dance suits you?" One question at a time, big tap targets. */
export function QuizView() {
  const { t } = useLanguage();
  const router = useRouter();
  const { setFilters } = useSearch();
  const [picks, setPicks] = useState<number[]>([]);
  const step = picks.length;
  const done = step >= QUIZ.length;
  const style = done ? quizResult(picks) : null;

  return (
    <ContentPage width={560}>
      <PageTitle>{t("Which dance suits you?")}</PageTitle>
      <LinearProgress variant="determinate" value={(step / QUIZ.length) * 100} aria-label={t("Quiz progress")} sx={{ mb: 3, height: 8, borderRadius: 4 }} />
      {!done ? (
        <Box component="fieldset" sx={{ border: 0, p: 0, m: 0 }}>
          <Typography component="legend" variant="h2" sx={{ mb: 0.5 }}>{t(QUIZ[step].q)}</Typography>
          <Typography variant="body2" sx={{ color: color.text.secondary, mb: 2 }}>{t("Question")} {step + 1} / {QUIZ.length}</Typography>
          <Box sx={{ display: "grid", gap: 1.5 }}>
            {QUIZ[step].answers.map((a, i) => (
              <Button key={a.label} variant="outlined" onClick={() => setPicks([...picks, i])}
                sx={{ justifyContent: "flex-start", minHeight: 56, px: 2.5, fontSize: "1rem", textAlign: "left" }}>
                {t(a.label)}
              </Button>
            ))}
          </Box>
          {step > 0 ? <Button startIcon={<ArrowBack />} onClick={() => setPicks(picks.slice(0, -1))} sx={{ mt: 2 }}>{t("Back")}</Button> : null}
        </Box>
      ) : (
        <Box role="status" sx={{ p: 3, borderRadius: "24px", bgcolor: "var(--dt-tonal-bg)", color: "var(--dt-tonal-fg)" }}>
          <Typography sx={{ fontWeight: 700, textTransform: "uppercase", letterSpacing: ".12em", fontSize: ".75rem" }}>{t("Your dance")}</Typography>
          <Typography variant="h2" sx={{ fontSize: "2.25rem", my: 1, color: "inherit" }}>{t(labelFor(DANCE_STYLES, style) ?? "")}</Typography>
          <Typography sx={{ mb: 3 }}>{t(STYLE_BLURB[style!] ?? "")}</Typography>
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1.5 }}>
            <Button variant="contained" onClick={() => { setFilters({ ...EMPTY_FILTERS, styles: [style!] }); router.push("/"); }}>
              {t("Show me these nights")}
            </Button>
            <Button variant="outlined" onClick={() => setPicks([])}>{t("Start again")}</Button>
          </Box>
        </Box>
      )}
    </ContentPage>
  );
}
