"use client";

import NextLink from "next/link";
import Box from "@mui/material/Box";
import Link from "@mui/material/Link";
import Typography from "@mui/material/Typography";
import { useLanguage } from "@/components/Language";
import { ContentPage, PageTitle } from "@/components/ui";
import { PRIVACY_VERSION } from "@/lib/auth/types";

export function PrivacyView() {
  const { locale } = useLanguage();
  const es = locale === "es";
  const sections = es ? [
    ["Cuenta y perfil", "Supabase gestiona tu correo y contraseña. Guardamos tu tipo de cuenta, la confirmación de que tienes al menos 18 años y la versión del aviso que leíste. Tu perfil puede incluir estilos, nivel, actividad y ciudad."],
    ["Tu actividad", "Los eventos que guardas y a los que indicas que asistirás se sincronizan con tu cuenta. Al iniciar sesión, importamos tus selecciones anteriores de este navegador. Los demás ven el número de asistentes, no tu lista personal."],
    ["Eventos públicos", "Al publicar un evento, tu nombre público, los datos del evento y la ubicación del local aparecen en la web. Las imágenes subidas se guardan en un espacio público. Cualquier persona con el enlace puede verlas, incluso antes de publicar."],
    ["Ubicación y servicios externos", "Si das permiso, usamos tu ubicación en este dispositivo para ordenar eventos. OpenStreetMap proporciona el mapa y recibe búsquedas de direcciones de locales. Al pedir indicaciones, Google Maps recibe las coordenadas del local. Si eliges «Más idiomas», GTranslate y Google Translate reciben el texto de la página para traducirlo (solo después de que lo confirmes). Vercel aloja la aplicación."],
    ["Asistente «Encuentra mi noche»", "Si tienes sesión iniciada y usas el asistente, la frase que escribes, la fecha y la ciudad elegida se envían a OpenRouter y a un proveedor de modelos de IA gratuito para elegir filtros. No enviamos tu nombre, correo ni perfil. Los modelos gratuitos pueden guardar lo que escribes, así que no incluyas datos personales. Solo guardamos cuántas preguntas haces cada día, y se borra al eliminar la cuenta."],
    ["Cookies de analítica", "Solo si pulsas «Aceptar analítica», Google Analytics y Microsoft Clarity guardan cookies para contar visitas y ver qué partes de la web cuestan usar (Clarity graba clics y desplazamientos, y oculta lo que escribes). No usamos publicidad. Si pulsas «Rechazar», no se cargan. Puedes cambiar de opinión en «Ajustes de cookies», al pie de la página."],
    ["Preferencias y eliminación", "El navegador guarda tu sesión, idioma, tema y ciudad elegida. Puedes editar el perfil y eliminar la cuenta, los planes y los eventos desde tu perfil. Las imágenes subidas se almacenan por separado."],
  ] : [
    ["Account and profile", "Supabase handles your email and password. We store your account type, confirmation that you’re at least 18 and the version of this notice you read. Your profile can include dance styles, level, organiser roles and city."],
    ["Your activity", "Saved events and attendance choices sync with your account. When you sign in, we import earlier selections from this browser. Other people can see attendance totals. Your personal list stays private."],
    ["Public events", "Publishing makes your organiser name, listing and venue location public. Uploaded images use public storage. Anyone with an image link can view it, even before you publish."],
    ["Location and other services", "With your permission, we use your location on this device to sort events. OpenStreetMap supplies the map and receives venue address searches. When you ask for directions, Google Maps receives the venue coordinates. If you choose “More languages”, GTranslate and Google Translate receive the page text to translate it (only after you confirm). Vercel hosts the app."],
    ["“Find my night” helper", "If you’re logged in and use the helper, the sentence you type, today’s date and your chosen city go to OpenRouter and a free AI model provider to pick search filters. We don’t send your name, email or profile. Free models may keep what you type, so don’t include personal details. We only store how many questions you ask each day, and it’s deleted with your account."],
    ["Analytics cookies", "Only if you press “Accept analytics”, Google Analytics and Microsoft Clarity set cookies to count visits and show which parts of the site are hard to use (Clarity records clicks and scrolling, and hides what you type). We don’t use advertising. If you press “Reject”, they don’t load. You can change your mind in “Cookie settings” at the bottom of the page."],
    ["Preferences and deletion", "Your browser remembers your session, language, theme and chosen city. From your profile you can edit your details or delete your account, plans and listings. Uploaded images are stored separately."],
  ];
  return (
    <ContentPage width={760}>
      <PageTitle>{es ? "Aviso de privacidad" : "Privacy notice"}</PageTitle>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>{es ? "Versión" : "Version"} {PRIVACY_VERSION}</Typography>
      <Box sx={{ bgcolor: "background.paper", border: 1, borderColor: "divider", borderRadius: "24px", px: { xs: 2.5, sm: 4 } }}>
        {sections.map(([title, body], i) => (
          <Box component="section" key={title} sx={{ py: 3, borderTop: i ? 1 : 0, borderColor: "divider" }}>
            <Typography variant="h2" sx={{ mb: 1 }}>{title}</Typography>
            <Typography color="text.secondary">{body}</Typography>
          </Box>
        ))}
      </Box>
      <Link component={NextLink} href="/account" sx={{ display: "inline-block", py: 2 }}>{es ? "Gestionar mi cuenta" : "Manage my account"}</Link>
    </ContentPage>
  );
}
