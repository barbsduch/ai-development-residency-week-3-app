import type { Metadata } from "next";
import { CheckEmailView } from "@/views/EmailLinks";

export const metadata: Metadata = { title: "Check your email" };

export default function Page() {
  return <CheckEmailView />;
}
