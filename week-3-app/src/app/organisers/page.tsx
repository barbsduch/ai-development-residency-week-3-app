import type { Metadata } from "next";
import { OrganisersView } from "@/views/Organisers";

export const metadata: Metadata = {
  title: "For organisers",
  description: "List your Afro-Latin dance classes and socials on Dance Tonight for free. Build your listing, get on the map and confirm on the day that your night is on.",
  alternates: { canonical: "/organisers" },
};

export default function Page() {
  return <OrganisersView />;
}
