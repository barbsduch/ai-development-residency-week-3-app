"use client";

import { useLanguage } from "@/components/Language";

import { useState } from "react";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import ShareOutlined from "@mui/icons-material/ShareOutlined";
import EventAvailable from "@mui/icons-material/EventAvailable";
import { useToast } from "@/components/Toast";
import { calendarFile } from "@/lib/nights/calendar";
import type { Night } from "@/lib/nights/types";

export function PlanNight({ night, available }: { night: Night; available: boolean }) {
  const { t } = useLanguage();
  const toast = useToast();
  const [link, setLink] = useState("");
  const eventUrl = () => new URL(`/nights/${night.id}`, window.location.origin).href;

  async function share() {
    const url = eventUrl();
    if (navigator.share) {
      try {
        await navigator.share({ title: night.name, url });
        return;
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      toast(t("Event link copied."));
    } catch {
      setLink(url);
    }
  }

  function download() {
    const file = new Blob([calendarFile(night, eventUrl())], { type: "text/calendar;charset=utf-8" });
    const anchor = document.createElement("a");
    anchor.href = URL.createObjectURL(file);
    anchor.download = `dance-tonight-${night.id}.ics`;
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(anchor.href), 30000);
  }

  return (
    <>
      {available && <Button onClick={download} startIcon={<EventAvailable />}>{t("Add to calendar")}</Button>}
      <Button onClick={share} startIcon={<ShareOutlined />}>{t("Share")}</Button>
      {link && <TextField label={t("Copy event link")} value={link} onFocus={e => e.target.select()} slotProps={{ htmlInput: { readOnly: true } }} />}
    </>
  );
}
