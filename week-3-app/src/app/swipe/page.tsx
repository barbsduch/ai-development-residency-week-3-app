import type { Metadata } from "next";
import { SwipeView } from "@/views/Swipe";

export const metadata: Metadata = {
  title: "Swipe the week",
  description: "See the next 7 days of Afro-Latin dance nights one at a time. Swipe right to save a night, left to skip it.",
  alternates: { canonical: "/swipe" },
};

export default function Page() {
  return <SwipeView />;
}
