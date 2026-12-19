import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginView } from "@/views/Login";

export const metadata: Metadata = {
  title: "Log in",
  description: "Log in to Dance Tonight to see your saved nights and plans.",
  alternates: { canonical: "/login" },
};

export default function Page() {
  return (
    <Suspense>
      <LoginView />
    </Suspense>
  );
}
