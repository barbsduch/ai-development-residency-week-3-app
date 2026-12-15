import type { Metadata } from "next";
import { NightFormView } from "@/views/NightForm";

export const metadata: Metadata = { title: "Post a night" };

export default function Page() {
  return <NightFormView />;
}
