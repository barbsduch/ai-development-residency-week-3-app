import type { Metadata } from "next";
import { NightFormView } from "@/views/NightForm";

export const metadata: Metadata = { title: "Edit night" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <NightFormView id={id} />;
}
