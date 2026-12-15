"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Alert from "@mui/material/Alert";
import Snackbar from "@mui/material/Snackbar";
import { takeFlash } from "@/lib/helpers";

const ToastContext = createContext<(message: string) => void>(() => {});

/** Toasts: bottom centre, announced politely to screen readers. */
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [message, setMessage] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  const show = useCallback((m: string) => {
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
          severity="success"
          variant="filled"
          onClose={() => setOpen(false)}
          sx={{ bgcolor: "text.primary", color: "#fff", "& .MuiAlert-icon": { color: "#fff" } }}
        >
          {message}
        </Alert>
      </Snackbar>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
