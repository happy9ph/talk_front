import type { Metadata } from "next";
import Link from "next/link";
import ContentCard from "@/components/content/ContentCard";
import Thumb from "@/components/content/Thumb";
import HeroCarousel, { type Slide } from "@/components/media/HeroCarousel";
import NowStrip from "@/components/portal/NowStrip";
import PosterCard from "@/components/portal/PosterCard";
import PromoBanner from "@/components/portal/PromoBanner";
import TodayList from "@/components/portal/TodayList";
import Rail from "@/components/sections/Rail";
import Icon from "@/components/ui/Icon";
import Logo from "@/components/ui/Logo";
import SectionHeading from "@/components/ui/SectionHeading";
import { LOCALES, LOCALE_NAMES } from "@/lib/i18n";
import { contentHref } from "@/lib/routes";
import { contentService } from "@/lib/services";
import { metaLang, pageMetadata, resolveLang, type LangParams } from "@/lib/seo";
import { formatDate, formatDurationLong } from "@/lib/utils/format";
import { fmt } from "@/lib/utils/text";

export async function generateMetadata({ params }: LangParams): Promise<Metadata> {
  const m = await metaLang(params);
  return m ? pageMetadata(m.lang, "", undefined, m.d.meta.description) : {};
}

// Accueil "portail" : colonne principale (carrousel + affiches des formats) et colonne laterale
// (a la une, soutien, informations, nouveautes), puis rangees de contenus dans des encadres blancs.
export default async function Home({ params }: LangParams) {
  const { lang, d } = await resolveLang(params);
  const h = d.home;
  const [home, all, series, speakers] = await Promise.all([
    contentService.getHome(lang), contentService.listAll(lang), contentService.getPodcastSeries(lang), contentService.getSpeakers(lang),
  ]);
  const spk = Object.fromEntries(speakers.map((s) => [s.slug, s.name]));
  const byType = (t: string, n = 8) => all.filter((c) => c.type === t).slice(0, n);
  const count = (t: string) => all.filter((c) => c.type === t).length;
  const latest = all.filter((c) => c.type !== "podcast").slice(0, 4);
  const slides: Slide[] = home.hero.map((c) => ({
    slug: c.slug, href: contentHref(lang, c.slug), title: c.title, description: c.description, kicker: d.types[c.type],
    meta: [c.speaker ? spk[c.speaker] : c.bibleReference, formatDate(c.publishedAt, lang, "long"), formatDurationLong(c.durationSeconds)].filter(Boolean).join(" · "),
    visual: <Thumb c={c} typeLabel={d.types[c.type]} demoLabel={d.detail.demoBadge} aiLabel={d.detail.aiBadge} priority showDuration={false} variant="hero" />,
  }));
  const shows = await contentService.getShows(lang);
  const posters = [
    ...shows.map((s) => ({ href: `/${lang}/shows/${s.slug}`, title: s.title, kicker: d.detail.show, meta: fmt(d.shows.episodes, { count: s.episodes.length }), tone: s.tone })),
    ...series.map((s) => ({ href: `/${lang}/podcasts#series-${s.slug}`, title: s.title, kicker: d.types.podcast, meta: fmt(h.episodesShort, { count: s.episodes.length }), tone: s.tone + 1 })),
    { href: `/${lang}/bible-stories`, title: d.nav.bibleStories, kicker: d.home.bibleStories, meta: fmt(h.contents, { count: count("bible-story") }), tone: 4 },
  ];

  return (
    <div className="portal-page">
      <h1 className="sr-only">Talk The Talk — {h.missionTitle}</h1>

      <div className="container portal">
        <div className="portal-main">
          <div className="portal-box hero-box">
            <HeroCarousel slides={slides} labels={{ region: d.a11y.carousel, watch: h.watch, prev: d.a11y.prev, next: d.a11y.next, goTo: d.a11y.goTo }} />
            <div className="shows">
              <div className="box-head"><h2 className="box-title">{h.showsTitle}</h2><Link href={`/${lang}/shows`} className="see-all">{h.seeAll} →</Link></div>
              <Rail prev={d.a11y.scrollLeft} next={d.a11y.scrollRight}>
                {posters.map((p) => <PosterCard key={p.href} href={p.href} title={p.title} kicker={p.kicker} caption={p.title} meta={p.meta} tone={p.tone} />)}
              </Rail>
            </div>
          </div>
        </div>

        <aside className="portal-side" aria-label={h.nowLabel}>
          {home.featured && <NowStrip c={home.featured} lang={lang} label={h.nowLabel} typeLabel={d.types[home.featured.type]} />}
          <section className="side-card support-card">
            <h2>{h.supportTitle}</h2>
            <span className="support-art" aria-hidden="true"><Logo size={64} /><Icon name="heart" size={40} /></span>
            <p>{h.supportText}</p>
            <Link href={`/${lang}/support`} className="btn">{h.supportCta}</Link>
          </section>
          <PromoBanner label={h.promoLabel} prev={d.a11y.prev} next={d.a11y.next} items={[
            { title: h.promo1Title, text: h.promo1Text, cta: h.promo1Cta, href: `/${lang}/contact`, icon: "mail" },
            { title: h.promo2Title, text: h.promo2Text, cta: h.promo2Cta, href: `/${lang}/videos`, icon: "globe" },
          ]} />
          <TodayList title={h.todayTitle} items={latest} lang={lang} dict={d} more={{ href: `/${lang}/videos`, label: h.seeAll }} />
        </aside>
      </div>

      <div className="container portal-sections">
        <section className="portal-box">
          <SectionHeading title={h.preachings} text={h.preachingsText} href={`/${lang}/preachings`} linkLabel={h.seeAll} />
          <Rail prev={d.a11y.scrollLeft} next={d.a11y.scrollRight}>
            {byType("preaching").map((c) => <ContentCard key={c.id} c={c} lang={lang} dict={d} speakerName={c.speaker ? spk[c.speaker] : undefined} />)}
          </Rail>
        </section>

        <div className="portal-two">
          <section className="portal-box">
            <SectionHeading title={h.teachings} text={h.teachingsText} href={`/${lang}/teachings`} linkLabel={h.seeAll} />
            <div className="rows">{byType("teaching", 4).map((c) => <ContentCard key={c.id} c={c} lang={lang} dict={d} variant="row" speakerName={c.speaker ? spk[c.speaker] : undefined} />)}</div>
          </section>
          <section className="portal-box">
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
          </section>
        </div>

        <section className="portal-box dark">
          <SectionHeading title={h.bibleStories} text={h.bibleStoriesText} href={`/${lang}/bible-stories`} linkLabel={h.seeAll} />
          <Rail prev={d.a11y.scrollLeft} next={d.a11y.scrollRight}>
            {byType("bible-story").map((c) => <ContentCard key={c.id} c={c} lang={lang} dict={d} variant="story" />)}
          </Rail>
        </section>

        <section className="portal-box">
          <SectionHeading title={h.selectionsTitle} text={h.selectionsText} />
          <div className="collections">
            {home.collections.map((col) => (
              <article key={col.slug} className="collection">
                <h3>{col.title}</h3>
                <p>{col.description}</p>
                <div className="rows compact">{col.items.map((c) => <ContentCard key={c.id} c={c} lang={lang} dict={d} variant="row" />)}</div>
              </article>
            ))}
          </div>
        </section>

        <section className="portal-box lang-band">
          <h2>{h.langBandTitle}</h2>
          <p>{h.langBandText}</p>
          <ul className="lang-logos">
            {LOCALES.map((l) => (
              <li key={l}><Link href={`/${l}`} hrefLang={l} lang={l} aria-current={l === lang ? "true" : undefined}><span>{l.toUpperCase()}</span>{LOCALE_NAMES[l]}</Link></li>
            ))}
          </ul>
          <Link href={`/${lang}/videos`} className="btn">{h.langBandCta} <Icon name="arrowRight" size={16} /></Link>
        </section>

        <section className="portal-box mission">
          <div className="mission-grid">
            <Logo size={96} />
            <div>
              <p className="eyebrow">{h.missionEyebrow}</p>
              <h2>{h.missionTitle}</h2>
              <p className="lede">{h.missionText}</p>
              <p className="founded-note">{d.footer.founded}</p>
              <Link href={`/${lang}/about`} className="btn ghost">{h.missionCta}</Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
