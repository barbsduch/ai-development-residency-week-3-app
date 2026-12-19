import type { Metadata } from "next";
import { SITE_DESCRIPTION } from "@/lib/site";
import { FeedView } from "@/views/Feed";

export const metadata: Metadata = {
  title: { absolute: "Dance Tonight · Find dance nights near you" },
  description: SITE_DESCRIPTION,
  alternates: { canonical: "/" },
};

export default function Page() {
  return <FeedView />;
}
