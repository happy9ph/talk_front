import type { Locale } from "@/lib/types/content";

export function formatDuration(s?: number): string {
  if (!s) return "";
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
  const mm = String(m).padStart(h ? 2 : 1, "0"), ss = String(sec).padStart(2, "0");
  return h ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

/** Duree lisible : 1h 05 min, 12 min. */
export function formatDurationLong(s?: number): string {
  if (!s) return "";
  const h = Math.floor(s / 3600), m = Math.round((s % 3600) / 60);
  return h ? `${h} h ${String(m).padStart(2, "0")}` : `${Math.max(1, m)} min`;
}

// Nyanja : "ny-MW" ; les navigateurs sans donnees nyanja retombent sur l'anglais.
// Kiswahili : Intl gere "sw" ; la locale "sw-TZ" donne des noms de mois en Kiswahili sur les navigateurs recents.
const INTL: Record<Locale, string> = { fr: "fr-FR", en: "en-GB", sw: "sw-TZ", ny: "ny-MW" };
export function formatDate(iso: string, locale: Locale, style: "medium" | "long" = "medium"): string {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString(INTL[locale], { dateStyle: style, timeZone: "UTC" });
}

/** Duree ISO 8601 pour schema.org : 3725 -> PT1H2M5S */
export function isoDuration(s?: number): string | undefined {
  if (!s || s < 0) return undefined;
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
  return `PT${h ? `${h}H` : ""}${m ? `${m}M` : ""}${sec || (!h && !m) ? `${sec}S` : ""}`;
}
