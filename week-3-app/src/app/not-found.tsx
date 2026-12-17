"use client";

import NextLink from "next/link";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import { FormPage, PageTitle } from "@/components/ui";
import { useLanguage } from "@/components/Language";

export default function NotFound() {
  const { locale, t } = useLanguage();
  const es = locale === "es";
  return (
    <FormPage>
      <Typography color="primary" sx={{ fontWeight: 800, mb: 1 }}>404</Typography>
      <PageTitle>{es ? "Página no encontrada" : "Page not found"}</PageTitle>
      <Typography color="text.secondary" sx={{ mb: 3 }}>
        {es ? "Es posible que el enlace haya cambiado o que el evento ya no esté disponible." : "The link may have changed or the event may no longer be available."}
      </Typography>
      <Button variant="contained" component={NextLink} href="/">{t("Find nights")}</Button>
    </FormPage>
  );
}
