import type { Metadata } from "next";
import { SwipeView } from "@/views/Swipe";

export const metadata: Metadata = { title: "Swipe the week" };

export default function Page() {
  return <SwipeView />;
}
