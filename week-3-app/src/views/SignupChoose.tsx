"use client";

import { useLanguage } from "@/components/Language";

import NextLink from "next/link";
import { useSearchParams } from "next/navigation";
import { nightQuery } from "@/lib/helpers";
import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import CardActionArea from "@mui/material/CardActionArea";
import Link from "@mui/material/Link";
import Typography from "@mui/material/Typography";
import Headphones from "@mui/icons-material/Headphones";
import MusicNote from "@mui/icons-material/MusicNote";
import ChevronRight from "@mui/icons-material/ChevronRight";
import { FormPage, PageTitle } from "@/components/ui";
import { color } from "@/theme/tokens";

const OPTIONS = [
  { icon: MusicNote, href: "/signup/dancer", title: "Join as a dancer", helper: "Discover events and save your plans." },
  { icon: Headphones, href: "/signup/organiser", title: "Join as an organiser", helper: "Publish events and manage your listings." },
];

// FR-2
export function SignupChooseView() {
  const { t } = useLanguage();
  const query = nightQuery(useSearchParams().get("next"));
  return (
    <FormPage width={520}>
      <PageTitle>{t("Join Dance Tonight")}</PageTitle>
      <Typography variant="h2" id="choose-type" sx={{ mb: 2, fontWeight: 500 }}>
        {t("How will you use Dance Tonight?")}
      </Typography>
      <Box component="ul" aria-labelledby="choose-type" sx={{ listStyle: "none", p: 0, m: 0, display: "grid", gap: 2 }}>
        {OPTIONS.map((o) => (
          <li key={o.href}>
            <Card sx={{ "&:hover": { borderColor: color.action.primaryBg } }}>
              <CardActionArea
                component={NextLink}
                href={o.href + query}
                sx={{ p: { xs: 1.5, sm: 2 }, display: "flex", justifyContent: "space-between", gap: 2, "&.Mui-focusVisible": { outline: `2px solid ${color.focus}`, outlineOffset: -2 } }}
              >
                <Box component="span" sx={{ bgcolor: "background.default", color: "primary.main", borderRadius: "50%", width: 42, height: 42, display: { xs: "none", sm: "grid" }, placeItems: "center", flexShrink: 0 }}>
                  <o.icon />
                </Box>
                <Box component="span" sx={{ flex: 1 }}>
                  <Typography component="span" sx={{ display: "block", fontWeight: 600, fontSize: "1.125rem" }}>
                    {t(o.title)}
                  </Typography>
                  <Typography component="span" sx={{ display: "block", color: "text.secondary" }}>
                    {t(o.helper)}
                  </Typography>
                </Box>
                <ChevronRight aria-hidden="true" />
              </CardActionArea>
            </Card>
          </li>
        ))}
      </Box>
      <Typography sx={{ mt: 4 }}>
        {t("Already have an account?")}{" "}
        <Link component={NextLink} href={`/login${query}`}>
          {t("Log in")}
        </Link>
      </Typography>
    </FormPage>
  );
}
