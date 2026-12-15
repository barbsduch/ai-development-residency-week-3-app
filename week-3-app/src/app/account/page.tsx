import type { Metadata } from "next";
import { AccountView } from "@/views/Account";

export const metadata: Metadata = { title: "Profile" };

export default function Page() {
  return <AccountView />;
}
