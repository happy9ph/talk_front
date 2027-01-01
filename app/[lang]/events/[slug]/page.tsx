import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import EventPoster from "@/components/events/EventPoster";
import EventRow from "@/components/events/EventRow";
import ClipPlayer from "@/components/media/ClipPlayer";
import ShareButton from "@/components/media/ShareButton";
import JsonLd from "@/components/seo/JsonLd";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Icon from "@/components/ui/Icon";
import { APP_NAME, SITE_URL } from "@/lib/config";
import { contentService } from "@/lib/services";
import { metaLang, pageMetadata, resolveLang } from "@/lib/seo";
import { googleCalendarUrl, isMultiDay, livePlatform, longDate, whenLabel } from "@/lib/utils/events";

type Params = { params: Promise<{ lang: string; slug: string }> };

// Dates calculees a la volee pour les rendez-vous reguliers : page regeneree toutes les heures.
export const revalidate = 3600;
export async function generateStaticParams() {
  return (await contentService.listEventSlugs()).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const m = await metaLang(params);
  if (!m) return {};
  const { slug } = await params;
  const e = await contentService.getEvent(m.lang, slug);
  return e ? pageMetadata(m.lang, `/events/${slug}`, e.title, e.summary, { kicker: m.d.events.kinds[e.kind] }) : {};
}

export default async function EventPage({ params }: Params) {
  const { lang, d } = await resolveLang(params);
  const { slug } = await params;
  const e = await contentService.getEvent(lang, slug);
  if (!e) notFound();
  const t = d.events;
  const video = (await contentService.listNews()).find((n) => n.eventId === e.id);
  const others = (await contentService.listEvents(lang)).filter((x) => x.id !== e.id).slice(0, 3);
  const pageUrl = `${SITE_URL}/${lang}/events/${e.slug}`;
  const online = e.liveUrl ? { "@type": "VirtualLocation", url: e.liveUrl } : null;
  const place = e.venue ? { "@type": "Place", name: e.venue.name, address: { "@type": "PostalAddress", ...(e.venue.address ? { streetAddress: e.venue.address } : {}), addressLocality: e.venue.city ?? undefined, addressCountry: "ZM" } } : null;
  const jsonLd = {
    "@context": "https://schema.org", "@type": "Event", name: e.title, description: e.summary, url: pageUrl,
    startDate: e.startsAt, endDate: e.endsAt, eventStatus: "https://schema.org/EventScheduled", inLanguage: lang,
    eventAttendanceMode: `https://schema.org/${place && online ? "Mixed" : place ? "Offline" : "Online"}EventAttendanceMode`,
    location: [place, online].filter(Boolean), ...(e.image ? { image: [new URL(e.image, SITE_URL).href] } : {}),
    organizer: { "@type": "Organization", name: APP_NAME, url: SITE_URL },
    ...(e.kind !== "event" ? { isAccessibleForFree: !e.registerUrl } : {}),
  };
  const when = isMultiDay(e) ? whenLabel(e, lang) : `${longDate(e.startsAt, lang)}`;

  return (
    <>
      <JsonLd data={jsonLd} />
      <section className="ev-hero">
        <div className="container">
          <Breadcrumbs label={d.a11y.breadcrumb} items={[{ href: `/${lang}`, label: d.nav.home }, { href: `/${lang}/events`, label: t.title }, { label: e.title }]} />
          <div className="ev-hero-grid">
            <div className="ev-hero-text">
              <p className="ev-hero-meta">
                <span className="ev-kind-txt">{t.kinds[e.kind]}</span>
                {e.recurrence === "weekly" && <span className="ev-pill">{t.weekly}</span>}
              </p>
              <h1>{e.title}</h1>
              <p className="lede">{e.summary}</p>
              <ul className="ev-facts lg">
                <li><Icon name="calendar" size={19} /><span><small>{t.when}</small>{when}{!isMultiDay(e) && <> · {whenLabel(e, lang)}</>}</span></li>
                <li><Icon name="pin" size={19} /><span><small>{t.where}</small>{e.venue ? <>{e.venue.name}<em>{[e.venue.address, e.venue.city].filter(Boolean).join(", ") || t.venueTbc}</em></> : t.online}</span></li>
                {e.kind !== "event" && <li><Icon name="users" size={19} /><span><small>{t.join}</small>{e.venue && e.liveUrl ? t.onsiteOnline : e.venue ? t.free : t.online}</span></li>}
              </ul>
              <div className="ev-actions">
                {e.registerUrl && <a className="btn" href={e.registerUrl} target="_blank" rel="noopener noreferrer">{t.register}</a>}
                <details className="ev-cal">
                  <summary className="btn"><Icon name="calendar" size={16} />{t.addToCalendar}<Icon name="chevronDown" size={16} /></summary>
                  <div className="ev-cal-menu">
                    <a href={googleCalendarUrl(e, pageUrl)} target="_blank" rel="noopener noreferrer">{t.googleCalendar}</a>
                    <a href={`/${lang}/events/${e.slug}/calendar`} download>{t.downloadIcs}</a>
                  </div>
                </details>
                {e.liveUrl && <a className="btn ghost" href={e.liveUrl} target="_blank" rel="noopener noreferrer"><Icon name="play" size={15} />{(() => { const pf = livePlatform(e.liveUrl); return pf ? t.watchLiveOn.replace("{platform}", pf) : t.watchLive; })()}</a>}
                <ShareButton title={e.title} label={d.detail.share} copiedLabel={d.detail.shareCopied} failedLabel={d.detail.shareFailed} />
              </div>
              <p className="ev-tz"><Icon name="info" size={15} />{t.timezoneNote}</p>
            </div>
            <div className="ev-hero-poster">
              <EventPoster e={e} lang={lang} kindLabel={t.kinds[e.kind]} size="lg" priority />
            </div>
          </div>
        </div>
      </section>

      <section className="block">
        <div className="container ev-detail-grid">
          <div className="ev-about">
            <h2>{t.about}</h2>
            <p>{e.description}</p>
            {video && <div className="ev-video"><ClipPlayer video={video} unavailable={d.news.unavailable}
              labels={{ play: d.detail.play, note: d.detail.playerNote, unavailable: d.detail.videoUnavailable, openOnYoutube: d.detail.openOnYoutube, retry: d.detail.retry, loading: d.detail.loadingVideo }} /></div>}
          </div>
          {others.length > 0 && (
            <aside>
              <h2 className="ev-side-h">{t.upcomingTitle}</h2>
              <div className="ev-next">{others.map((x) => <EventRow key={x.id} e={x} lang={lang} d={d} compact />)}</div>
              <Link href={`/${lang}/events`} className="see-all">{t.seeAll} <Icon name="arrowRight" size={16} /></Link>
            </aside>
          )}
        </div>
      </section>
    </>
  );
}
