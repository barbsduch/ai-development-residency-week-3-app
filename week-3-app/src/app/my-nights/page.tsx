import type { Metadata } from "next";
import { HomeView } from "@/views/Home";

export const metadata: Metadata = { title: "My nights" };

export default function Page() {
  return <HomeView />;
}
