"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Alert from "@mui/material/Alert";
import Snackbar from "@mui/material/Snackbar";
import { useLanguage } from "./Language";
import { takeFlash } from "@/lib/helpers";

type Tone = "success" | "warning" | "error";
const ToastContext = createContext<(message: string, tone?: Tone) => void>(() => {});

/** Toasts: bottom centre, announced politely to screen readers. */
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [message, setMessage] = useState<string | null>(null);
  const [tone, setTone] = useState<Tone>("success");
  const [open, setOpen] = useState(false);
  const { t } = useLanguage();
  const pathname = usePathname();

  const show = useCallback((m: string, severity: Tone = "success") => {
    setTone(severity);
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
