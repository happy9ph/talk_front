import type { Metadata } from "next";
import Link from "next/link";
import ClipShelf from "@/components/clips/ClipShelf";
import ContentCard from "@/components/content/ContentCard";
import EventPromo from "@/components/events/EventPromo";
import NewsShelf from "@/components/news/NewsShelf";
import Thumb from "@/components/content/Thumb";
import VideoWall, { type WallEvent, type WallTile } from "@/components/media/VideoWall";
import Rail from "@/components/sections/Rail";
import { CHURCH_CITY, SLOGAN } from "@/lib/config";
import Icon from "@/components/ui/Icon";
import SectionHeading from "@/components/ui/SectionHeading";
import { contentHref, sectionHref } from "@/lib/routes";
import { contentService } from "@/lib/services";
import { getClipFeed } from "@/lib/services/clips";
import { metaLang, pageMetadata, resolveLang, type LangParams } from "@/lib/seo";
import { formatDurationLong } from "@/lib/utils/format";
import type { ContentType } from "@/lib/types/content";
import { dateParts, timeOf } from "@/lib/utils/events";

// Dates des rendez-vous (section evenements) recalculees toutes les heures.
export const revalidate = 3600;

export async function generateMetadata({ params }: LangParams): Promise<Metadata> {
  const m = await metaLang(params);
  return m ? pageMetadata(m.lang, "", undefined, m.d.meta.description) : {};
}

// Accueil editorial (pas un tableau de bord) : une sequence de sections qui se lisent de haut en bas,
// chacune avec une seule idee : mur video des emissions, a voir aussi (magazine), predications, apprendre/ecouter, Bible Stories, mission.
export default async function Home({ params }: LangParams) {
  const { lang, d } = await resolveLang(params);
  const h = d.home;
  const [all, stories, shows, events, clips, news] = await Promise.all([
    contentService.listAll(lang), contentService.listAll(lang, "bible-story"), contentService.getShows(lang),
    contentService.listEvents(lang), getClipFeed(lang), contentService.listNews(),
  ]);
  const byType = (t: ContentType, n = 8) => all.filter((c) => c.type === t).slice(0, n);
  // Une rubrique n'apparait que si elle a au moins un contenu publie.
  const preachings = byType("preaching"), teachings = byType("teaching", 3), podcasts = byType("podcast", 3);
  const has = (t: ContentType) => [...all, ...stories].some((c) => c.type === t);
  // Mur video : une tuile par emission officielle (vraie miniature YouTube).
  const tiles: WallTile[] = shows.filter((s) => s.videos.length).map((s) => ({
    key: s.slug, title: s.title, kicker: s.tagline, sub: s.videos[0].title, tone: s.tone, youtubeId: s.videos[0].youtubeId, playlistId: s.playlistId, href: `/${lang}/shows/${s.slug}`,
  }));
  // Magazine : les autres videos (une a la une, trois a cote).
  const others = all.filter((c) => c.type !== "podcast");
  const mag = { lead: others[0], side: others.slice(1, 4) };
  // Agenda du hero (deux prochains rendez-vous) : textes formates ici, cote serveur.
  const agenda: WallEvent[] = events.slice(0, 2).map((e) => ({
    title: e.title, summary: e.summary, href: `/${lang}/events/${e.slug}`, ...dateParts(e.startsAt, lang), time: timeOf(e.startsAt, lang),
  }));
  const playerLabels = { play: d.detail.play, note: d.detail.playerNote, unavailable: d.detail.videoUnavailable, openOnYoutube: d.detail.openOnYoutube, retry: d.detail.retry, loading: d.detail.loadingVideo };

  return (
    <>
      <h1 className="sr-only">Talk The Talk — {SLOGAN}</h1>

      <section className="home-hero home-wall">
        <VideoWall tiles={tiles} slogan={["Do what", "you say."]} allHref={`/${lang}/videos`} agenda={agenda}
          links={{ about: `/${lang}/about`, support: `/${lang}/support`, search: `/${lang}/search`, events: `/${lang}/events`, shows: `/${lang}/shows` }}
          chips={[{ href: `/${lang}/videos`, label: d.nav.all }, { href: `/${lang}/clips`, label: d.nav.clips }, { href: `/${lang}/shows`, label: d.nav.shows },
            ...([["preaching", d.nav.preachings], ["teaching", d.nav.teachings], ["podcast", d.nav.podcasts], ["bible-story", d.nav.bibleStories]] as const).filter(([t]) => has(t)).map(([t, label]) => ({ href: sectionHref(lang, t), label }))]}
          labels={{ region: d.a11y.carousel, intro: h.wallIntro, play: d.detail.play, all: h.allVideos, allText: h.allVideosText, shows: d.nav.shows, showsText: d.shows.intro, library: h.wallLibrary, close: d.a11y.close, watch: h.heroWatch, more: d.nav.more, explore: h.wallExplore, langs: h.heroLangs, agenda: d.nav.events, noEvent: d.events.empty, church: `Viens et Vois Church · ${CHURCH_CITY}`, about: d.nav.about, support: d.nav.support, search: d.nav.search, events: d.nav.events, menu: d.a11y.menu, closeMenu: d.a11y.closeMenu, player: playerLabels }} />
      </section>

      <NewsShelf labels={{ news: d.news, player: playerLabels, close: d.a11y.close, prev: d.a11y.scrollLeft, next: d.a11y.scrollRight }}
        items={news.map((n) => ({ ...n, eventHref: (() => { const e = events.find((x) => x.id === n.eventId); return e && `/${lang}/events/${e.slug}`; })() }))} />

      <ClipShelf clips={clips} lang={lang} d={d} />

      <EventPromo events={events} lang={lang} d={d} />

      {mag.lead && (
        <section className="block mag">
          <div className="container">
            <SectionHeading title={h.alsoTitle} text={h.alsoText} href={`/${lang}/videos`} linkLabel={h.seeAll} />
            <div className="mag-grid">
              <Link href={contentHref(lang, mag.lead.slug)} className="mag-lead">
                <span className="mag-media">
                  <Thumb c={mag.lead} typeLabel={d.types[mag.lead.type]} aiLabel={d.detail.aiBadge} variant="hero" />
                  <span className="playbtn lg"><Icon name="play" size={28} /></span>
                </span>
                <span className="mag-k">{mag.lead.showTitle ?? d.types[mag.lead.type]}</span>
                <span className="mag-title">{mag.lead.title}</span>
                <span className="mag-desc">{mag.lead.description}</span>
              </Link>
              <div className="mag-side">
                {mag.side.map((c) => (
                  <Link key={c.id} href={contentHref(lang, c.slug)} className="mag-item">
                    <span className="mag-thumb"><Thumb c={c} typeLabel={d.types[c.type]} aiLabel={d.detail.aiBadge} /></span>
                    <span>
                      <span className="mag-k">{c.showTitle ?? d.types[c.type]}</span>
                      <span className="mag-h">{c.title}</span>
                      <small>{[c.speaker ?? c.bibleReference, formatDurationLong(c.durationSeconds)].filter(Boolean).join(" · ")}</small>
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {preachings.length > 0 && (
        <section className="block">
          <div className="container">
            <SectionHeading title={h.preachings} text={h.preachingsText} href={`/${lang}/preachings`} linkLabel={h.seeAll} />
            <Rail prev={d.a11y.scrollLeft} next={d.a11y.scrollRight}>
              {preachings.map((c) => <ContentCard key={c.id} c={c} lang={lang} dict={d} />)}
            </Rail>
          </div>
        </section>
      )}

      {(teachings.length > 0 || podcasts.length > 0) && (
        <section className="block alt">
          <div className={`container${teachings.length && podcasts.length ? " duo" : ""}`}>
            {teachings.length > 0 && (
              <div>
                <SectionHeading title={h.teachings} text={h.teachingsText} href={`/${lang}/teachings`} linkLabel={h.seeAll} />
                <div className="rows">{teachings.map((c) => <ContentCard key={c.id} c={c} lang={lang} dict={d} variant="row" />)}</div>
              </div>
            )}
            {podcasts.length > 0 && (
              <div className="listen">
                <SectionHeading title={h.podcasts} text={h.podcastsText} href={`/${lang}/podcasts`} linkLabel={h.seeAll} />
                <div className="rows">{podcasts.map((c) => <ContentCard key={c.id} c={c} lang={lang} dict={d} variant="row" />)}</div>
              </div>
            )}
          </div>
        </section>
      )}

      {stories.length > 0 && (
        <section className="block stories-band">
          <div className="container">
            <SectionHeading title={h.bibleStories} text={h.bibleStoriesText} href={`/${lang}/bible-stories`} linkLabel={h.seeAll} />
            <Rail prev={d.a11y.scrollLeft} next={d.a11y.scrollRight}>
              {stories.slice(0, 8).map((c) => <ContentCard key={c.id} c={c} lang={lang} dict={d} variant="story" />)}
            </Rail>
          </div>
        </section>
      )}

      <section className="block mission">
        <div className="container mission-grid">
          <div>
            <p className="eyebrow">{h.missionEyebrow}</p>
            <h2 className="slogan" lang="en">{SLOGAN}.</h2>
            <p className="mission-sub">{h.missionTitle}</p>
            <p className="lede">{h.missionText}</p>
            <p className="founded-note">{d.footer.founded}</p>
            <Link href={`/${lang}/about`} className="btn ghost">{h.missionCta}</Link>
          </div>
          <aside className="support-panel">
            <Icon name="heart" size={22} />
            <h2>{h.supportTitle}</h2>
            <p>{h.supportText}</p>
            <Link href={`/${lang}/support`} className="btn light">{h.supportCta}</Link>
          </aside>
        </div>
      </section>
    </>
  );
}
