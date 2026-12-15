import type { Metadata } from "next";
import { ResetPasswordView } from "@/views/Passwords";

export const metadata: Metadata = { title: "Set a new password" };

export default function Page() {
  return <ResetPasswordView />;
}
