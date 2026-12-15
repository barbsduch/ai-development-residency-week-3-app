import type { MetadataRoute } from "next";

// Lets phones "Add to home screen" with the Dance Tonight name, icon and colours.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Dance Tonight",
    short_name: "Dance Tonight",
    description: "Find Afro-Latin dance nights that are really happening, and that suit your style, level and city.",
    start_url: "/",
    display: "standalone",
    background_color: "#FFFFFF",
    theme_color: "#F76707",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/apple-icon", sizes: "180x180", type: "image/png" },
    ],
  };
}
