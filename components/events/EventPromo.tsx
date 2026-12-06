import "./events.css";
import Link from "next/link";
import EventPoster from "./EventPoster";
import EventRow from "./EventRow";
import Icon from "@/components/ui/Icon";
import type { Dict } from "@/lib/i18n";
import type { ChurchEvent, Locale } from "@/lib/types/content";
import { isMultiDay, longDate, timeOf, whenLabel } from "@/lib/utils/events";

// Section promotionnelle de l'accueil : l'evenement a la une en grand (affiche + infos + actions)
// et les prochains rendez-vous en liste a cote. Disparait s'il n'y a rien a annoncer.
export default function EventPromo({ events, lang, d }: { events: ChurchEvent[]; lang: Locale; d: Dict }) {
  if (!events.length) return null;
  const t = d.events;
  const lead = events.find((e) => e.featured) ?? events[0];
  const next = events.filter((e) => e.id !== lead.id).slice(0, 3);
  const href = `/${lang}/events/${lead.slug}`;
  return (
    <section className="block ev-promo" aria-labelledby="ev-promo-title">
      <div className="container">
        <div className="section-heading">
          <div>
            <p className="eyebrow">{t.homeEyebrow}</p>
            <h2 id="ev-promo-title">{t.homeTitle}</h2>
            <p>{t.homeText}</p>
          </div>
          <Link href={`/${lang}/events`} className="see-all">{t.seeAll} <Icon name="arrowRight" size={16} /></Link>
        </div>
        <div className="ev-promo-grid">
          <article className="ev-feature">
            <Link href={href} className="ev-feature-media" tabIndex={-1} aria-hidden="true">
              <EventPoster e={lead} lang={lang} kindLabel={t.kinds[lead.kind]} demoLabel={d.detail.demoBadge} size="lg" />
            </Link>
            <div className="ev-feature-body">
              <p className="ev-feature-k">{t.featured}</p>
              <h3><Link href={href}>{lead.title}</Link></h3>
              <p className="ev-feature-sum">{lead.summary}</p>
              <ul className="ev-facts">
                <li><Icon name="calendar" size={17} /><span>{isMultiDay(lead) ? whenLabel(lead, lang) : longDate(lead.startsAt, lang)}</span></li>
                <li><Icon name="clock" size={17} /><span>{isMultiDay(lead) ? `${timeOf(lead.startsAt, lang)}` : whenLabel(lead, lang)}</span></li>
                <li><Icon name={lead.venue ? "pin" : "video"} size={17} /><span>{lead.venue ? lead.venue.name : t.online}{lead.venue && lead.liveUrl ? ` · ${t.onsiteOnline}` : ""}</span></li>
              </ul>
              <div className="ev-actions">
                <Link href={href} className="btn">{t.details}</Link>
                <a href={`/${lang}/events/${lead.slug}/calendar`} className="btn ghost" download><Icon name="calendar" size={16} />{t.addToCalendar}</a>
              </div>
            </div>
          </article>
          {next.length > 0 && (
            <div className="ev-next">
              {next.map((e) => <EventRow key={e.id} e={e} lang={lang} d={d} compact />)}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
