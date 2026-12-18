// Lets the Week 5 scenario checks import app code the same way the app does ("@/lib/...").
import { registerHooks } from "node:module";

registerHooks({
  resolve(name, context, next) {
    if (name.startsWith("@/")) return { shortCircuit: true, url: new URL("../../src/" + name.slice(2) + ".ts", import.meta.url).href };
    return next(name, context);
  },
});

export const load = (path) => import(path);
