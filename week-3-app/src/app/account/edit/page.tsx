import type { Metadata } from "next";
import { EditProfileView } from "@/views/EditProfile";

export const metadata: Metadata = { title: "Edit your details" };

export default function Page() {
  return <EditProfileView />;
}
