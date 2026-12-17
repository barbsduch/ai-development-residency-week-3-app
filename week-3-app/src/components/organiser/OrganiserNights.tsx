"use client";

import { useLanguage } from "@/components/Language";

// Organiser home: their own nights (upcoming, drafts, past) with the daily "It's on tonight" tap,
// change or cancel with a note, edit, view as dancers, and delete.
import { useCallback, useEffect, useState } from "react";
import NextLink from "next/link";
import { useSearchParams } from "next/navigation";
import Alert from "@mui/material/Alert";
import { getSupabase } from "@/lib/supabase/client";
import { artwork } from "@/lib/nights/artwork";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import FormControlLabel from "@mui/material/FormControlLabel";
import IconButton from "@mui/material/IconButton";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import Radio from "@mui/material/Radio";
import RadioGroup from "@mui/material/RadioGroup";
import Skeleton from "@mui/material/Skeleton";
import Tab from "@mui/material/Tab";
import Tabs from "@mui/material/Tabs";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import Add from "@mui/icons-material/Add";
import CheckCircle from "@mui/icons-material/CheckCircle";
import MoreVert from "@mui/icons-material/MoreVert";
import PostAdd from "@mui/icons-material/PostAddOutlined";
import { useToast } from "@/components/Toast";
import { StatusBadge } from "@/components/feed/StatusBadge";
import { flyerPhoto } from "@/components/feed/DemoFlyer";
import type { Account } from "@/lib/auth/types";
import { priceLabel, statusInfo, venueDate, whenLabel } from "@/lib/nights/format";
import { confirmTonight, deleteNight, listMyNights, saveError, setNightStatus, type OwnNight } from "@/lib/nights/organiser";
import type { Night } from "@/lib/nights/types";
import { color, radius } from "@/theme/tokens";

type TabKey = "upcoming" | "drafts" | "past";

const isToday = (iso: string) => venueDate(iso) === venueDate(new Date());
const ended = (n: OwnNight) => Date.parse(n.ends_at) <= Date.now();

function Thumb({ n }: { n: OwnNight }) {
  return (
    <Box sx={{ width: { xs: 72, sm: 112 }, aspectRatio: "3 / 2", flexShrink: 0, borderRadius: "10px", overflow: "hidden", bgcolor: color.surface.strong, display: "flex", alignItems: "center", justifyContent: "center", color: color.text.muted }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={artwork(n) ?? flyerPhoto(n)} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    </Box>
  );
}

/**
 * "New since your last visit": the last count each organiser saw is kept on this
 * device only. The first visit just records it, so nothing is ever invented.
 */
function newSinceLastVisit(id: string, total: number): number {
  try {
    const key = `dt-seen-going-${id}`;
    const seen = localStorage.getItem(key);
    localStorage.setItem(key, String(total));
    return seen === null ? 0 : Math.max(0, total - Number(seen));
  } catch {
    return 0;
  }
}

function NightRow({ n, onChanged, onNew }: { n: OwnNight; onChanged: () => Promise<void>; onNew: (id: string, count: number) => void }) {
  const { t, locale } = useLanguage();
  const toast = useToast();
  const [attendance, setAttendance] = useState<number | null>(null);
  const [fresh, setFresh] = useState(0);
  useEffect(() => {
    if (!n.published) return;
    let current = true;
    getSupabase().rpc("attendance_total", { event_id: n.id }).then(({ data }) => {
      if (!current || typeof data !== "number") return;
      setAttendance(data);
      const added = newSinceLastVisit(n.id, data);
      setFresh(added);
      onNew(n.id, added);
    });
    return () => { current = false; };
  }, [n.id, n.published, onNew]);
  const [menu, setMenu] = useState<HTMLElement | null>(null);
  const [dialog, setDialog] = useState<null | "status" | "delete">(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [kind, setKind] = useState<"changed" | "cancelled">("changed");
  const [note, setNote] = useState("");
  const [noteError, setNoteError] = useState<string | null>(null);
  const confirmedToday = n.status === "on" && n.confirmed_at && isToday(n.confirmed_at);
  const canConfirm = n.published && !ended(n) && isToday(n.starts_at) && n.status === "on";

  async function run(fn: () => Promise<void>, done: string) {
    setBusy(true);
    setError(null);
    try {
      await fn();
      toast(done);
      setDialog(null);
      await onChanged();
    } catch (error) {
      setError(saveError(error, locale === "es"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Box component="li" sx={{ listStyle: "none", p: 2, border: `1px solid ${color.border.hairline}`, borderRadius: `${radius.card}px`, bgcolor: color.surface.canvas }}>
      <Box sx={{ display: "flex", gap: 2, alignItems: "flex-start" }}>
        <Thumb n={n} />
        <Box sx={{ minWidth: 0, flex: 1, overflowWrap: "anywhere" }}>
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, mb: 0.75 }}>
            {!n.published ? (
              <Box component="span" sx={{ px: 1.25, py: 0.5, borderRadius: `${radius.full}px`, border: `1px dashed ${color.border.control}`, fontSize: "0.875rem", fontWeight: 600, color: color.text.secondary }}>
                {t("Draft · only you can see it")}
              </Box>
            ) : (
              <StatusBadge night={n as unknown as Night} />
            )}
          </Box>
          <Typography component="h3" sx={{ fontWeight: 600, fontSize: "1.0625rem", overflowWrap: "anywhere" }}>
            {n.name}
          </Typography>
          <Typography variant="body2" sx={{ color: color.text.secondary }}>
            {whenLabel(n as unknown as Night, new Date(), locale)}
          </Typography>
          <Typography variant="body2" sx={{ color: color.text.secondary }}>
            {n.venue_name} · {t(priceLabel(n))}
            {n.published && attendance !== null ? ` · ${attendance} ${t("going")}` : ""}
          </Typography>
          {fresh > 0 ? (
            <Box component="span" sx={{ display: "inline-flex", mt: 0.75, px: 1, py: 0.25, borderRadius: `${radius.full}px`, bgcolor: color.going.bg, color: color.going.text, fontSize: "0.75rem", fontWeight: 700 }}>
              +{fresh} {t("new since your last visit")}
            </Box>
          ) : null}
          {n.status !== "on" && n.status_note ? (
            <Typography variant="body2" sx={{ mt: 0.5, fontWeight: 600 }}>
              {t(statusInfo(n as unknown as Night).label)}: {n.status_note}
            </Typography>
          ) : null}
        </Box>
        <IconButton aria-label={`${t("More for")} ${n.name}`} aria-haspopup="menu" disabled={busy} onClick={(e) => setMenu(e.currentTarget)} sx={{ width: 44, height: 44, mt: -0.5, mr: -1 }}>
          <MoreVert />
        </IconButton>
        <Menu anchorEl={menu} open={!!menu} onClose={() => setMenu(null)} anchorOrigin={{ vertical: "bottom", horizontal: "right" }} transformOrigin={{ vertical: "top", horizontal: "right" }}>
          {n.published && !ended(n) && n.status !== "on" ? (
            <MenuItem
              sx={{ minHeight: 44 }}
              onClick={() => {
                setMenu(null);
                run(() => setNightStatus(n.id, "on", null, n.updated_at), "Back on. Dancers see it as on.");
              }}
            >
              {t("It’s back on")}
            </MenuItem>
          ) : null}
          {n.published && !ended(n) ? (
            <MenuItem
              sx={{ minHeight: 44 }}
              onClick={() => {
                setMenu(null);
                setError(null);
                setKind(n.status === "cancelled" ? "cancelled" : "changed");
                setNote(n.status_note ?? "");
                setNoteError(null);
                setDialog("status");
              }}
            >
              {t("Something changed or cancelled…")}
            </MenuItem>
          ) : null}
          <MenuItem
            sx={{ minHeight: 44, color: color.feedback.error }}
            onClick={() => {
              setMenu(null);
              setError(null);
              setDialog("delete");
            }}
          >
            {t("Delete…")}
          </MenuItem>
        </Menu>
      </Box>

      {error && !dialog ? (
        <Alert severity="error" role="alert" sx={{ mt: 2 }}>
          {t(error)}
        </Alert>
      ) : null}

      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, mt: 2, alignItems: "center" }}>
        {canConfirm ? (
          confirmedToday ? (
            <Box sx={{ display: "inline-flex", alignItems: "center", gap: 0.75, color: color.feedback.success, fontWeight: 600, mr: 1 }}>
              <CheckCircle aria-hidden="true" /> {t("You confirmed it’s on tonight")}
            </Box>
          ) : (
            <Button variant="contained" startIcon={<CheckCircle />} disabled={busy} onClick={() => run(() => confirmTonight(n.id, n.updated_at), "Confirmed. Dancers see “Confirmed today”.")}>
              {t("Yes, it’s on tonight")}
            </Button>
          )
        ) : null}
        <Button variant="outlined" component={NextLink} href={`/my-nights/${n.id}/edit`}>
          {t("Edit")}
        </Button>
        {n.published ? (
          <Button variant="text" component={NextLink} href={`/nights/${n.id}`}>
            {t("View as dancers see it")}
          </Button>
        ) : null}
      </Box>

      {/* Changed or cancelled, with a note dancers will read */}
      <Dialog open={dialog === "status"} onClose={() => !busy && setDialog(null)} fullWidth maxWidth="xs" aria-labelledby={`st-${n.id}`}>
        <DialogTitle id={`st-${n.id}`} component="h2" variant="h2">
          {t("What’s happening?")}
        </DialogTitle>
        <DialogContent>
          {error ? <Alert severity="error" role="alert" sx={{ mb: 2 }}>{t(error)}</Alert> : null}
          <RadioGroup value={kind} onChange={(e) => {
            setKind(e.target.value as "changed" | "cancelled");
            setNoteError(null);
          }} aria-label={t("What's happening")}>
            <FormControlLabel value="changed" control={<Radio />} label={t("Something changed (time, venue, price…)")} />
            <FormControlLabel value="cancelled" control={<Radio />} label={t("It's cancelled")} />
          </RadioGroup>
          <TextField
            label={kind === "changed" ? t("What changed? Dancers will see this") : t("Reason (optional)")}
            placeholder={kind === "changed" ? t("Starts at 9pm instead of 8pm") : t("Venue closed for repairs")}
            value={note}
            onChange={(e) => {
              setNote(e.target.value);
              setNoteError(null);
            }}
            slotProps={{ htmlInput: { maxLength: 200 } }}
            error={!!noteError}
            helperText={noteError ? t(noteError) : " "}
            sx={{ mt: 2 }}
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
          <Button variant="outlined" onClick={() => setDialog(null)} disabled={busy}>
            {t("Back")}
          </Button>
          <Button
            variant="contained"
            disabled={busy}
            onClick={() => {
              if (kind === "changed" && !note.trim()) return setNoteError("Tell dancers what changed.");
              run(() => setNightStatus(n.id, kind, note.trim() || null, n.updated_at), kind === "changed" ? "Saved. Dancers see “Changed”." : "Saved. Dancers see “Cancelled”.");
            }}
          >
            {busy ? t("Saving…") : t("Tell dancers")}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete */}
      <Dialog open={dialog === "delete"} onClose={() => !busy && setDialog(null)} fullWidth maxWidth="xs" aria-labelledby={`del-${n.id}`}>
        <DialogTitle id={`del-${n.id}`} component="h2" variant="h2">
          {t("Delete this night?")}
        </DialogTitle>
        <DialogContent>
          {error ? <Alert severity="error" role="alert" sx={{ mb: 2 }}>{t(error)}</Alert> : null}
          <Typography>
            <strong>{n.name}</strong> {t("will be removed for everyone. This can’t be undone.")}
            {n.published ? t(" If it's only cancelled, use “Something changed or cancelled” instead, so dancers know.") : ""}
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
          <Button variant="outlined" autoFocus onClick={() => setDialog(null)} disabled={busy}>
            {t("Keep it")}
          </Button>
          <Button variant="contained" color="error" disabled={busy} onClick={() => run(() => deleteNight(n.id, n.updated_at), "Night deleted.")}>
            {busy ? t("Deleting…") : t("Delete night")}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

function Empty({ tab }: { tab: TabKey }) {
  const { t } = useLanguage();
  const text = {
    upcoming: { title: "No nights posted yet", body: "Post your first night. Dancers can find it straight away." },
    drafts: { title: "No drafts", body: "Nights you save without publishing show here. Only you can see them." },
    past: { title: "No past nights", body: "Nights that have finished move here." },
  }[tab];
  return (
    <Box sx={{ textAlign: "center", py: 6, px: 3, borderRadius: `${radius.card}px`, bgcolor: color.surface.soft }}>
      <PostAdd aria-hidden="true" sx={{ fontSize: 40, color: color.text.muted }} />
      <Typography variant="h2" sx={{ mt: 1, mb: 1 }}>
        {t(text.title)}
      </Typography>
      <Typography sx={{ color: color.text.secondary, mb: tab === "past" ? 0 : 3, maxWidth: 420, mx: "auto" }}>{t(text.body)}</Typography>
      {tab !== "past" ? (
        <Button variant="contained" startIcon={<Add />} component={NextLink} href="/my-nights/new">
          {t("Post a night")}
        </Button>
      ) : null}
    </Box>
  );
}

export function OrganiserNights({ account }: { account: Account }) {
  const { t } = useLanguage();
  const [nights, setNights] = useState<OwnNight[] | null>(null);
  const [failed, setFailed] = useState(false);
  const selected = useSearchParams().get("tab");
  const tab: TabKey = selected === "drafts" || selected === "past" ? selected : "upcoming";

  const load = useCallback(async () => {
    setFailed(false);
    try {
      setNights(await listMyNights());
    } catch {
      setFailed(true);
    }
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  const [fresh, setFresh] = useState<Record<string, number>>({});
  const onNew = useCallback((id: string, count: number) => setFresh((f) => (f[id] === count ? f : { ...f, [id]: count })), []);
  const freshTotal = Object.values(fresh).reduce((a, b) => a + b, 0);
  const all = nights ?? [];
  const groups: Record<TabKey, OwnNight[]> = {
    upcoming: all.filter((n) => n.published && !ended(n)),
    drafts: all.filter((n) => !n.published && !ended(n)),
    past: all.filter((n) => ended(n)).reverse(),
  };
  const list = groups[tab];
  // Upcoming is split so the organiser sees at a glance what needs a tap today.
  const confirmedToday = (n: OwnNight) => n.status === "on" && !!n.confirmed_at && isToday(n.confirmed_at);
  const toConfirm = groups.upcoming.filter((n) => isToday(n.starts_at) && n.status === "on" && !confirmedToday(n));
  const sections = [
    { key: "confirm", title: "Confirm today", hint: "Tap “Yes, it’s on tonight” so dancers know.", items: toConfirm },
    { key: "confirmed", title: "Confirmed", hint: "Dancers see these as on.", items: groups.upcoming.filter(confirmedToday) },
    { key: "later", title: "Coming up", hint: "You confirm these on the day.", items: groups.upcoming.filter((n) => !toConfirm.includes(n) && !confirmedToday(n)) },
  ].filter((x) => x.items.length > 0);

  return (
    <>
      <Box sx={{ display: "flex", flexWrap: "wrap", alignItems: "flex-start", justifyContent: "space-between", gap: 2, mb: 3 }}>
        <Box>
          <Typography variant="h1" sx={{ fontSize: { xs: "1.5rem", sm: "1.75rem" }, mb: 1 }}>
            {t("Your nights")}
          </Typography>
          <Typography sx={{ color: color.text.secondary, maxWidth: 560 }}>
            {t("Hello")}{account.organiser?.public_name && `, ${account.organiser.public_name}`}. {t("Confirm your night on the day so dancers know it’s on.")}
          </Typography>
          {freshTotal > 0 ? (
            <Typography role="status" sx={{ mt: 1.5, fontWeight: 700, color: color.going.text, bgcolor: color.going.bg, display: "inline-block", px: 1.5, py: 0.5, borderRadius: `${radius.full}px` }}>
              🎉 {freshTotal} {freshTotal === 1 ? t("new dancer going since your last visit") : t("new dancers going since your last visit")}
            </Typography>
          ) : null}
        </Box>
        <Button variant="contained" startIcon={<Add />} component={NextLink} href="/my-nights/new" sx={{ flexShrink: 0 }}>
          {t("Post a night")}
        </Button>
      </Box>

      <Tabs
        value={tab}
        onChange={(_, v: TabKey) => window.history.replaceState(null, "", v === "upcoming" ? "/my-nights" : `/my-nights?tab=${v}`)}
        aria-label={t("Your nights")}
        variant="scrollable"
        scrollButtons={false}
        sx={{
          mb: 3,
          borderBottom: `1px solid ${color.border.hairline}`,
          "& .MuiTab-root": { textTransform: "none", fontSize: "1rem", minHeight: 48, color: color.text.secondary },
          "& .Mui-selected": { color: `${color.text.primary} !important`, fontWeight: 600 },
          "& .MuiTabs-indicator": { bgcolor: color.text.primary, height: 3 },
        }}
      >
        <Tab
          value="upcoming"
          id="otab-upcoming"
          aria-controls="opanel"
          label={
            <Box component="span" sx={{ display: "inline-flex", alignItems: "center", gap: 1 }}>
              {nights ? `${t("Upcoming")} (${groups.upcoming.length})` : t("Upcoming")}
              {toConfirm.length > 0 ? (
                <Box component="span" sx={{ px: 1, py: 0.125, borderRadius: `${radius.full}px`, bgcolor: color.selected.bg, color: color.selected.text, fontSize: "0.75rem", fontWeight: 700 }}>
                  {toConfirm.length} {t("to confirm")}
                </Box>
              ) : null}
            </Box>
          }
        />
        <Tab value="drafts" id="otab-drafts" aria-controls="opanel" label={nights ? `${t("Drafts")} (${groups.drafts.length})` : t("Drafts")} />
        <Tab value="past" id="otab-past" aria-controls="opanel" label={nights ? `${t("Past")} (${groups.past.length})` : t("Past")} />
      </Tabs>

      <Box role="tabpanel" id="opanel" aria-labelledby={`otab-${tab}`}>
        {failed ? (
          <Alert severity="error" role="alert" action={<Button color="inherit" onClick={load}>{t("Try again")}</Button>}>
            {t("Couldn’t load your nights. Check your connection and try again.")}
          </Alert>
        ) : !nights ? (
          <Box sx={{ display: "grid", gap: 2 }}>
            <Skeleton variant="rounded" height={160} />
            <Skeleton variant="rounded" height={160} />
          </Box>
        ) : list.length === 0 ? (
          <Empty tab={tab} />
        ) : (
          tab === "upcoming" ? (
            <Box sx={{ display: "grid", gap: 4 }}>
              {sections.map((sec) => (
                <Box component="section" key={sec.key} aria-labelledby={`sec-${sec.key}`}>
                  <Box sx={{ display: "flex", alignItems: "baseline", gap: 1, flexWrap: "wrap", mb: 1.5 }}>
                    <Typography variant="h2" id={`sec-${sec.key}`} sx={{ fontSize: "1.125rem", fontWeight: 700 }}>
                      {t(sec.title)} ({sec.items.length})
                    </Typography>
                    <Typography variant="body2" sx={{ color: color.text.secondary }}>{t(sec.hint)}</Typography>
                  </Box>
                  <Box component="ul" sx={{ p: 0, m: 0, display: "grid", gap: 2, gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" } }}>
                    {sec.items.map((n) => (
                      <NightRow key={n.id} n={n} onChanged={load} onNew={onNew} />
                    ))}
                  </Box>
                </Box>
              ))}
            </Box>
          ) : (
          <Box component="ul" sx={{ p: 0, m: 0, display: "grid", gap: 2, gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" } }}>
            {list.map((n) => (
              <NightRow key={n.id} n={n} onChanged={load} onNew={onNew} />
            ))}
          </Box>
          )
        )}
      </Box>
    </>
  );
}
