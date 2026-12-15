import type { Metadata } from "next";
import { Suspense } from "react";
import { ConfirmLinkView } from "@/views/EmailLinks";

export const metadata: Metadata = { title: "Opening your link" };

export default function Page() {
  return (
    <Suspense>
      <ConfirmLinkView />
    </Suspense>
  );
}
