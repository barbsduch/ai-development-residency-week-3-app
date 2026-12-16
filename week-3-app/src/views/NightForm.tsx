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
import { CITY_CENTRES } from "@/lib/nights/format";
import { createNight, findAddress, getMyNight, updateNight, uploadNightImage, type NightInput, type OwnNight } from "@/lib/nights/organiser";
import { CITIES, DANCE_LEVELS, DANCE_STYLES } from "@/lib/options";
import { color, radius } from "@/theme/tokens";

const PinPicker = dynamic(() => import("@/components/organiser/PinPicker"), {
  ssr: false,
  loading: () => <Skeleton variant="rectangular" sx={{ width: "100%", height: "100%" }} />,
});

// ---------- date and time helpers (the organiser's own clock) ----------
const pad = (n: number) => String(n).padStart(2, "0");
const toDate = (iso: string) => {
  const d = new Date(iso);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};
const toTime = (iso: string) => {
  const d = new Date(iso);
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
};
function combine(date: string, time: string, nextDay = false) {
  const [y, m, d] = date.split("-").map(Number);
  const [h, min] = time.split(":").map(Number);
  return new Date(y, m - 1, d + (nextDay ? 1 : 0), h, min).toISOString();
}

interface Draft {
  image_url: string | null;
  source_url: string;
  name: string;
  date: string;
  start: string;
  end: string;
  venue_name: string;
  address: string;
  city: City | "";
  latitude: number | null;
  longitude: number | null;
  styles: NightInput["styles"];
  level: NightInput["level"];
  class_before: string;
  description: string;
  free: boolean;
  price: string;
  price_note: string;
}

const EMPTY: Draft = {
  image_url: null,
  source_url: "",
  name: "",
  date: "",
  start: "21:00",
  end: "01:00",
  venue_name: "",
  address: "",
  city: "",
  latitude: null,
  longitude: null,
  styles: [],
  level: null,
  class_before: "",
  description: "",
  free: false,
  price: "",
  price_note: "",
};

function fromNight(n: OwnNight): Draft {
  return {
    image_url: n.image_url,
    source_url: n.source_url ?? "",
    name: n.name,
    date: toDate(n.starts_at),
    start: toTime(n.starts_at),
    end: toTime(n.ends_at),
    venue_name: n.venue_name,
    address: n.address,
    city: n.city,
    latitude: n.latitude,
    longitude: n.longitude,
    styles: n.styles,
    level: n.level,
    class_before: n.class_before ?? "",
    description: n.description ?? "",
    free: n.price_pence === 0,
    price: n.price_pence ? (n.price_pence / 100).toFixed(2).replace(/\.00$/, "") : "",
    price_note: n.price_note ?? "",
  };
}

type Errors = Partial<Record<"name" | "date" | "start" | "end" | "venue_name" | "address" | "city" | "pin" | "styles" | "price" | "source_url", string>>;

function validate(d: Draft): Errors {
  const e: Errors = {};
  if (!d.name.trim()) e.name = "Enter the name of the night.";
  if (!d.date) e.date = "Choose the date.";
  else if (new Date(`${d.date}T23:59`) < new Date(new Date().toDateString())) e.date = "Choose today or a later date.";
  if (!d.start) e.start = "Enter the start time.";
  if (!d.end) e.end = "Enter the end time.";
  if (!d.venue_name.trim()) e.venue_name = "Enter the venue name.";
  if (!d.address.trim()) e.address = "Enter the address.";
  if (!d.city) e.city = "Choose the city.";
  if (d.latitude === null) e.pin = "Find the address on the map, so dancers can see where it is.";
  if (d.styles.length === 0) e.styles = "Pick at least one dance.";
  if (!d.free) {
    const p = Number(d.price);
    if (!d.price || Number.isNaN(p) || p < 0) e.price = "Enter the price in pounds, for example 6 or 6.50. Or tick “Free entry”.";
  }
  if (d.source_url && !/^https?:\/\/\S+\.\S+/.test(d.source_url.trim())) e.source_url = "Enter a full link starting with https://";
  return e;
}

function toInput(d: Draft): NightInput {
  const nextDay = d.end <= d.start; // e.g. 21:00 to 01:00
  return {
    name: d.name.trim(),
    starts_at: combine(d.date, d.start),
    ends_at: combine(d.date, d.end, nextDay),
    venue_name: d.venue_name.trim(),
    address: d.address.trim(),
    city: d.city as City,
    latitude: Number(d.latitude!.toFixed(6)),
    longitude: Number(d.longitude!.toFixed(6)),
    price_pence: d.free ? 0 : Math.round(Number(d.price) * 100),
    price_note: d.price_note.trim() || null,
    styles: d.styles,
    level: d.level,
    class_before: d.class_before.trim() || null,
    description: d.description.trim() || null,
    image_url: d.image_url,
    source_url: d.source_url.trim() || null,
  };
}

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
  const { t } = useLanguage();
  const router = useRouter();
  const toast = useToast();
  const [d, setD] = useState<Draft>(existing ? fromNight(existing) : EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [saving, setSaving] = useState<null | "draft" | "publish">(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [finding, setFinding] = useState<"idle" | "busy" | "notfound">("idle");
  const fileRef = useRef<HTMLInputElement>(null);
  const alertRef = useRef<HTMLDivElement>(null);
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((x) => ({ ...x, [k]: v }));
  const published = existing?.published ?? false;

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
    const q = [d.venue_name, d.address, d.city && d.city !== "other" ? CITIES.find((c) => c.value === d.city)?.label : ""].filter(Boolean).join(", ");
    if (!d.address.trim()) return setErrors((x) => ({ ...x, address: "Enter the address first." }));
    setFinding("busy");
    try {
      const hit = (await findAddress(q)) ?? (await findAddress(d.address));
      if (hit) {
        setD((x) => ({ ...x, latitude: hit.latitude, longitude: hit.longitude }));
        setErrors((x) => ({ ...x, pin: undefined }));
        setFinding("idle");
      } else {
        // Not found: drop the pin in the city centre so they can drag it.
        const c = d.city && d.city !== "other" ? CITY_CENTRES[d.city] : CITY_CENTRES.edinburgh;
        setD((x) => ({ ...x, latitude: c.latitude, longitude: c.longitude }));
        setFinding("notfound");
      }
    } catch {
      setFinding("notfound");
    }
  }

  async function save(publish: boolean) {
    const e = validate(d);
    setErrors(e);
    setFormError(null);
    const first = Object.keys(e)[0];
    if (first) {
      document.getElementById(`f-${first}`)?.focus();
      return;
    }
    setSaving(publish ? "publish" : "draft");
    try {
      const input = toInput(d);
      if (existing) {
        await updateNight(existing.id, { ...input, published: publish });
        toast(publish ? (published ? "Changes saved." : "Published. Dancers can see it now.") : "Saved as a draft.");
      } else {
        await createNight(input, publish);
        toast(publish ? "Published. Dancers can see it now." : "Saved as a draft. Only you can see it.");
      }
      router.push("/my-nights");
    } catch {
      setSaving(null);
      setFormError("Couldn't save. Check your connection and try again.");
      setTimeout(() => alertRef.current?.focus(), 0);
    }
  }

  const err = (k: keyof Errors) => ({ error: !!errors[k], helperText: errors[k] });

  return (
    <ContentPage width={760}>
      <Button variant="text" component={NextLink} href="/my-nights" startIcon={<ArrowBack />} sx={{ ml: -1.5, mb: 1 }}>
        {t("Your nights")}
      </Button>
      <Typography variant="h1" sx={{ fontSize: { xs: "1.5rem", sm: "1.75rem" }, mb: 1 }}>
        {existing ? "Edit night" : t("Post a night")}
      </Typography>
      <Typography sx={{ color: color.text.secondary }}>
        {existing
          ? published
            ? "This night is live. Changes show to dancers as soon as you save."
            : "This night is a draft. Only you can see it until you publish."
          : "Fill in what dancers need to decide. You can save a draft and publish later."}
      </Typography>

      {formError ? (
        <Box sx={{ mt: 3 }}>
          <FormAlert ref={alertRef}>{formError}</FormAlert>
        </Box>
      ) : null}

      <Box component="form" noValidate onSubmit={(e) => e.preventDefault()}>
        <Section title={t("Photo")} hint="A photo of the night or the venue. Dancers judge the vibe from it.">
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
              <img src={d.image_url} alt="Your night's photo" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            ) : uploading ? (
              <CircularProgress aria-label="Uploading photo" />
            ) : (
              <Box sx={{ textAlign: "center", color: color.text.muted, p: 2 }}>
                <AddPhotoAlternate sx={{ fontSize: 40 }} aria-hidden="true" />
                <Typography variant="body2">No photo yet. Nights without one show a plain placeholder.</Typography>
              </Box>
            )}
          </Box>
          <input ref={fileRef} id="f-photo" type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => pickPhoto(e.target.files?.[0])} />
          <Box sx={{ display: "flex", gap: 1.5, flexWrap: "wrap" }}>
            <Button variant="outlined" startIcon={<AddPhotoAlternate />} onClick={() => fileRef.current?.click()} disabled={uploading}>
              {d.image_url ? "Change photo" : "Add a photo"}
            </Button>
            {d.image_url ? (
              <Button variant="text" startIcon={<DeleteOutline />} onClick={() => set("image_url", null)}>
                {t("Remove photo")}
              </Button>
            ) : null}
          </Box>
          <Typography variant="body2" sx={{ color: color.text.muted, mt: -1 }}>
            JPG, PNG or WebP, up to 5 MB.
          </Typography>
          {photoError ? (
            <Alert severity="error" role="alert">
              {photoError}
            </Alert>
          ) : null}
        </Section>

        <Section title={t("Your post")} hint="Link to where you already posted this night, for example on Instagram or Facebook.">
          <TextField
            id="f-source_url"
            label={t("Link to your post (optional)")}
            placeholder="https://instagram.com/p/…"
            value={d.source_url}
            onChange={(e) => set("source_url", e.target.value)}
            inputMode="url"
            {...err("source_url")}
          />
          <Alert severity="info" variant="outlined">
            Filling in the details from your link is coming soon. For now, add them below.
          </Alert>
        </Section>

        <Section title={t("The basics")}>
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
              helperText={errors.end ?? (d.end && d.start && d.end <= d.start ? "Ends the next morning." : " ")}
            />
          </Box>
        </Section>

        <Section title={t("Where")}>
          <TextField id="f-venue_name" label={t("Venue name")} required value={d.venue_name} onChange={(e) => set("venue_name", e.target.value)} slotProps={{ htmlInput: { maxLength: 120 } }} {...err("venue_name")} />
          <TextField id="f-address" label={t("Address")} required value={d.address} onChange={(e) => set("address", e.target.value)} slotProps={{ htmlInput: { maxLength: 200 } }} {...err("address")} />
          <TextField id="f-city" select label={t("City")} required value={d.city} onChange={(e) => set("city", e.target.value as City)} {...err("city")}>
            {CITIES.map((c) => (
              <MenuItem key={c.value} value={c.value}>
                {c.label}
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
              {d.latitude === null ? "Find on the map" : "Find again"}
            </Button>
            {errors.pin ? (
              <Typography role="alert" variant="body2" sx={{ color: color.feedback.error, mt: 1 }}>
                {errors.pin}
              </Typography>
            ) : null}
            {finding === "notfound" ? (
              <Typography role="status" variant="body2" sx={{ mt: 1 }}>
                Couldn&rsquo;t find that address. Drag the pin to the venue, or tap the map.
              </Typography>
            ) : null}
          </Box>
          {d.latitude !== null && d.longitude !== null ? (
            <Box>
              <Box sx={{ height: { xs: 240, sm: 300 }, borderRadius: `${radius.card}px`, overflow: "hidden", border: `1px solid ${color.border.hairline}`, position: "relative", zIndex: 0 }}>
                <PinPicker latitude={d.latitude} longitude={d.longitude} onMove={(lat, lng) => setD((x) => ({ ...x, latitude: lat, longitude: lng }))} />
              </Box>
              <Typography variant="body2" sx={{ color: color.text.muted, mt: 1 }}>
                Not quite right? Drag the pin, or tap the map where the venue is.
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
                    {s.label}
                  </Button>
                );
              })}
            </Box>
            {errors.styles ? (
              <Typography role="alert" variant="body2" sx={{ color: color.feedback.error, mt: 1 }}>
                {errors.styles}
              </Typography>
            ) : null}
          </Box>
          <TextField select label={t("Level")} value={d.level ?? ""} onChange={(e) => set("level", (e.target.value || null) as NightInput["level"])}>
            <MenuItem value="">{t("Not listed (all levels)")}</MenuItem>
            {DANCE_LEVELS.map((l) => (
              <MenuItem key={l.value} value={l.value}>
                {l.label}
              </MenuItem>
            ))}
          </TextField>
          <TextField label={t("Class before (optional)")} placeholder="Beginner class 8pm" value={d.class_before} onChange={(e) => set("class_before", e.target.value)} slotProps={{ htmlInput: { maxLength: 120 } }} />
          <TextField
            label={t("What it's like (optional)")}
            placeholder="Friendly social, mostly Cuban salsa, new dancers welcome, no partner needed."
            multiline
            minRows={3}
            value={d.description}
            onChange={(e) => set("description", e.target.value)}
            slotProps={{ htmlInput: { maxLength: 1000 } }}
            helperText={`${d.description.length} of 1000 characters`}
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
              onChange={(e) => set("price", e.target.value.replace(/[^0-9.]/g, ""))}
              sx={{ maxWidth: 220 }}
              {...err("price")}
            />
          ) : null}
          <TextField label={t("Price note (optional)")} placeholder="£4 before 9:30pm" value={d.price_note} onChange={(e) => set("price_note", e.target.value)} slotProps={{ htmlInput: { maxLength: 120 } }} />
        </Section>

        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1.5, justifyContent: "flex-end", pt: 3 }}>
          {!published ? (
            <Button variant="outlined" onClick={() => save(false)} disabled={!!saving || uploading} sx={{ flex: { xs: "1 1 100%", sm: "0 0 auto" } }}>
              {saving === "draft" ? t("Saving…") : t("Save draft")}
            </Button>
          ) : (
            <Button variant="outlined" onClick={() => save(false)} disabled={!!saving || uploading} sx={{ flex: { xs: "1 1 100%", sm: "0 0 auto" } }}>
              {saving === "draft" ? t("Saving…") : "Unpublish (back to draft)"}
            </Button>
          )}
          <Button variant="contained" onClick={() => save(true)} disabled={!!saving || uploading} sx={{ flex: { xs: "1 1 100%", sm: "0 0 auto" } }}>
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
          {night === "error" ? "Couldn't load this night. Check your connection and try again." : "We can't find this night. It may have been deleted."}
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
      {() => (id ? <EditLoader id={id} /> : <Form existing={null} />)}
    </SignedInOnly>
  );
}
