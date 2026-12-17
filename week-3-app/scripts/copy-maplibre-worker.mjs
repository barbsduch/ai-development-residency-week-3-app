// MapLibre draws the map in a background worker. Serve its file from /public
// so the browser can load it directly (bundlers can't rewrite its path).
import { copyFileSync, mkdirSync } from "node:fs";
mkdirSync("public/maplibre", { recursive: true });
copyFileSync("node_modules/maplibre-gl/dist/maplibre-gl-worker.mjs", "public/maplibre/maplibre-gl-worker.mjs");
