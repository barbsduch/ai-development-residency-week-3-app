"use client";

import { createContext, useContext, useEffect, useState } from "react";
import Button from "@mui/material/Button";
import Translate from "@mui/icons-material/Translate";
import { spanish } from "@/lib/spanish";

type Locale = "en" | "es";
const Context = createContext<{ locale: Locale; change: (next: Locale) => void }>({ locale: "en", change: () => {} });

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocale] = useState<Locale>("en");
  useEffect(() => {
    try {
      if (localStorage.getItem("dt-language") === "es") setLocale("es");
    } catch { /* Storage is optional. */ }
  }, []);
  useEffect(() => {
    document.documentElement.lang = locale === "es" ? "es" : "en-GB";
  }, [locale]);
  function change(next: Locale) {
    setLocale(next);
    try { localStorage.setItem("dt-language", next); } catch { /* Keep the in-memory choice. */ }
  }
  return <Context.Provider value={{ locale, change }}>{children}</Context.Provider>;
}

export function useLanguage() {
  const { locale, change } = useContext(Context);
  function t(text: string) {
    return locale === "es" && Object.hasOwn(spanish, text) ? spanish[text] : text;
  }
  return { locale, change, t };
}

export function LanguageSwitch() {
  const { locale, change } = useLanguage();
  const es = locale === "es";
  return <Button startIcon={<Translate />} onClick={() => change(es ? "en" : "es")}
    aria-label={es ? "Switch to English" : "Cambiar a español"} lang={es ? "en" : "es"}
    sx={{ minWidth: 0, fontSize: ".875rem", px: 1.5 }}>{es ? "English" : "Español"}</Button>;
}
