"use client";

import NextLink from "next/link";
import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import CardActionArea from "@mui/material/CardActionArea";
import Link from "@mui/material/Link";
import Typography from "@mui/material/Typography";
import ChevronRight from "@mui/icons-material/ChevronRight";
import { FormPage, PageTitle } from "@/components/ui";
import { color } from "@/theme/tokens";

const OPTIONS = [
  { href: "/signup/dancer", title: "Join as a dancer", helper: "Find nights that suit you" },
  { href: "/signup/organiser", title: "Join as an organiser", helper: "Host, teacher, DJ or promoter" },
];

// FR-2
export function SignupChooseView() {
  return (
    <FormPage width={520}>
      <PageTitle>Join Dance Tonight</PageTitle>
      <Typography variant="h2" id="choose-type" sx={{ mb: 2, fontWeight: 500 }}>
        How will you use Dance Tonight?
      </Typography>
      <Box component="ul" aria-labelledby="choose-type" sx={{ listStyle: "none", p: 0, m: 0, display: "grid", gap: 2 }}>
        {OPTIONS.map((o) => (
          <li key={o.href}>
            <Card sx={{ "&:hover": { borderColor: color.text.primary } }}>
              <CardActionArea
                component={NextLink}
                href={o.href}
                sx={{ p: 3, display: "flex", justifyContent: "space-between", gap: 2, "&.Mui-focusVisible": { outline: `2px solid ${color.focus}`, outlineOffset: -2 } }}
              >
                <span>
                  <Typography component="span" sx={{ display: "block", fontWeight: 600, fontSize: "1.125rem" }}>
                    {o.title}
                  </Typography>
                  <Typography component="span" sx={{ display: "block", color: "text.secondary" }}>
                    {o.helper}
                  </Typography>
                </span>
                <ChevronRight aria-hidden="true" />
              </CardActionArea>
            </Card>
          </li>
        ))}
      </Box>
      <Typography sx={{ mt: 4 }}>
        Already have an account?{" "}
        <Link component={NextLink} href="/login">
          Log in
        </Link>
      </Typography>
    </FormPage>
  );
}
