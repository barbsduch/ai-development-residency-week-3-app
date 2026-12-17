import type { Metadata } from "next";
import { HomeView } from "@/views/Home";

export const metadata: Metadata = { title: "My plans" };

export default function Page() {
  return <HomeView personal />;
}
