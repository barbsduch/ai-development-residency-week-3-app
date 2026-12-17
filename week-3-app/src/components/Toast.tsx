"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import NextLink from "next/link";
import Snackbar from "@mui/material/Snackbar";
import { useLanguage } from "./Language";
import { takeFlash } from "@/lib/helpers";

type Tone = "success" | "warning" | "error";
type ToastLink = { label: string; href: string };
const ToastContext = createContext<(message: string, tone?: Tone, link?: ToastLink) => void>(() => {});

/** Toasts: bottom centre, announced politely to screen readers. */
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [message, setMessage] = useState<string | null>(null);
  const [tone, setTone] = useState<Tone>("success");
  const [open, setOpen] = useState(false);
  const [link, setLink] = useState<ToastLink | null>(null);
  const { t } = useLanguage();
  const pathname = usePathname();

  const show = useCallback((m: string, severity: Tone = "success", action?: ToastLink) => {
    setTone(severity);
    setLink(action ?? null);
    setMessage(m);
    setOpen(true);
  }, []);

  // Messages set before a page change ("You're logged out.") show on the next page.
  useEffect(() => {
    const flash = takeFlash();
    if (flash) show(flash);
  }, [pathname, show]);

  return (
    <ToastContext.Provider value={show}>
      {children}
      <Snackbar
        open={open}
        autoHideDuration={6000}
        onClose={(_, reason) => reason !== "clickaway" && setOpen(false)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          role="status"
          aria-live="polite"
          severity={tone}
          variant="filled"
          onClose={() => setOpen(false)}
          action={link ? (
            <Button component={NextLink} href={link.href} onClick={() => setOpen(false)} size="small" sx={{ color: "inherit", fontWeight: 700, textDecoration: "underline", minHeight: 36 }}>
              {t(link.label)}
            </Button>
          ) : undefined}
          sx={tone === "success" ? { bgcolor: "text.primary", color: "background.paper", "& .MuiAlert-icon": { color: "inherit" } } : undefined}
        >
          {message && t(message)}
        </Alert>
      </Snackbar>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
