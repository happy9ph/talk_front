import type { Locale } from "@/lib/types/content";
import { dateParts } from "@/lib/utils/events";

/** Pastille calendrier : jour de la semaine, quantieme, mois. */
export default function EventDate({ iso, lang, tone }: { iso: string; lang: Locale; tone?: number }) {
  const p = dateParts(iso, lang);
  return (
    <span className={`ev-date${tone !== undefined ? ` ev-tone-${tone % 6}` : ""}`} aria-hidden="true">
      <small>{p.weekday}</small><b>{p.day}</b><small>{p.month}</small>
    </span>
  );
}
