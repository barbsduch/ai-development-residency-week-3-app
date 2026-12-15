"use client";

import dynamic from "next/dynamic";
import Skeleton from "@mui/material/Skeleton";

/** The map, loaded in the browser only. Shows a grey box while it loads. */
export const NightsMapLazy = dynamic(() => import("./NightsMap"), {
  ssr: false,
  loading: () => <Skeleton variant="rectangular" sx={{ width: "100%", height: "100%" }} />,
});
