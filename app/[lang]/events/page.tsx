import type { Metadata } from "next";
import Link from "next/link";
import PageHero from "@/components/content/PageHero";
import EventPoster from "@/components/events/EventPoster";
import EventRow from "@/components/events/EventRow";
import Icon from "@/components/ui/Icon";
import { contentService } from "@/lib/services";
import { metaLang, pageMetadata, resolveLang, type LangParams } from "@/lib/seo";
import { EVENT_KINDS, type EventKind } from "@/lib/types/content";
import { dateParts, longDate, monthKey, weekdayLong, whenLabel } from "@/lib/utils/events";

export async function generateMetadata({ params }: LangParams): Promise<Metadata> {
  const m = await metaLang(params);
  return m ? pageMetadata(m.lang, "/events", m.d.events.title, m.d.events.metaDescription) : {};
}

// Agenda : rendez-vous reguliers (cultes, priere) puis evenements ponctuels groupes par mois, filtrables par type.
// Rendu a la demande pour n'afficher que des dates a venir.
export default async function EventsPage({ params, searchParams }: LangParams & { searchParams: Promise<{ kind?: string }> }) {
  const { lang, d } = await resolveLang(params);
  const t = d.events;
  const { kind: k } = await searchParams;
  const kind = (EVENT_KINDS as readonly string[]).includes(k ?? "") ? (k as EventKind) : undefined;
  const all = await contentService.listEvents(lang);
  const shown = kind ? all.filter((e) => e.kind === kind) : all;
  const weekly = shown.filter((e) => e.recurrence === "weekly");
  const once = shown.filter((e) => e.recurrence !== "weekly");
  const months = once.reduce<{ key: string; items: typeof once }[]>((acc, e) => {
    const key = monthKey(e.startsAt, lang);
    const last = acc[acc.length - 1];
    if (last?.key === key) last.items.push(e); else acc.push({ key, items: [e] });
    return acc;
  }, []);
  const kinds = EVENT_KINDS.filter((x) => all.some((e) => e.kind === x));
  const href = (x?: EventKind) => `/${lang}/events${x ? `?kind=${x}` : ""}`;

  return (
    <>
      <PageHero variant="quiet" eyebrow={t.eyebrow} title={t.title} intro={t.subtitle} />

      <div className="ev-filter-bar">
        <div className="container">
          <nav className="ev-filters" aria-label={t.filterLabel}>
            <Link href={href()} aria-current={!kind ? "page" : undefined}>{t.filterAll}</Link>
            {kinds.map((x) => <Link key={x} href={href(x)} aria-current={kind === x ? "page" : undefined}>{t.kinds[x]}</Link>)}
          </nav>
        </div>
      </div>

      {!shown.length && (
        <section className="block"><div className="container"><p className="ev-empty"><Icon name="calendar" size={22} />{t.empty}</p></div></section>
      )}

      {weekly.length > 0 && (
        <section className="block ev-weekly-block" aria-labelledby="ev-weekly">
          <div className="container">
            <div className="section-heading"><div><h2 id="ev-weekly">{t.recurringTitle}</h2><p>{t.recurringText}</p></div></div>
            <div className="ev-weekly">
              {weekly.map((e) => {
                const p = dateParts(e.startsAt, lang);
                return (
                  <Link key={e.id} href={`/${lang}/events/${e.slug}`} className={`ev-weekly-card ev-tone-${e.tone % 6}`}>
                    <span className="ev-weekly-top">
                      <span className="ev-kind">{t.kinds[e.kind]}</span>
                      {e.isDemo && <span className="badge demo">{d.detail.demoBadge}</span>}
                    </span>
                    <span className="ev-weekly-day">{t.everyWeekday.replace("{day}", weekdayLong(e.startsAt, lang))}</span>
                    <span className="ev-weekly-title">{e.title}</span>
                    <span className="ev-weekly-time"><Icon name="clock" size={16} />{whenLabel(e, lang)}</span>
                    <span className="ev-weekly-sum">{e.summary}</span>
                    <span className="ev-weekly-next">{t.nextOccurrence} : {p.weekday} {p.day} {p.month}<Icon name="arrowRight" size={16} /></span>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {once.length > 0 && (
        <section className="block ev-agenda" aria-labelledby="ev-upcoming">
          <div className="container ev-agenda-grid">
            <div>
              <div className="section-heading"><div><h2 id="ev-upcoming">{t.upcomingTitle}</h2><p>{t.upcomingText}</p></div></div>
              {months.map((m) => (
                <div key={m.key} className="ev-month">
                  <h3 className="ev-month-title">{m.key}</h3>
                  <div className="ev-list">{m.items.map((e) => <EventRow key={e.id} e={e} lang={lang} d={d} />)}</div>
                </div>
              ))}
              <p className="ev-tz"><Icon name="info" size={15} />{t.timezoneNote}</p>
            </div>
            {(() => {
              const f = once.find((e) => e.featured) ?? once[0];
              return (
                <aside className="ev-side">
                  <Link href={`/${lang}/events/${f.slug}`} className="ev-side-card">
                    <EventPoster e={f} lang={lang} kindLabel={t.kinds[f.kind]} demoLabel={d.detail.demoBadge} />
                    <span className="ev-side-body">
                      <span className="ev-feature-k">{t.featured}</span>
                      <span className="ev-side-title">{f.title}</span>
                      <span className="ev-side-date">{longDate(f.startsAt, lang)}</span>
                      <span className="btn btn-block">{t.details}</span>
                    </span>
                  </Link>
                </aside>
              );
            })()}
          </div>
        </section>
      )}

      <section className="block alt">
        <div className="container cta-inner ev-invite">
          <div><h2>{t.inviteTitle}</h2><p>{t.inviteText}</p></div>
          <Link className="btn" href={`/${lang}/contact`}><Icon name="mail" size={16} />{t.inviteCta}</Link>
        </div>
      </section>
    </>
  );
}
