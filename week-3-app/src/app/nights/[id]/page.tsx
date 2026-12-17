import type { Metadata } from "next";
import { NightDetailsView } from "@/views/NightDetails";

export const metadata: Metadata = { title: "Night" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <NightDetailsView key={id} id={id} />;
}
