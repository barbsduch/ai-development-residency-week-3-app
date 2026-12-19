// Render the actual flyer component with a fixed locale. No browser or network.
import assert from "node:assert/strict";
import test from "node:test";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const file = new URL("../week-3-app/src/components/feed/DemoFlyer.tsx", import.meta.url);
const app = createRequire(file);
const ts = app("typescript");
const React = app("react");
const { renderToStaticMarkup } = app("react-dom/server");
const { outputText } = ts.transpileModule(readFileSync(file, "utf8"), {
  fileName: "DemoFlyer.tsx",
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX },
});

for (const locale of ["en", "es"]) {
  test("Flyer displays punctuation literally in event and organiser names (" + locale + ")", () => {
    const exports = {};
    runInNewContext(outputText, { exports, require(name) {
      if (name === "@/components/Language") return { useLanguage: () => ({locale}) };
      if (name === "./demoFlyer.css") return {};
      if (name === "react/jsx-runtime") return app(name);
      throw new Error("Unexpected flyer dependency " + name);
    }});
    const night = {
      id: "fixture", city: "Edinburgh", starts_at: "2026-12-18T20:00:00Z", styles: ["salsa"],
      name: 'Swing <3 & "Salsa"', organiser_name: "Ana & Sam <Duo>",
    };
    const html = renderToStaticMarkup(React.createElement(exports.DemoFlyer, {night}));
    assert.ok(html.includes("<strong>Swing &lt;3 &amp; &quot;Salsa&quot;</strong>"));
    assert.ok(html.includes("<small>Ana &amp; Sam &lt;Duo&gt;</small>"));
    assert.match(html, /src="\/flyers\/[a-z0-9-]+\.webp"/);
  });
}
