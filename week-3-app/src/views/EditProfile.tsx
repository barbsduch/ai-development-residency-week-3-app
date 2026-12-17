"use client";

import { useLanguage } from "@/components/Language";

import { useRef, useState } from "react";
import NextLink from "next/link";
import { useRouter } from "next/navigation";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { SignedInOnly } from "@/components/Guards";
import { CheckboxChoices, RadioChoices } from "@/components/Onboarding";
import { FormAlert, FormPage, PageTitle } from "@/components/ui";
import { useAuth } from "@/lib/auth/AuthContext";
import type { Account, City, DanceLevel, DanceRole, DanceStyle, OrganiserRole } from "@/lib/auth/types";
import { linkError, setFlash } from "@/lib/helpers";
import { CITIES, DANCE_LEVELS, DANCE_ROLES, DANCE_STYLES, ORGANISER_ROLES } from "@/lib/options";
import { layout } from "@/theme/tokens";

function GroupTitle({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <Typography variant="h2" id={id} sx={{ mb: 1, mt: 4 }}>
      {children}
    </Typography>
  );
}

function Actions({ saving }: { saving: boolean }) {
  const { t } = useLanguage();
  return (
    <Box sx={{ mt: 4, display: "flex", gap: 1.5, flexWrap: "wrap" }}>
      <Button type="submit" variant="contained" disabled={saving}>
        {saving ? t("Saving…") : t("Save changes")}
      </Button>
      <Button variant="outlined" component={NextLink} href="/my-nights" disabled={saving}>
        {t("Cancel")}
      </Button>
    </Box>
  );
}

function DancerEdit({ account }: { account: Account }) {
  const { t } = useLanguage();
  const { backend, refresh } = useAuth();
  const router = useRouter();
  const d = account.dancer!;
  const [styles, setStyles] = useState<DanceStyle[]>(d.styles);
  const [level, setLevel] = useState<DanceLevel | null>(d.level);
  const [city, setCity] = useState<City | null>(d.city);
  const [role, setRole] = useState<DanceRole | null>(d.dance_role ?? null);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFailed(false);
    try {
      await backend.saveDancerPreferences({ styles, level, city, dance_role: role });
      await refresh();
      setFlash("Changes saved.");
      router.push("/my-nights");
    } catch {
      setFailed(true);
      setSaving(false);
    }
  }

  return (
    <FormPage width={layout.stepMax}>
      <PageTitle>{t("Edit your dance preferences")}</PageTitle>
      {failed && <FormAlert>{t("Couldn’t save. Try again.")}</FormAlert>}
      <Box component="form" noValidate onSubmit={onSubmit}>
        <GroupTitle id="edit-styles">{t("Which dances do you do?")}</GroupTitle>
        <CheckboxChoices labelledBy="edit-styles" options={DANCE_STYLES} value={styles} onChange={setStyles} hint={t("Pick any.")} errorId="styles-error" />
        <GroupTitle id="edit-level">{t("What’s your level?")}</GroupTitle>
        <RadioChoices name="level" labelledBy="edit-level" options={DANCE_LEVELS} value={level} onChange={setLevel} hint={t("Pick one.")} errorId="level-error" />
        <GroupTitle id="edit-role">{t("How do you usually dance?")}</GroupTitle>
        <RadioChoices name="dance_role" labelledBy="edit-role" options={DANCE_ROLES} value={role} onChange={setRole} hint={t("Optional. Others only ever see totals, never your name.")} errorId="role-error" />
        <GroupTitle id="edit-city">{t("Where do you dance?")}</GroupTitle>
        <RadioChoices name="city" labelledBy="edit-city" options={CITIES} value={city} onChange={setCity} hint={t("Pick one.")} errorId="city-error" />
        <Actions saving={saving} />
      </Box>
    </FormPage>
  );
}

function OrganiserEdit({ account }: { account: Account }) {
  const { t } = useLanguage();
  const { backend, refresh } = useAuth();
  const router = useRouter();
  const o = account.organiser!;
  const [name, setName] = useState(o.public_name ?? "");
  const [roles, setRoles] = useState<OrganiserRole[]>(o.roles);
  const [city, setCity] = useState<City | null>(o.city);
  const [link, setLink] = useState(o.public_link ?? "");
  const [errors, setErrors] = useState<{ name?: string; roles?: string; city?: string; link?: string }>({});
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null);
  const rolesRef = useRef<HTMLInputElement>(null);
  const cityRef = useRef<HTMLInputElement>(null);
  const linkRef = useRef<HTMLInputElement>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const next = {
      name: name.trim() ? undefined : "Add the name dancers know you by.",
      roles: roles.length ? undefined : "Pick at least one.",
      city: city ? undefined : "Pick a city.",
      link: linkError(link) ?? undefined,
    };
    setErrors(next);
    if (next.name) return nameRef.current?.focus();
    if (next.roles) return rolesRef.current?.focus();
    if (next.city) return cityRef.current?.focus();
    if (next.link) return linkRef.current?.focus();
    setSaving(true);
    setFailed(false);
    try {
      await backend.saveOrganiserProfile({ public_name: name.trim(), roles, city, public_link: link.trim() || null });
      await refresh();
      setFlash("Changes saved.");
      router.push("/my-nights");
    } catch {
      setFailed(true);
      setSaving(false);
    }
  }

  return (
    <FormPage width={layout.stepMax}>
      <PageTitle>{t("Edit your organiser profile")}</PageTitle>
      {failed && <FormAlert>{t("Couldn’t save. Try again.")}</FormAlert>}
      <Box component="form" noValidate onSubmit={onSubmit}>
        <GroupTitle id="edit-name">{t("What name do dancers know you by?")}</GroupTitle>
        <Typography id="edit-name-hint" sx={{ color: "text.secondary", mb: 2 }}>
          {t("Your name, your school or your night. Dancers will see this.")}
        </Typography>
        <TextField
          value={name}
          onChange={(e) => setName(e.target.value)}
          inputRef={nameRef}
          error={!!errors.name}
          helperText={errors.name}
          slotProps={{
            htmlInput: { "aria-labelledby": "edit-name", "aria-describedby": errors.name ? "edit-name-hint edit-name-error" : "edit-name-hint", maxLength: 80 },
            formHelperText: { id: "edit-name-error" },
          }}
        />
        <GroupTitle id="edit-roles">{t("What do you do?")}</GroupTitle>
        <CheckboxChoices labelledBy="edit-roles" options={ORGANISER_ROLES} value={roles} onChange={setRoles} hint={t("Pick any.")} error={errors.roles} errorId="roles-error" firstRef={rolesRef} />
        <GroupTitle id="edit-city">{t("Which city are your nights in?")}</GroupTitle>
        <RadioChoices name="city" labelledBy="edit-city" options={CITIES} value={city} onChange={setCity} hint={t("Pick one.")} error={errors.city} errorId="city-error" firstRef={cityRef} />
        <GroupTitle id="edit-link">{t("Where do you post now?")}</GroupTitle>
        <Typography id="edit-link-hint" sx={{ color: "text.secondary", mb: 2 }}>
          {t("Optional. Your Instagram, Facebook or website link.")}
        </Typography>
        <TextField
          value={link}
          onChange={(e) => setLink(e.target.value)}
          inputRef={linkRef}
          type="url"
          placeholder="instagram.com/yourname"
          error={!!errors.link}
          helperText={errors.link}
          slotProps={{
            htmlInput: { "aria-labelledby": "edit-link", "aria-describedby": errors.link ? "edit-link-hint edit-link-error" : "edit-link-hint" },
            formHelperText: { id: "edit-link-error" },
          }}
        />
        <Actions saving={saving} />
      </Box>
    </FormPage>
  );
}

// "Edit preferences" / "Edit profile" (PRD sitemap: part of Account). One edit page, all questions.
export function EditProfileView() {
  return (
    <SignedInOnly need="onboarded" skeleton="form">
      {(account) => (account.profile.account_type === "dancer" ? <DancerEdit account={account} /> : <OrganiserEdit account={account} />)}
    </SignedInOnly>
  );
}
