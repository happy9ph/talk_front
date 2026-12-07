import "./events.css";
import Link from "next/link";
import EventDate from "./EventDate";
import Icon from "@/components/ui/Icon";
import type { Dict } from "@/lib/i18n";
import type { ChurchEvent, Locale } from "@/lib/types/content";
import { longDate, whenLabel } from "@/lib/utils/events";

/** Ligne d'agenda : pastille de date, type, titre, horaire et lieu. Toute la ligne est cliquable. */
export default function EventRow({ e, lang, d, compact }: { e: ChurchEvent; lang: Locale; d: Dict; compact?: boolean }) {
  const t = d.events;
  const place = e.venue ? (e.liveUrl ? t.onsiteOnline : e.venue.name) : t.online;
  return (
    <Link href={`/${lang}/events/${e.slug}`} className={`ev-row${compact ? " is-compact" : ""}`}>
      <EventDate iso={e.startsAt} lang={lang} tone={e.tone} />
      <span className="ev-row-body">
        <span className="ev-row-meta">
          <span className="ev-kind-txt">{t.kinds[e.kind]}</span>
          {e.recurrence === "weekly" && <span className="ev-pill"><Icon name="repeat" size={12} />{t.weekly}</span>}
          {e.isDemo && <span className="badge demo">{d.detail.demoBadge}</span>}
        </span>
        <span className="ev-row-title">{e.title}</span>
        <span className="ev-row-info">
          <span><Icon name="clock" size={15} /><span className="sr-only">{longDate(e.startsAt, lang)}, </span>{whenLabel(e, lang)}</span>
          <span><Icon name={e.venue ? "pin" : "video"} size={15} />{place}</span>
        </span>
        {!compact && <span className="ev-row-sum">{e.summary}</span>}
      </span>
      <span className="ev-row-go" aria-hidden="true"><Icon name="arrowRight" size={18} /></span>
    </Link>
  );
}
