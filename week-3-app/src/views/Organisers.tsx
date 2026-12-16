"use client";

import NextLink from "next/link";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";
import EditCalendar from "@mui/icons-material/EditCalendarOutlined";
import Public from "@mui/icons-material/Public";
import CheckCircle from "@mui/icons-material/CheckCircleOutlined";
import { useAuth } from "@/lib/auth/AuthContext";
import { useLanguage } from "@/components/Language";

export function OrganisersView() {
  const { account } = useAuth();
  const { t, locale } = useLanguage();
  const es = locale === "es";
  const organiser = account?.profile.account_type === "organiser";
  const steps = [
    [EditCalendar, es ? "Prepara tu evento" : "Build your listing", es ? "Añade el lugar, el horario y los estilos. Guarda un borrador para terminar después." : "Add your venue, times and dance styles. Save a draft if you need to finish later."],
    [Public, es ? "Aparece en el mapa" : "Get on the map", es ? "Comprueba el marcador y publica el evento para que aparezca en la búsqueda y el mapa." : "Check the pin and publish your event so dancers can find it in search and on the map."],
    [CheckCircle, es ? "Confirma el evento" : "Confirm on the day", es ? "Confirma el evento ese día o avisa de cambios y cancelaciones en tu página." : "Confirm the night is on, or post changes and cancellations on your event page."],
  ] as const;
  return (
    <Container maxWidth="lg" sx={{ py: { xs: 3, md: 6 } }}>
      <Box sx={{ display: "grid", gridTemplateColumns: { md: "1.1fr 1fr" }, borderRadius: "28px", overflow: "clip", bgcolor: "#241142", color: "white" }}>
        <Box sx={{ p: { xs: 3, md: 6 } }}>
          <Typography sx={{ fontWeight: 700, color: "#dbff79", mb: 2 }}>{t("For organisers")}</Typography>
          <Typography variant="h1">{es ? "Pon tu evento en el mapa" : "Put your night on the map"}</Typography>
          <Typography sx={{ mt: 2, mb: 4, color: "#e5dafa" }}>{es ? "Publica clases y fiestas afrolatinas gratis. Tú decides cuándo compartirlas." : "List your Afro-Latin classes and socials for free. You choose when to go live."}</Typography>
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
            <Button variant="contained" component={NextLink} href={organiser ? "/my-nights/new" : account ? "/" : "/signup/organiser"}
              sx={{ bgcolor: "#dbff79", color: "#241142", "&:hover": { bgcolor: "#ebffb8" } }}>
              {t(organiser ? "Post a night" : account ? "Find nights" : "Join as an organiser")}
            </Button>
            {!account && <Button component={NextLink} href="/login" sx={{ color: "white" }}>{t("Log in")}</Button>}
            {organiser && <Button component={NextLink} href="/my-nights" sx={{ color: "white" }}>{t("Your nights")}</Button>}
          </Box>
        </Box>
        <Box aria-hidden sx={{ minHeight: 210, background: 'url("/flyers/social.webp") center 36% / cover' }} />
      </Box>
      <Typography variant="h2" sx={{ mt: 5, mb: 2 }}>{t("How it works")}</Typography>
      <Box component="ol" sx={{ listStyle: "none", p: 0, m: 0, display: "grid", gap: 2, gridTemplateColumns: { md: "repeat(3, 1fr)" } }}>
        {steps.map(([Icon, title, body], i) => (
          <Box component="li" key={i} sx={{ p: 3, borderRadius: "20px", border: 1, borderColor: "divider", bgcolor: "background.paper" }}>
            <Icon color="primary" sx={{ fontSize: 32, mb: 2 }} />
            <Typography variant="h3" sx={{ fontSize: "1.125rem", mb: 1 }}>{title}</Typography>
            <Typography color="text.secondary">{body}</Typography>
          </Box>
        ))}
      </Box>
    </Container>
  );
}
