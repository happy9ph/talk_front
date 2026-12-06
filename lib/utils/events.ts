// Mise en forme des evenements : dates dans le fuseau de l'eglise, liens « ajouter au calendrier ».
import { EVENT_TIMEZONE } from "@/lib/config";
import type { ChurchEvent, Locale } from "@/lib/types/content";

const INTL: Record<Locale, string> = { fr: "fr-FR", en: "en-GB", sw: "sw-TZ", ny: "ny-MW" };
const fmt = (iso: string, l: Locale, o: Intl.DateTimeFormatOptions) => {
  try { return new Intl.DateTimeFormat(INTL[l], { timeZone: EVENT_TIMEZONE, ...o }).format(new Date(iso)); }
  catch { return new Intl.DateTimeFormat("en-GB", { timeZone: EVENT_TIMEZONE, ...o }).format(new Date(iso)); }
};

/** Pastille de date d'une affiche : jour du mois, mois abrege, jour de la semaine. */
export const dateParts = (iso: string, l: Locale) => ({
  day: fmt(iso, l, { day: "numeric" }),
  month: fmt(iso, l, { month: "short" }).replace(".", ""),
  weekday: fmt(iso, l, { weekday: "short" }).replace(".", ""),
});
export const longDate = (iso: string, l: Locale) => fmt(iso, l, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
export const shortDate = (iso: string, l: Locale) => fmt(iso, l, { weekday: "short", day: "numeric", month: "short" });
export const weekdayLong = (iso: string, l: Locale) => fmt(iso, l, { weekday: "long" });
export const timeOf = (iso: string, l: Locale) => fmt(iso, l, { hour: "2-digit", minute: "2-digit" });
export const monthKey = (iso: string, l: Locale) => fmt(iso, l, { month: "long", year: "numeric" });

const dayKey = (iso: string) => new Intl.DateTimeFormat("en-CA", { timeZone: EVENT_TIMEZONE }).format(new Date(iso));
export const isMultiDay = (e: Pick<ChurchEvent, "startsAt" | "endsAt">) => dayKey(e.startsAt) !== dayKey(e.endsAt);

/** « 10:00 – 12:30 » ou, sur plusieurs jours, « ven. 12 déc. – dim. 14 déc. ». */
export const whenLabel = (e: ChurchEvent, l: Locale) =>
  isMultiDay(e) ? `${shortDate(e.startsAt, l)} – ${shortDate(e.endsAt, l)}` : `${timeOf(e.startsAt, l)} – ${timeOf(e.endsAt, l)}`;

/** Nombre de jours calendaires (fuseau de l'eglise) entre maintenant et le debut. */
export const daysUntil = (iso: string, now = new Date()) =>
  Math.round((Date.parse(dayKey(iso)) - Date.parse(dayKey(now.toISOString()))) / 86_400_000);

const icsDate = (iso: string) => new Date(iso).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
const icsText = (s: string) => s.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/([,;])/g, "\\$1");
export const eventPlace = (e: ChurchEvent) => (e.venue ? [e.venue.name, e.venue.address, e.venue.city].filter(Boolean).join(", ") : e.liveUrl ?? "");

/** Lien Google Agenda pre-rempli. */
export const googleCalendarUrl = (e: ChurchEvent, pageUrl: string) => {
  const q = new URLSearchParams({
    action: "TEMPLATE", text: e.title, dates: `${icsDate(e.startsAt)}/${icsDate(e.endsAt)}`,
    details: `${e.summary}\n\n${pageUrl}`, location: eventPlace(e), ctz: EVENT_TIMEZONE,
  });
  return `https://calendar.google.com/calendar/render?${q}`;
};

/** Pliage RFC 5545 : lignes de 75 octets au plus, suite precedee d'un espace. */
const fold = (line: string) => {
  const out: string[] = []; let cur = "", size = 0;
  for (const ch of line) {
    const n = new TextEncoder().encode(ch).length;
    if (size + n > (out.length ? 74 : 75)) { out.push(cur); cur = ""; size = 0; }
    cur += ch; size += n;
  }
  return [...out, cur].join("\r\n ");
};

/** Fichier iCalendar (Apple Calendrier, Outlook...). Les rendez-vous hebdomadaires sont exportes comme serie. */
export const icsFile = (e: ChurchEvent, pageUrl: string) => [
  "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Talk The Talk//Events//FR", "CALSCALE:GREGORIAN", "METHOD:PUBLISH",
  "BEGIN:VEVENT",
  `UID:${e.id}@talkthetalk`, `DTSTAMP:${icsDate(new Date().toISOString())}`,
  `DTSTART:${icsDate(e.startsAt)}`, `DTEND:${icsDate(e.endsAt)}`,
  ...(e.recurrence === "weekly" ? ["RRULE:FREQ=WEEKLY"] : []),
  `SUMMARY:${icsText(e.title)}`, `DESCRIPTION:${icsText(`${e.summary}\n\n${pageUrl}`)}`,
  `LOCATION:${icsText(eventPlace(e))}`, `URL:${pageUrl}`,
  "END:VEVENT", "END:VCALENDAR",
].map(fold).join("\r\n");

/** Plateforme d'un lien de direct, pour le libelle du bouton (« Suivre en direct sur TikTok »). */
export const livePlatform = (url: string): string | null => {
  const host = (() => { try { return new URL(url).hostname.replace(/^www\./, ""); } catch { return ""; } })();
  return ({ "tiktok.com": "TikTok", "youtube.com": "YouTube", "youtu.be": "YouTube", "facebook.com": "Facebook", "instagram.com": "Instagram" } as Record<string, string>)[host] ?? null;
};
