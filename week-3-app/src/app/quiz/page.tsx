import type { Metadata } from "next";
import { QuizView } from "@/views/Quiz";

export const metadata: Metadata = {
  title: "Which dance suits you?",
  description: "A short quiz that suggests an Afro-Latin dance style for you, such as salsa, bachata or kizomba, then shows nights for it.",
  alternates: { canonical: "/quiz" },
};

export default function Page() {
  return <QuizView />;
}
