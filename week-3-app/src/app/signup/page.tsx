import type { Metadata } from "next";
import { SignupChooseView } from "@/views/SignupChoose";

export const metadata: Metadata = {
  title: "Join Dance Tonight",
  description: "Join Dance Tonight as a dancer to save nights, or as an organiser to list your own.",
  alternates: { canonical: "/signup" },
};

export default function Page() {
  return <SignupChooseView />;
}
