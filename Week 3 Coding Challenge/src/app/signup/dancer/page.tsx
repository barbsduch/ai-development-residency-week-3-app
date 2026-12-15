import type { Metadata } from "next";
import { SignupFormView } from "@/views/SignupForm";

export const metadata: Metadata = { title: "Join as a dancer" };

export default function Page() {
  return <SignupFormView type="dancer" />;
}
