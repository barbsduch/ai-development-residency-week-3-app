"use client";

import { useEffect, useState } from "react";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import Select from "@mui/material/Select";
import Typography from "@mui/material/Typography";
import Language from "@mui/icons-material/Language";
import { useLanguage } from "./Language";

// Machine translation for languages we haven't checked by hand.
// Names are written in their own language so people can find theirs.
const LANGUAGES = [
  ["fr", "Français"], ["de", "Deutsch"], ["it", "Italiano"], ["pt", "Português"], ["pl", "Polski"],
  ["ro", "Română"], ["uk", "Українська"], ["ar", "العربية"], ["zh-CN", "中文"], ["hi", "हिन्दी"],
] as const;

/**
 * Google Translate rewrites text nodes behind React's back, which can crash
 * React when it later moves or removes them (facebook/react#11538).
 * This well-known guard skips those moves instead of throwing.
 */
function guardDom() {
  const w = window as unknown as { __dtDomGuard?: boolean };
  if (w.__dtDomGuard) return;
  w.__dtDomGuard = true;
  const remove = Node.prototype.removeChild;
  Node.prototype.removeChild = function <T extends Node>(this: Node, child: T): T {
    if (child.parentNode !== this) return child;
    return remove.call(this, child) as T;
  };
  const insert = Node.prototype.insertBefore;
  Node.prototype.insertBefore = function <T extends Node>(this: Node, node: T, ref: Node | null): T {
    if (ref && ref.parentNode !== this) return node;
    return insert.call(this, node, ref) as T;
  };
}

/** Loads GTranslate only after the visitor confirms (privacy: no outside code by default). */
function loadWidget(): Promise<void> {
  return new Promise((resolve, reject) => {
    const w = window as unknown as { doGTranslate?: (pair: string) => void; gtranslateSettings?: object };
    if (w.doGTranslate) return resolve();
    if (!document.querySelector(".gtranslate_wrapper")) {
      const wrap = document.createElement("div");
      wrap.className = "gtranslate_wrapper";
      wrap.hidden = true;
      document.body.appendChild(wrap);
    }
    w.gtranslateSettings = { default_language: "en", languages: ["en", ...LANGUAGES.map(([c]) => c)], wrapper_selector: ".gtranslate_wrapper" };
    const s = document.createElement("script");
    s.src = "https://cdn.gtranslate.net/widgets/latest/dropdown.js";
    s.async = true;
    // The widget sets doGTranslate up a moment after its file loads: wait up to 8 seconds.
    s.onload = () => {
      const started = Date.now();
      const check = () => w.doGTranslate ? resolve() : Date.now() - started > 8000 ? reject(new Error("GTranslate did not start")) : setTimeout(check, 100);
      check();
    };
    s.onerror = () => reject(new Error("GTranslate could not load"));
    document.body.appendChild(s);
  });
}

const GT_STORE = "__GT_TRANSLATE_LANGS"; // GTranslate remembers the language here
let resumed = false;

/** The machine language picked earlier in this browser, if any. */
function chosen(): string | null {
  try {
    const lang = JSON.parse(localStorage.getItem(GT_STORE) ?? "null")?.tgtLang;
    return typeof lang === "string" && lang !== "en" ? lang : null;
  } catch { return null; }
}

type GT = { doGTranslate: (pair: string) => void; __GT?: { translator?: { translate: (from: string, to: string) => void } } };

async function apply(lang: string) {
  guardDom();
  await loadWidget();
  const w = window as unknown as GT;
  // doGTranslate loads the translation library first. If the widget already
  // started loading it, it can throw until the library is ready: then wait.
  try { w.doGTranslate(`en|${lang}`); return; } catch { /* library still loading */ }
  const started = Date.now();
  while (!w.__GT?.translator) {
    if (Date.now() - started > 8000) throw new Error("Translation library did not load");
    await new Promise((r) => setTimeout(r, 100));
  }
  w.__GT.translator.translate("en", lang);
}

/** "More languages": a menu row or button that opens a short, honest dialog. */
export function MoreLanguages({ onOpen }: { onOpen?: () => void }) {
  const { t, change, locale } = useLanguage();
  const [open, setOpen] = useState(false);
  const [lang, setLang] = useState<string>("fr");
  const [state, setState] = useState<"idle" | "loading" | "failed">("idle");
  const [active, setActive] = useState(false);
  useEffect(() => {
    const lang = chosen();
    setActive(!!lang);
    // After a reload, translate again once (two copies of this button exist: header and menu).
    if (lang && !resumed) { resumed = true; apply(lang).catch(() => {}); }
  }, []);

  async function translate() {
    setState("loading");
    try {
      if (locale !== "en") change("en"); // translate from the checked English text
      await apply(lang);
      setActive(true);
      setOpen(false);
      setState("idle");
    } catch (e) {
      console.error("More languages:", e);
      setState("failed");
    }
  }

  function original() {
    const w = window as unknown as { __GT?: { translator?: { revert?: () => void } } };
    try { Object.keys(localStorage).filter((k) => k.startsWith("__GT")).forEach((k) => localStorage.removeItem(k)); } catch { /* reload below still resets */ }
    if (w.__GT?.translator?.revert) { w.__GT.translator.revert(); setActive(false); }
    else location.reload();
  }

  return (
    <>
      <Button startIcon={<Language />} onClick={() => { onOpen?.(); if (active) original(); else setOpen(true); }}
        sx={{ minWidth: 0, fontSize: ".875rem", px: 1.5 }} translate="no">
        {active ? "Original language" : t("More languages")}
      </Button>
      <Dialog open={open} onClose={() => setOpen(false)} aria-labelledby="more-lang-title" maxWidth="xs" fullWidth>
        <DialogTitle id="more-lang-title">{t("More languages")}</DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ mb: 2, color: "text.secondary" }}>
            {t("Automatic translation by Google, through GTranslate. It may have mistakes. The page text is sent to them to translate it. English and Spanish are checked by us.")}
          </Typography>
          <FormControl fullWidth>
            <InputLabel id="more-lang-label">{t("Language")}</InputLabel>
            <Select labelId="more-lang-label" label={t("Language")} value={lang} onChange={(e) => setLang(e.target.value)} translate="no">
              {LANGUAGES.map(([code, name]) => <MenuItem key={code} value={code} lang={code}>{name}</MenuItem>)}
            </Select>
          </FormControl>
          {state === "failed" ? <Typography role="alert" variant="body2" sx={{ mt: 2, color: "error.main" }}>{t("Translation couldn’t load. Check your connection and try again.")}</Typography> : null}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>{t("Cancel")}</Button>
          <Button variant="contained" onClick={translate} disabled={state === "loading"}>{state === "loading" ? t("Loading…") : t("Translate")}</Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
