"use client";

import { useLanguage } from "@/components/Language";

import NextLink from "next/link";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import IconButton from "@mui/material/IconButton";
import Link from "@mui/material/Link";
import Typography from "@mui/material/Typography";
import useMediaQuery from "@mui/material/useMediaQuery";
import { useTheme } from "@mui/material/styles";
import Close from "@mui/icons-material/Close";
import { nightQuery, rememberNight } from "@/lib/helpers";
import type { Night } from "@/lib/nights/types";

export type JoinReason = "save" | "going" | "ask";

const COPY: Record<JoinReason, { title: string; body: string }> = {
  save: {
    title: "Join to save this night",
    body: "Log in or join and we’ll save this event for you.",
  },
  ask: {
    title: "Log in to use Find my night",
    body: "Find my night is free for members. Log in or join, and we’ll run your question when you’re back.",
  },
  going: {
    title: "Join to say you're going",
    body: "Log in or join and we’ll add this event to Going in My nights. This doesn’t reserve a ticket.",
  },
};

/** The popup a visitor sees when they try to save or go to a night. */
export function JoinDialog({
  open,
  reason,
  night,
  onClose,
}: {
  open: boolean;
  reason: JoinReason;
  night: Night | null;
  onClose: () => void;
}) {
  const { t } = useLanguage();
  const theme = useTheme();
  const phone = useMediaQuery(theme.breakpoints.down("sm"));
  const copy = COPY[reason];
  function join() {
    rememberNight(back, reason === "save", night?.name, reason === "going");
    onClose();
  }
  const back = night ? `/nights/${night.id}` : "/";
  const query = nightQuery(back);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="xs"
      aria-labelledby="join-title"
      aria-describedby="join-body"
      sx={phone ? { "& .MuiDialog-container": { alignItems: "flex-end" }, "& .MuiDialog-paper": { m: 0, width: "100%", maxWidth: "100%", borderBottomLeftRadius: 0, borderBottomRightRadius: 0 } } : undefined}
    >
      <Box sx={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", pr: 1, pt: 1 }}>
        <DialogTitle id="join-title" component="h2" variant="h2" sx={{ pr: 0, pt: 2 }}>
          {t(copy.title)}
        </DialogTitle>
        <IconButton aria-label={t("Close")} onClick={onClose} sx={{ width: 48, height: 48 }}>
          <Close />
        </IconButton>
      </Box>
      <DialogContent sx={{ pt: 0, pb: 3 }}>
        {night ? (
          <Typography sx={{ fontWeight: 600, mb: 1 }}>{night.name}</Typography>
        ) : null}
        <Typography id="join-body" sx={{ color: "text.secondary", mb: 3 }}>
          {t(copy.body)}
        </Typography>
        <Box sx={{ display: "grid", gap: 1.5 }}>
          <Button variant="contained" fullWidth component={NextLink} href={`/signup/dancer${query}`} onClick={join}>
            {t("Join as a dancer")}
          </Button>
          <Button variant="outlined" fullWidth component={NextLink} href={`/signup/organiser${query}`} onClick={join}>
            {t("Join as an organiser")}
          </Button>
        </Box>
        <Typography sx={{ mt: 3, textAlign: "center" }}>
          {t("Already have an account?")}{" "}
          <Link component={NextLink} href={`/login${query}`} onClick={join}>
            {t("Log in")}
          </Link>
        </Typography>
      </DialogContent>
    </Dialog>
  );
}
