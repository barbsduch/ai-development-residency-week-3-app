import { redirect } from "next/navigation";

// Old address from slice 1. The signed-in home is now "My nights".
export default function Page() {
  redirect("/my-nights");
}
