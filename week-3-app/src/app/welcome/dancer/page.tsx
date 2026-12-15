import type { Metadata } from "next";
import { DancerOnboardingView } from "@/views/DancerOnboarding";

export const metadata: Metadata = { title: "Welcome" };

export default function Page() {
  return <DancerOnboardingView />;
}
