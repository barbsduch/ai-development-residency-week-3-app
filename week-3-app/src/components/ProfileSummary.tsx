"use client";

import { useLanguage } from "@/components/Language";

// What the person told us in onboarding, shown on their Profile page with an Edit button.
import NextLink from "next/link";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Link from "@mui/material/Link";
import Typography from "@mui/material/Typography";
import type { Account } from "@/lib/auth/types";
import { linkHref, linkLabel } from "@/lib/helpers";
import { CITIES, DANCE_LEVELS, DANCE_STYLES, ORGANISER_ROLES, labelFor, labelsFor } from "@/lib/options";
import { color } from "@/theme/tokens";

const NOT_ADDED = "Not added";

function Rows({ rows }: { rows: { term: string; value: React.ReactNode }[] }) {
  return (
    <Box component="dl" sx={{ m: 0, display: "grid", gridTemplateColumns: { xs: "1fr", sm: "160px 1fr" }, columnGap: 2, rowGap: { xs: 0.25, sm: 1.5 } }}>
      {rows.map((r) => (
        <Box key={r.term} sx={{ display: "contents" }}>
          <Typography component="dt" sx={{ fontWeight: 600, mt: { xs: 1.25, sm: 0 } }}>
            {r.term}
          </Typography>
          <Typography component="dd" sx={{ m: 0, color: r.value === NOT_ADDED ? color.text.muted : color.text.primary }}>
            {r.value}
          </Typography>
        </Box>
      ))}
    </Box>
  );
}

export function ProfileSummary({ account }: { account: Account }) {
  const { t } = useLanguage();
  if (account.profile.account_type === "dancer") {
    const p = account.dancer!;
    const nothing = p.styles.length === 0 && !p.level && !p.city;
    if (nothing)
      return (
        <>
          <Typography sx={{ color: color.text.secondary, mb: 2 }}>
            {t("Add your dances, level and city so we can show nights that suit you.")}
          </Typography>
          <Button variant="contained" component={NextLink} href="/account/edit">
            {t("Add your preferences")}
          </Button>
        </>
      );
    return (
      <>
        <Rows
          rows={[
            { term: t("Dances"), value: labelsFor(DANCE_STYLES.map(r => ({ ...r, label: t(r.label) })), p.styles) || NOT_ADDED },
            { term: t("Level"), value: t(labelFor(DANCE_LEVELS, p.level) ?? NOT_ADDED) },
            { term: t("City"), value: labelFor(CITIES, p.city) ?? NOT_ADDED },
          ]}
        />
        <Button variant="outlined" component={NextLink} href="/account/edit" sx={{ mt: 3 }}>
          {t("Edit preferences")}
        </Button>
      </>
    );
  }
  const o = account.organiser!;
  return (
    <>
      <Rows
        rows={[
          { term: t("Public name"), value: o.public_name || NOT_ADDED },
          { term: t("What you do"), value: labelsFor(ORGANISER_ROLES.map(r => ({ ...r, label: t(r.label) })), o.roles) || NOT_ADDED },
          { term: t("City"), value: labelFor(CITIES, o.city) ?? NOT_ADDED },
          {
            term: t("Link"),
            value: o.public_link ? (
              <Link href={linkHref(o.public_link)} target="_blank" rel="noopener noreferrer" sx={{ overflowWrap: "anywhere" }}>
                {linkLabel(o.public_link)}
                <span className="visually-hidden"> {t("(opens in a new tab)")}</span>
              </Link>
            ) : (
              NOT_ADDED
            ),
          },
        ]}
      />
      <Button variant="outlined" component={NextLink} href="/account/edit" sx={{ mt: 3 }}>
        {t("Edit profile")}
      </Button>
    </>
  );
}
