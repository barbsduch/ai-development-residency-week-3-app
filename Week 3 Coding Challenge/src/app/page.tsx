import type { Metadata } from "next";
import { FeedView } from "@/views/Feed";

export const metadata: Metadata = { title: { absolute: "Dance Tonight · Find dance nights near you" } };

export default function Page() {
  return <FeedView />;
}
