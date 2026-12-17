"use client";

import { useLanguage } from "@/components/Language";

// Post a night / Edit a night (organisers only). Sections: photo, link, basics, where, dancing, price.
import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import NextLink from "next/link";
import { useRouter } from "next/navigation";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Checkbox from "@mui/material/Checkbox";
import CircularProgress from "@mui/material/CircularProgress";
import FormControlLabel from "@mui/material/FormControlLabel";
import MenuItem from "@mui/material/MenuItem";
import Skeleton from "@mui/material/Skeleton";
import FormControl from "@mui/material/FormControl";
import FormLabel from "@mui/material/FormLabel";
import Radio from "@mui/material/Radio";
import RadioGroup from "@mui/material/RadioGroup";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import ArrowBack from "@mui/icons-material/ArrowBack";
import AddPhotoAlternate from "@mui/icons-material/AddPhotoAlternateOutlined";
import DeleteOutline from "@mui/icons-material/DeleteOutlined";
import Search from "@mui/icons-material/Search";
import { SignedInOnly } from "@/components/Guards";
import { useToast } from "@/components/Toast";
import { ContentPage, FormAlert } from "@/components/ui";
import { pillOn } from "@/components/feed/FeedFilters";
import type { City } from "@/lib/auth/types";
import { EMPTY, fromNight, parseNight, type Draft, type Errors } from "@/lib/nights/nightForm";
import { CITY_CENTRES } from "@/lib/nights/format";
import { createNight, findAddress, getMyNight, saveError, updateNight, uploadNightImage, type NightInput, type OwnNight } from "@/lib/nights/organiser";
import { CITIES, DANCE_LEVELS, DANCE_STYLES } from "@/lib/options";
import { color, radius } from "@/theme/tokens";

const PinPicker = dynamic(() => import("@/components/organiser/PinPicker"), {
  ssr: false,
  loading: () => <Skeleton variant="rectangular" sx={{ width: "100%", height: "100%" }} />,
});

function Section({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  const id = `sec-${title.toLowerCase().replace(/[^a-z]+/g, "-")}`;
  return (
    <Box component="section" aria-labelledby={id} sx={{ py: 3, borderBottom: `1px solid ${color.border.hairline}` }}>
      <Typography variant="h2" id={id} sx={{ mb: hint ? 0.5 : 2 }}>
        {title}
      </Typography>
      {hint ? <Typography sx={{ color: color.text.secondary, mb: 2 }}>{hint}</Typography> : null}
      <Box sx={{ display: "grid", gap: 2.5 }}>{children}</Box>
    </Box>
  );
}

function Form({ existing }: { existing: OwnNight | null }) {
  const { t, locale } = useLanguage();
  const es = locale === "es";
  const router = useRouter();
  const toast = useToast();
  const [initial] = useState(() => existing ? fromNight(existing) : EMPTY);
  const [d, setD] = useState<Draft>(initial);
  const [errors, setErrors] = useState<Errors>({});
  const [saving, setSaving] = useState<null | "draft" | "publish">(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [finding, setFinding] = useState<"idle" | "busy" | "notfound">("idle");
  const fileRef = useRef<HTMLInputElement>(null);
  const alertRef = useRef<HTMLDivElement>(null);
  const lookup = useRef<AbortController | null>(null);
  const submitted = useRef(false);
  const published = existing?.published ?? false;
  const disabled = !!saving || uploading || finding === "busy";
  const dirty = uploading || JSON.stringify(d) !== JSON.stringify(initial);
  const fallback = d.city && d.city !== "other" ? CITY_CENTRES[d.city] : CITY_CENTRES.edinburgh;
  const pin = d.latitude !== null && d.longitude !== null
    ? { latitude: d.latitude, longitude: d.longitude }
    : finding === "notfound" ? fallback : null;
  const back = existing && !published ? "/my-nights?tab=drafts" : "/my-nights";

  function cancelLookup() {
    lookup.current?.abort();
    lookup.current = null;
  }

  useEffect(() => cancelLookup, []);
  useEffect(() => {
    if (!dirty) return;
    function warn(event: BeforeUnloadEvent) {
      if (!submitted.current) {
        event.preventDefault();
        event.returnValue = true;
      }
    }
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const [moreOpen, setMoreOpen] = useState(false);
  // Existing nights with details open the section straight away.
  useEffect(() => {
    if (d.music || d.partner || d.lgbtq || d.switching || d.dress || d.payment || d.accessibility || d.parking) setMoreOpen(true);
  }, [d.music, d.partner, d.lgbtq, d.switching, d.dress, d.payment, d.accessibility, d.parking]);
  function set<K extends keyof Draft>(k: K, v: Draft[K]) {
    const moved = k === "address" || k === "city";
    if (moved) {
      cancelLookup();
      setFinding("idle");
    }
    setD((x) => ({ ...x, [k]: v, ...(moved ? { latitude: null, longitude: null } : {}) }));
    setErrors((x) => ({
      ...x, [k]: undefined,
      ...(moved ? { pin: undefined } : {}),
      ...(k === "free" ? { price: undefined } : {}),
      ...(k === "date" || k === "start" || k === "end" ? { date: undefined, start: undefined, end: undefined } : {}),
    }));
  }

  function movePin(latitude: number, longitude: number) {
    if (saving) return;
    cancelLookup();
    setFinding("idle");
    setD((x) => ({ ...x, latitude, longitude }));
    setErrors((x) => ({ ...x, pin: undefined }));
  }

  async function pickPhoto(file: File | undefined) {
    if (!file) return;
    setPhotoError(null);
    setUploading(true);
    try {
      set("image_url", await uploadNightImage(file));
    } catch (e) {
      setPhotoError(e instanceof Error ? e.message : "Couldn't upload the photo. Try again.");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  async function locate() {
    if (!d.address.trim()) return setErrors((x) => ({ ...x, address: "Enter the address first." }));
    if (!d.city) return setErrors((x) => ({ ...x, city: "Choose the city." }));
    const city = d.city === "other" ? "" : CITIES.find((c) => c.value === d.city)?.label;
    const q = [d.address.trim(), city].filter(Boolean).join(", ");
    lookup.current?.abort();
    const request = new AbortController();
    lookup.current = request;
    setFinding("busy");
    const timer = window.setTimeout(() => request.abort(), 8000);
    try {
      const hit = await findAddress(q, request.signal).catch(() => null);
      // Ignore stale results. A city centre is only a map starting point, never a saved pin.
      if (lookup.current !== request) return;
      if (hit) movePin(hit.latitude, hit.longitude);
      else setFinding("notfound");
    } finally {
      window.clearTimeout(timer);
    }
  }

  async function save(publish: boolean) {
    if (disabled) return;
    const { errors: e, input } = parseNight(d, existing, es);
    setErrors(e);
    setFormError(null);
    if (!input) {
      const first = Object.keys(e)[0];
      document.getElementById(`f-${first}`)?.focus();
      return;
    }
    setSaving(publish ? "publish" : "draft");
    try {
      if (existing) {
        const reset = !publish || existing.starts_at !== input.starts_at || existing.ends_at !== input.ends_at ||
          existing.address !== input.address || existing.city !== input.city || existing.venue_name !== input.venue_name ||
          existing.latitude !== input.latitude || existing.longitude !== input.longitude;
        await updateNight(existing.id, { ...input, published: publish, ...(reset ? { confirmed_at: null } : {}) }, existing.updated_at);
        if (publish && existing.status === "cancelled") {
          toast(es ? "Cambios guardados. El evento sigue cancelado." : "Changes saved. This night is still cancelled.", "warning");
        } else {
          toast(publish ? (published ? "Changes saved." : "Published. Dancers can see it now.") : "Saved as a draft.");
        }
      } else {
        await createNight(input, publish);
        toast(publish ? "Published. Dancers can see it now." : "Saved as a draft. Only you can see it.");
      }
      submitted.current = true;
      router.replace(publish ? "/my-nights" : "/my-nights?tab=drafts");
    } catch (error) {
      setSaving(null);
      setFormError(saveError(error, es));
      setTimeout(() => alertRef.current?.focus(), 0);
    }
  }

  const err = (k: keyof Errors) => ({ error: !!errors[k], helperText: errors[k] && t(errors[k]) });

  return (
    <ContentPage width={760}>
      <Button variant="text" component={NextLink} href={back} startIcon={<ArrowBack />} sx={{ ml: -1.5, mb: 1 }}
        disabled={!!saving}
        onNavigate={(event: { preventDefault(): void }) => {
          if (dirty && !window.confirm(es ? "¿Quieres descartar los cambios sin guardar?" : "Discard your unsaved changes?")) event.preventDefault();
        }}>
        {t("Your nights")}
      </Button>
      <Typography variant="h1" sx={{ fontSize: { xs: "1.5rem", sm: "1.75rem" }, mb: 1 }}>
        {existing ? t("Edit night") : t("Post a night")}
      </Typography>
      <Typography sx={{ color: color.text.secondary }}>
        {existing
          ? published
            ? t("This night is live. Changes show to dancers as soon as you save.")
            : t("This night is a draft. Only you can see it until you publish.")
          : t("Fill in what dancers need to decide. You can save a draft and publish later.")}
      </Typography>

      {existing?.status === "cancelled" ? (
        <Alert severity="warning" sx={{ mt: 2 }}>
          {es ? "El evento seguirá cancelado al guardar. Para reactivarlo, ve al menú de Tus eventos después de publicar."
            : "Saving keeps this night cancelled. To put it back on, use the menu in Your nights after publishing."}
        </Alert>
      ) : null}
      {formError ? (
        <Box sx={{ mt: 3 }}>
          <FormAlert ref={alertRef}>{t(formError)}</FormAlert>
        </Box>
      ) : null}

      <Box component="form" noValidate onSubmit={(e) => e.preventDefault()} inert={!!saving} aria-busy={!!saving}>
        <Section title={t("Photo")}>
          <Box
            sx={{
              position: "relative",
              aspectRatio: "16 / 9",
              maxHeight: 320,
              borderRadius: `${radius.card}px`,
              overflow: "hidden",
              bgcolor: color.surface.strong,
              border: `1px dashed ${color.border.control}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {d.image_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={d.image_url} alt={t("Your night's photo")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            ) : uploading ? (
              <CircularProgress aria-label={t("Uploading photo")} />
            ) : (
              <Box sx={{ textAlign: "center", color: color.text.muted, p: 2 }}>
                <AddPhotoAlternate sx={{ fontSize: 40 }} aria-hidden="true" />
                <Typography variant="body2">{t("Add a flyer or a photo of the venue.")}</Typography>
              </Box>
            )}
          </Box>
          <input ref={fileRef} id="f-photo" type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => pickPhoto(e.target.files?.[0])} />
          <Box sx={{ display: "flex", gap: 1.5, flexWrap: "wrap" }}>
            <Button variant="outlined" startIcon={<AddPhotoAlternate />} onClick={() => fileRef.current?.click()} disabled={uploading}>
              {d.image_url ? t("Change photo") : t("Add a photo")}
            </Button>
            {d.image_url ? (
              <Button variant="text" startIcon={<DeleteOutline />} disabled={uploading} onClick={() => set("image_url", null)}>
                {t("Remove photo")}
              </Button>
            ) : null}
          </Box>
          <Typography variant="body2" sx={{ color: color.text.muted, mt: -1 }}>
            {t("JPG, PNG or WebP, up to 5 MB.")}
          </Typography>
          {photoError ? (
            <Alert severity="error" role="alert">
              {t(photoError)}
            </Alert>
          ) : null}
        </Section>

        <Section title={t("Your post")} hint={t("Link to where you already posted this night, for example on Instagram or Facebook.")}>
          <TextField
            id="f-source_url"
            label={t("Link to your post (optional)")}
            placeholder="https://instagram.com/p/…"
            value={d.source_url}
            onChange={(e) => set("source_url", e.target.value)}
            inputMode="url"
            {...err("source_url")}
          />
          <TextField
            id="f-ticket_url"
            label={t("Ticket link (optional)")}
            helperText={errors.ticket_url ? t(errors.ticket_url) : t("Where dancers buy a ticket, for example Eventbrite or your website.")}
            error={!!errors.ticket_url}
            placeholder="https://…"
            value={d.ticket_url}
            onChange={(e) => set("ticket_url", e.target.value)}
            inputMode="url"
          />
        </Section>

        <Section title={t("The basics")} hint={es ? "Indica la hora local del Reino Unido." : "Enter dates and times in UK local time."}>
          <TextField id="f-name" label={t("Name of the night")} required value={d.name} onChange={(e) => set("name", e.target.value)} slotProps={{ htmlInput: { maxLength: 120 } }} {...err("name")} />
          <Box sx={{ display: "grid", gap: 2, gridTemplateColumns: { xs: "1fr", sm: "2fr 1fr 1fr" } }}>
            <TextField id="f-date" label={t("Date")} type="date" required value={d.date} onChange={(e) => set("date", e.target.value)} slotProps={{ inputLabel: { shrink: true } }} {...err("date")} />
            <TextField id="f-start" label={t("Starts")} type="time" required value={d.start} onChange={(e) => set("start", e.target.value)} slotProps={{ inputLabel: { shrink: true } }} {...err("start")} />
            <TextField
              id="f-end"
              label={t("Ends")}
              type="time"
              required
              value={d.end}
              onChange={(e) => set("end", e.target.value)}
              slotProps={{ inputLabel: { shrink: true } }}
              {...err("end")}
              helperText={errors.end ? t(errors.end) : (d.end && d.start && d.end < d.start ? t("Ends the next morning.") : " ")}
            />
          </Box>
        </Section>

        <Section title={t("Where")}>
          <TextField id="f-venue_name" label={t("Venue name")} required value={d.venue_name} onChange={(e) => set("venue_name", e.target.value)} slotProps={{ htmlInput: { maxLength: 120 } }} {...err("venue_name")} />
          <TextField id="f-address" label={t("Address")} required value={d.address} onChange={(e) => set("address", e.target.value)} slotProps={{ htmlInput: { maxLength: 200 } }} {...err("address")} />
          <TextField id="f-city" select label={t("City")} required value={d.city} onChange={(e) => set("city", e.target.value as City)} {...err("city")}>
            {CITIES.map((c) => (
              <MenuItem key={c.value} value={c.value}>
                {t(c.label)}
              </MenuItem>
            ))}
          </TextField>
          <Box>
            <Button
              id="f-pin"
              variant="outlined"
              startIcon={finding === "busy" ? <CircularProgress size={18} aria-hidden="true" /> : <Search />}
              onClick={locate}
              disabled={finding === "busy"}
            >
              {d.latitude === null ? t("Find on the map") : t("Find again")}
            </Button>
            {errors.pin ? (
              <Typography role="alert" variant="body2" sx={{ color: color.feedback.error, mt: 1 }}>
                {t(errors.pin)}
              </Typography>
            ) : null}
            {finding === "notfound" ? (
              <Typography role="status" variant="body2" sx={{ mt: 1 }}>
                {t("Couldn’t find that address. Drag the pin to the venue, or tap the map.")}
              </Typography>
            ) : null}
          </Box>
          {pin ? (
            <Box>
              <Box sx={{ height: { xs: 240, sm: 300 }, borderRadius: `${radius.card}px`, overflow: "hidden", border: `1px solid ${color.border.hairline}`, position: "relative", zIndex: 0 }}>
                <PinPicker latitude={pin.latitude} longitude={pin.longitude} onMove={movePin} />
              </Box>
              <Typography variant="body2" sx={{ color: color.text.muted, mt: 1 }}>
                {finding !== "notfound" && t("Not quite right? Drag the pin, or tap the map where the venue is.")}{" "}
                {es ? "Usa las flechas para mover el mapa y pulsa Intro para colocar el marcador en el centro."
                  : "You can also use the arrow keys to pan the map and press Enter to place the pin in the centre."}
              </Typography>
            </Box>
          ) : null}
        </Section>

        <Section title={t("The dancing")}>
          <Box component="fieldset" sx={{ border: 0, p: 0, m: 0 }}>
            <Typography component="legend" id="f-styles" tabIndex={-1} sx={{ fontWeight: 600, mb: 1 }}>
              {t("Dances *")}
            </Typography>
            <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
              {DANCE_STYLES.map((s) => {
                const on = d.styles.includes(s.value);
                return (
                  <Button
                    key={s.value}
                    variant="outlined"
                    aria-pressed={on}
                    onClick={() => set("styles", on ? d.styles.filter((x) => x !== s.value) : [...d.styles, s.value])}
                    sx={{ borderRadius: `${radius.full}px`, px: 2, minHeight: 44, ...(on ? pillOn : null) }}
                  >
                    {t(s.label)}
                  </Button>
                );
              })}
            </Box>
            {errors.styles ? (
              <Typography role="alert" variant="body2" sx={{ color: color.feedback.error, mt: 1 }}>
                {t(errors.styles)}
              </Typography>
            ) : null}
          </Box>
          <TextField select label={t("Level")} value={d.level ?? ""} onChange={(e) => set("level", (e.target.value || null) as NightInput["level"])}>
            <MenuItem value="">{t("Not listed (all levels)")}</MenuItem>
            {DANCE_LEVELS.map((l) => (
              <MenuItem key={l.value} value={l.value}>
                {t(l.label)}
              </MenuItem>
            ))}
          </TextField>
          <TextField label={t("Class before (optional)")} placeholder={t("Beginner class 8pm")} value={d.class_before} onChange={(e) => set("class_before", e.target.value)} slotProps={{ htmlInput: { maxLength: 120 } }} />
          <TextField
            label={t("What it's like (optional)")}
            placeholder={t("Friendly social, mostly Cuban salsa, new dancers welcome, no partner needed.")}
            multiline
            minRows={3}
            value={d.description}
            onChange={(e) => set("description", e.target.value)}
            slotProps={{ htmlInput: { maxLength: 1000 } }}
            helperText={`${d.description.length} / 1000`}
          />
        </Section>

        <Section title={t("Price")}>
          <FormControlLabel control={<Checkbox checked={d.free} onChange={(e) => set("free", e.target.checked)} />} label={t("Free entry")} />
          {!d.free ? (
            <TextField
              id="f-price"
              label={t("Price (£)")}
              inputMode="decimal"
              value={d.price}
              onChange={(e) => set("price", e.target.value)}
              sx={{ maxWidth: 220 }}
              {...err("price")}
            />
          ) : null}
          <TextField label={t("Price note (optional)")} placeholder={t("£4 before 9:30pm")} value={d.price_note} onChange={(e) => set("price_note", e.target.value)} slotProps={{ htmlInput: { maxLength: 120 } }} />
        </Section>

        <Section title={t("Good to know")} hint={t("Optional. Newcomers told us these help them decide.")}>
          {!moreOpen ? (
            <Button variant="outlined" size="small" onClick={() => setMoreOpen(true)} aria-expanded={false} sx={{ alignSelf: "flex-start" }}>
              {t("Add details")}
            </Button>
          ) : (
            <Box sx={{ display: "grid", gap: 2 }}>
              <TextField label={t("Music")} placeholder={t("About 60% bachata, 40% salsa")} value={d.music} onChange={(e) => set("music", e.target.value)} slotProps={{ htmlInput: { maxLength: 120 } }} />
              <FormControl>
                <FormLabel id="f-partner">{t("Do dancers need a partner?")}</FormLabel>
                <RadioGroup row aria-labelledby="f-partner" value={d.partner} onChange={(e) => set("partner", e.target.value as Draft["partner"])}>
                  <FormControlLabel value="no" control={<Radio />} label={t("No partner needed")} />
                  <FormControlLabel value="yes" control={<Radio />} label={t("Bring a partner")} />
                  <FormControlLabel value="" control={<Radio />} label={t("Don’t say")} />
                </RadioGroup>
              </FormControl>
              <Box>
                <FormControlLabel control={<Checkbox checked={d.lgbtq} onChange={(e) => set("lgbtq", e.target.checked)} />} label={t("LGBTQ+ friendly")} />
                <FormControlLabel control={<Checkbox checked={d.switching} onChange={(e) => set("switching", e.target.checked)} />} label={t("Lead or follow, switching welcome")} />
              </Box>
              <TextField label={t("What to wear")} placeholder={t("Comfy clothes and shoes that turn")} value={d.dress} onChange={(e) => set("dress", e.target.value)} slotProps={{ htmlInput: { maxLength: 120 } }} />
              <TextField label={t("Payment")} placeholder={t("Card or cash at the door")} value={d.payment} onChange={(e) => set("payment", e.target.value)} slotProps={{ htmlInput: { maxLength: 120 } }} />
              <TextField label={t("Access")} placeholder={t("Step-free entry, seating around the floor")} value={d.accessibility} onChange={(e) => set("accessibility", e.target.value)} slotProps={{ htmlInput: { maxLength: 120 } }} />
              <TextField label={t("Parking")} placeholder={t("Free street parking after 6.30pm")} value={d.parking} onChange={(e) => set("parking", e.target.value)} slotProps={{ htmlInput: { maxLength: 120 } }} />
            </Box>
          )}
        </Section>

        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1.5, justifyContent: "flex-end", pt: 3 }}>
          <Button variant="outlined" onClick={() => save(false)} disabled={disabled} sx={{ flex: { xs: "1 1 100%", sm: "0 0 auto" } }}>
            {saving === "draft" ? t("Saving…") : published ? t("Unpublish (back to draft)") : t("Save draft")}
          </Button>
          <Button variant="contained" onClick={() => save(true)} disabled={disabled} sx={{ flex: { xs: "1 1 100%", sm: "0 0 auto" } }}>
            {saving === "publish" ? t("Saving…") : published ? t("Save changes") : t("Publish")}
          </Button>
        </Box>
      </Box>
    </ContentPage>
  );
}

function EditLoader({ id }: { id: string }) {
  const { t } = useLanguage();
  const [night, setNight] = useState<OwnNight | null | "missing" | "error">(null);
  useEffect(() => {
    getMyNight(id)
      .then((n) => setNight(n ?? "missing"))
      .catch(() => setNight("error"));
  }, [id]);
  if (night === null)
    return (
      <ContentPage width={760}>
        <Skeleton variant="text" width="40%" height={48} />
        <Skeleton variant="rounded" height={280} sx={{ mt: 3 }} />
      </ContentPage>
    );
  if (night === "missing" || night === "error")
    return (
      <ContentPage width={760}>
        <Alert severity={night === "error" ? "error" : "info"} role="alert">
          {night === "error" ? t("Couldn't load this night. Check your connection and try again.") : t("We can't find this night. It may have been deleted.")}
        </Alert>
        <Button variant="outlined" component={NextLink} href="/my-nights" sx={{ mt: 2 }}>
          {t("Back to your nights")}
        </Button>
      </ContentPage>
    );
  return <Form existing={night} />;
}

/** Organisers only. Dancers who open this address go to their own home. */
export function NightFormView({ id }: { id?: string }) {
  return (
    <SignedInOnly type="organiser" need="onboarded" skeleton="form">
      {({ profile }) => (id ? <EditLoader key={`${profile.id}:${id}`} id={id} /> : <Form key={profile.id} existing={null} />)}
    </SignedInOnly>
  );
}
