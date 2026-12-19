import type { Metadata } from "next";
import { PrivacyView } from "@/views/Privacy";

export const metadata: Metadata = {
  title: "Privacy notice",
  description: "What Dance Tonight stores about you, which other services receive data, and how to change or delete your account.",
  alternates: { canonical: "/privacy" },
};

export default function Page() {
  return <PrivacyView />;
}
