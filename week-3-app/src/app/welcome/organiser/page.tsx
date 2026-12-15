import type { Metadata } from "next";
import { OrganiserOnboardingView } from "@/views/OrganiserOnboarding";

export const metadata: Metadata = { title: "Welcome" };

export default function Page() {
  return <OrganiserOnboardingView />;
}
