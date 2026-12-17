import type { Metadata } from "next";
import { QuizView } from "@/views/Quiz";

export const metadata: Metadata = { title: "Which dance suits you?" };

export default function Page() {
  return <QuizView />;
}
