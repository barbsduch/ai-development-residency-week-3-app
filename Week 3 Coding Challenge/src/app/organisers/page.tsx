import type { Metadata } from "next";
import { OrganisersView } from "@/views/Organisers";

export const metadata: Metadata = { title: "For organisers" };

export default function Page() {
  return <OrganisersView />;
}
