import type { Metadata } from "next";
import { SignupChooseView } from "@/views/SignupChoose";

export const metadata: Metadata = { title: "Join Dance Tonight" };

export default function Page() {
  return <SignupChooseView />;
}
