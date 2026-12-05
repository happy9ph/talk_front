import type { Metadata } from "next";
import Link from "next/link";
import ContentCard from "@/components/content/ContentCard";
import Thumb from "@/components/content/Thumb";
import HeroCarousel, { type Slide } from "@/components/media/HeroCarousel";
import Rail from "@/components/sections/Rail";
import ShowArt from "@/components/shows/ShowArt";
import ShowCard from "@/components/shows/ShowCard";
import { CHANNEL_NAME, SLOGAN } from "@/lib/config";
import Icon from "@/components/ui/Icon";
import SectionHeading from "@/components/ui/SectionHeading";
import { contentHref } from "@/lib/routes";
import { contentService } from "@/lib/services";
import { metaLang, pageMetadata, resolveLang, type LangParams } from "@/lib/seo";
import { formatDate, formatDurationLong } from "@/lib/utils/format";
import { fmt } from "@/lib/utils/text";

export async function generateMetadata({ params }: LangParams): Promise<Metadata> {
  const m = await metaLang(params);
  return m ? pageMetadata(m.lang, "", undefined, m.d.meta.description) : {};
}

// Accueil editorial (pas un tableau de bord) : une sequence de sections qui se lisent de haut en bas,
// chacune avec une seule idee : a la une, emissions, nouveautes, predications, apprendre/ecouter, Bible Stories, mission.
export default async function Home({ params }: LangParams) {
  const { lang, d } = await resolveLang(params);
  const h = d.home;
  const [home, all, series, speakers, shows] = await Promise.all([
    contentService.getHome(lang), contentService.listAll(lang), contentService.getPodcastSeries(lang), contentService.getSpeakers(lang), contentService.getShows(lang),
  ]);
  const spk = Object.fromEntries(speakers.map((s) => [s.slug, s.name]));
  const byType = (t: string, n = 8) => all.filter((c) => c.type === t).slice(0, n);
  const heroSlugs = new Set(home.hero.map((c) => c.slug));
  const latest = all.filter((c) => c.type !== "podcast" && !heroSlugs.has(c.slug)).slice(0, 4);
  // A la une : les videos officielles des emissions (chaine YouTube de Talk The Talk), puis la selection de demonstration.
  const official: Slide[] = shows.filter((s) => s.videos.length).map((s) => ({
    slug: `show-${s.slug}`, href: `/${lang}/shows/${s.slug}`, title: s.videos[0].title, description: s.description, kicker: s.title,
    meta: [d.shows.official, CHANNEL_NAME].join(" · "), youtubeId: s.videos[0].youtubeId, playlistId: s.playlistId,
    visual: <ShowArt title={s.title} kicker={d.detail.show} tone={s.tone} image={s.image} ratio="wide" />,
  }));
  const demoSlides: Slide[] = home.hero.map((c) => ({
    slug: c.slug, href: contentHref(lang, c.slug), title: c.title, description: c.description, kicker: c.showTitle ?? d.types[c.type],
    meta: [c.speaker ? spk[c.speaker] : c.bibleReference, formatDate(c.publishedAt, lang, "long"), formatDurationLong(c.durationSeconds)].filter(Boolean).join(" · "),
    visual: <Thumb c={c} typeLabel={d.types[c.type]} demoLabel={d.detail.demoBadge} aiLabel={d.detail.aiBadge} priority showDuration={false} variant="hero" />,
    youtubeId: c.youtubeId, demoNote: c.isDemo && c.youtubeId ? d.detail.demoVideo : undefined,
  }));
  const slides = official.length ? official : demoSlides;
  const playerLabels = { play: d.detail.play, note: d.detail.playerNote, unavailable: official.length ? d.detail.videoUnavailable : d.detail.demoUnavailable, openOnYoutube: d.detail.openOnYoutube, retry: d.detail.retry };

  return (
    <>
      <h1 className="sr-only">Talk The Talk — {SLOGAN}</h1>

      <section className="home-hero">
        <div className="container">
          <HeroCarousel slides={slides} labels={{ region: d.a11y.carousel, watch: h.watch, prev: d.a11y.prev, next: d.a11y.next, goTo: d.a11y.goTo, player: playerLabels }} />
        </div>
      </section>

      <section className="home-facts" aria-label="Talk The Talk">
        <ul className="container">
          <li><Icon name="video" size={22} /><span><strong>{fmt(h.factShows, { count: shows.length })}</strong><small>{h.factShowsText}</small></span></li>
          <li><Icon name="globe" size={22} /><span><strong>{h.factLangs}</strong><small>{h.factLangsText}</small></span></li>
          <li><Icon name="heart" size={22} /><span><strong>{h.factFree}</strong><small>{h.factFreeText}</small></span></li>
        </ul>
      </section>

      <section className="block home-shows">
        <div className="container">
          <SectionHeading title={h.showsTitle} href={`/${lang}/shows`} linkLabel={h.seeAll} />
          <div className="show-row">
            {shows.map((s) => (
              <ShowCard key={s.slug} href={`/${lang}/shows/${s.slug}`} title={s.title} kicker={d.detail.show} tagline={s.tagline}
                meta={fmt(d.shows.episodes, { count: s.episodes.length })} tone={s.tone} image={s.image} />
            ))}
          </div>
        </div>
      </section>

      <section className="block alt">
        <div className="container">
          <SectionHeading title={h.latestTitle} href={`/${lang}/videos`} linkLabel={h.seeAll} />
          <div className="cards four-up">
            {latest.map((c) => <ContentCard key={c.id} c={c} lang={lang} dict={d} speakerName={c.speaker ? spk[c.speaker] : undefined} />)}
          </div>
        </div>
      </section>

      <section className="block">
        <div className="container">
          <SectionHeading title={h.preachings} text={h.preachingsText} href={`/${lang}/preachings`} linkLabel={h.seeAll} />
          <Rail prev={d.a11y.scrollLeft} next={d.a11y.scrollRight}>
            {byType("preaching").map((c) => <ContentCard key={c.id} c={c} lang={lang} dict={d} speakerName={c.speaker ? spk[c.speaker] : undefined} />)}
          </Rail>
        </div>
      </section>

      <section className="block alt">
        <div className="container duo">
          <div>
            <SectionHeading title={h.teachings} text={h.teachingsText} href={`/${lang}/teachings`} linkLabel={h.seeAll} />
            <div className="rows">{byType("teaching", 3).map((c) => <ContentCard key={c.id} c={c} lang={lang} dict={d} variant="row" speakerName={c.speaker ? spk[c.speaker] : undefined} />)}</div>
          </div>
          <div className="listen">
            <SectionHeading title={h.podcasts} text={h.podcastsText} href={`/${lang}/podcasts`} linkLabel={h.seeAll} />
            {series.map((s) => (
              <div key={s.slug} className="mini-series">
                <h3>{s.title}</h3>
                <ol className="episode-list">
                  {s.episodes.slice(0, 3).map((e) => (
                    <li key={e.id}><Link href={contentHref(lang, e.slug)}><span className="ep-n">{e.episode}</span><span>{e.title}</span><small>{formatDurationLong(e.durationSeconds)}</small></Link></li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="block stories-band">
        <div className="container">
          <SectionHeading title={h.bibleStories} text={h.bibleStoriesText} href={`/${lang}/bible-stories`} linkLabel={h.seeAll} />
          <Rail prev={d.a11y.scrollLeft} next={d.a11y.scrollRight}>
            {byType("bible-story").map((c) => <ContentCard key={c.id} c={c} lang={lang} dict={d} variant="story" />)}
          </Rail>
        </div>
      </section>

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
