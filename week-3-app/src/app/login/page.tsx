import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginView } from "@/views/Login";

export const metadata: Metadata = { title: "Log in" };

export default function Page() {
  return (
    <Suspense>
      <LoginView />
    </Suspense>
  );
}
