import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";

// FR-13. DRAFT wording for Barbara to approve. Not legal advice (FR-13.3).
const SECTIONS: { title: string; body: string }[] = [
  {
    title: "What we collect",
    body: "Your email and password, your account type, and that you confirmed you're 18 or over and read this notice. Dancers: your dance styles, level and city, if you add them. Organisers: your public name, what you do, your city and a link, if you add one.",
  },
  { title: "Why", body: "To give you your account and a home page that fits you." },
  {
    title: "What we never collect",
    body: "Your location, phone number, real name, date of birth or payment details. No tracking cookies.",
  },
  { title: "How long we keep it", body: "Until you delete your account, or after 24 months without use." },
  { title: "Who processes it", body: "Supabase stores your data in the EU or UK. Vercel hosts the site." },
  {
    title: "Delete your account or ask a question",
    body: "Go to Account and select Delete account. Questions: Support email: TBD.",
  },
];

export function PrivacyView() {
  return (
    <Container maxWidth={false} sx={{ maxWidth: 720 + 32, px: 2, py: { xs: 4, sm: 6 } }}>
      <Typography variant="h1" sx={{ fontSize: { xs: "1.5rem", sm: "1.75rem" }, mb: 1 }}>
        Privacy notice
      </Typography>
      <Typography variant="body2" sx={{ color: "text.secondary", mb: 4 }}>
        Version 2026-12-v1 · Draft
      </Typography>
      <Box sx={{ display: "grid", gap: 3 }}>
        {SECTIONS.map((s) => (
          <Box component="section" key={s.title}>
            <Typography variant="h2" sx={{ mb: 1 }}>
              {s.title}
            </Typography>
            <Typography>{s.body}</Typography>
          </Box>
        ))}
      </Box>
    </Container>
  );
}
