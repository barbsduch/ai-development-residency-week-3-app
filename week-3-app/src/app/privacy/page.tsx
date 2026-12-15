import type { Metadata } from "next";
import { PrivacyView } from "@/views/Privacy";

export const metadata: Metadata = { title: "Privacy notice" };

export default function Page() {
  return <PrivacyView />;
}
