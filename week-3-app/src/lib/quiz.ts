// "Which dance suits you?" Five taps, each answer nudges some styles. Pure (tested).
import type { DanceStyle } from "@/lib/auth/types";

type Score = Partial<Record<DanceStyle, number>>;
export interface Question { q: string; answers: { label: string; score: Score }[] }

export const QUIZ: Question[] = [
  { q: "What music makes you move?", answers: [
    { label: "Brass, piano and fast drums", score: { salsa: 3, cha_cha: 1 } },
    { label: "Romantic guitar", score: { bachata: 3 } },
    { label: "Slow, deep bass", score: { kizomba: 3 } },
    { label: "Party beats", score: { reggaeton: 3, merengue: 1 } },
  ] },
  { q: "How fast do you like it?", answers: [
    { label: "Fast and full of energy", score: { salsa: 2, merengue: 1, reggaeton: 1 } },
    { label: "Medium, easy to follow", score: { bachata: 2, cha_cha: 2 } },
    { label: "Slow and smooth", score: { kizomba: 3 } },
  ] },
  { q: "How close do you like to dance?", answers: [
    { label: "Close, like a hug", score: { kizomba: 2, bachata: 2 } },
    { label: "Some space for spins", score: { salsa: 2, cha_cha: 1 } },
    { label: "On my own is fine", score: { reggaeton: 2, afro_cuban_rumba: 2 } },
  ] },
  { q: "What sounds most fun?", answers: [
    { label: "Spins and turns", score: { salsa: 2 } },
    { label: "A dance circle with calls", score: { salsa: 2, afro_cuban_rumba: 1 } },
    { label: "Connection and feeling the music", score: { kizomba: 2, bachata: 1 } },
    { label: "Hips and rhythm", score: { cha_cha: 2, merengue: 2, afro_cuban_rumba: 1 } },
  ] },
  { q: "How much dancing have you done?", answers: [
    { label: "None yet", score: { merengue: 2, bachata: 1 } },
    { label: "A few classes", score: { bachata: 1, salsa: 1 } },
    { label: "Quite a lot", score: { salsa: 1, kizomba: 1, afro_cuban_rumba: 1 } },
  ] },
];

export const STYLE_BLURB: Partial<Record<DanceStyle, string>> = {
  salsa: "Fast, joyful and full of turns. The biggest social scene, so there's a night almost every day.",
  bachata: "Romantic and easy to start. A simple 8-count step gets you dancing on your first night.",
  kizomba: "Slow, close and smooth. All about connection and walking to the music.",
  merengue: "The easiest first dance: march to the beat and you're dancing.",
  cha_cha: "Playful and precise, with a quick \"cha-cha-cha\" step.",
  reggaeton: "Party energy, mostly danced on your own. No partner needed.",
  afro_cuban_rumba: "Earthy and expressive, danced to live drums. The roots of salsa.",
};

/** The style with the most points. Ties go to the earlier style in the list. */
export function quizResult(picks: number[]): DanceStyle {
  const total: Score = {};
  picks.forEach((a, i) => {
    for (const [s, n] of Object.entries(QUIZ[i]?.answers[a]?.score ?? {})) total[s as DanceStyle] = (total[s as DanceStyle] ?? 0) + n;
  });
  const order: DanceStyle[] = ["salsa", "bachata", "kizomba", "merengue", "cha_cha", "reggaeton", "afro_cuban_rumba"];
  return order.reduce((best, s) => ((total[s] ?? 0) > (total[best] ?? 0) ? s : best), order[0]);
}
