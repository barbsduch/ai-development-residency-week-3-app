"use client";

import { useEffect, useState } from "react";
import NextLink from "next/link";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import FormControlLabel from "@mui/material/FormControlLabel";
import Switch from "@mui/material/Switch";
import Typography from "@mui/material/Typography";
import { useAuth } from "@/lib/auth/AuthContext";
import { getMockFailNext, readMockOutbox, setMockFailNext, type MockEmail } from "@/lib/auth/mock";
import { color, radius } from "@/theme/tokens";

/** Only in local test mode (no Supabase keys). Lets Barbara see error states. */
export function MockPanel() {
  const { backend } = useAuth();
  const [failNext, setFailNext] = useState(false);

  useEffect(() => {
    if (backend.kind !== "mock") return;
    const sync = () => setFailNext(getMockFailNext());
    sync();
    window.addEventListener("dt-mock-change", sync);
    return () => window.removeEventListener("dt-mock-change", sync);
  }, [backend.kind]);

  if (backend.kind !== "mock") return null;
  return (
    <Box
      sx={{ mt: 2, p: 2, borderRadius: `${radius.control}px`, border: `1px dashed ${color.border.control}`, bgcolor: color.surface.soft }}
    >
      <Typography variant="body2" sx={{ fontWeight: 600 }}>
        Dummy data mode
      </Typography>
      <Typography variant="body2" sx={{ color: "text.secondary" }}>
        The app isn&rsquo;t connected to the real database yet. Nights are sample data. Accounts and saved nights stay in this browser, and emails go to a test inbox on screen.
      </Typography>
      <FormControlLabel
        control={<Switch checked={failNext} onChange={(e) => setMockFailNext(e.target.checked)} />}
        label={<Typography variant="body2">Make the next save or load fail (to see error messages)</Typography>}
        sx={{ ml: 0, mt: 1 }}
      />
    </Box>
  );
}

/** Shows the "emails" the mock sent to this address, with a button to open the link. */
export function MockInbox({ email, kind }: { email: string; kind: MockEmail["kind"] }) {
  const { backend } = useAuth();
  const [mail, setMail] = useState<MockEmail | null>(null);

  useEffect(() => {
    if (backend.kind !== "mock") return;
    const sync = () =>
      setMail(readMockOutbox().find((m) => m.to === email.trim().toLowerCase() && m.kind === kind) ?? null);
    sync();
    window.addEventListener("dt-mock-change", sync);
    return () => window.removeEventListener("dt-mock-change", sync);
  }, [backend.kind, email, kind]);

  if (backend.kind !== "mock" || !mail) return null;
  return (
    <Box
      sx={{ mt: 3, p: 2, borderRadius: `${radius.control}px`, border: `1px dashed ${color.border.control}`, bgcolor: color.surface.soft }}
    >
      <Typography variant="body2" sx={{ fontWeight: 600 }}>
        Test inbox (local test mode)
      </Typography>
      <Typography variant="body2" sx={{ color: "text.secondary", mb: 1.5 }}>
        {kind === "signup" ? "Confirm your email" : "Reset your password"} · sent to {mail.to} at{" "}
        {new Date(mail.sentAt).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}
      </Typography>
      <Button variant="outlined" component={NextLink} href={mail.link}>
        {kind === "signup" ? "Open confirm link" : "Open reset link"}
      </Button>
    </Box>
  );
}
