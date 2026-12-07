import "./events.css";
import type { ChurchEvent, Locale } from "@/lib/types/content";
import { dateParts, isMultiDay } from "@/lib/utils/events";

// Affiche d'un evenement. Avec une image fournie : photo assombrie + pastille de date.
// Sans image : affiche typographique (grand quantieme, mois, type) dans la couleur de l'evenement, jamais une case vide.
export default function EventPoster({ e, lang, kindLabel, demoLabel, size = "md", priority }: {
  e: ChurchEvent; lang: Locale; kindLabel: string; demoLabel: string; size?: "sm" | "md" | "lg"; priority?: boolean;
}) {
  const p = dateParts(e.startsAt, lang);
  const multi = isMultiDay(e);
  const end = multi ? dateParts(e.endsAt, lang) : null;
  // Sur plusieurs jours : « 16–18 janv » (ou « 30 déc – 1 janv » si le mois change).
  const day = end ? (end.month === p.month ? `${p.day}–${end.day}` : p.day) : p.day;
  const month = end && end.month !== p.month ? `${p.month} – ${end.day} ${end.month}` : p.month;
  return (
    <div className={`ev-poster ev-tone-${e.tone % 6} ev-${size}${e.image ? " has-img" : ""}`}>
      {e.image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={e.image} alt="" loading={priority ? "eager" : "lazy"} decoding="async" />
      ) : (
        <span className={`ev-art${multi ? " is-range" : ""}`} aria-hidden="true">
          <span className="ev-art-wd">{p.weekday}</span>
          <span className="ev-art-day">{day}</span>
          <span className="ev-art-month">{month}</span>
        </span>
      )}
      <span className="ev-poster-top">
        <span className="ev-kind">{kindLabel}</span>
        {e.isDemo && <span className="badge demo">{demoLabel}</span>}
      </span>
      {e.image && (
        <span className="ev-chip" aria-hidden="true"><b>{p.day}</b><small>{p.month}</small></span>
      )}
    </div>
  );
}
