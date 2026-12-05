import type { Metadata } from "next";
import Link from "next/link";
import Thumb from "@/components/content/Thumb";
import ContentCard from "@/components/content/ContentCard";
import HeroCarousel, { type Slide } from "@/components/media/HeroCarousel";
import ContentRail from "@/components/sections/ContentRail";
import FeaturedContent from "@/components/sections/FeaturedContent";
import SupportBanner from "@/components/sections/SupportBanner";
import Icon from "@/components/ui/Icon";
import Logo from "@/components/ui/Logo";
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

export default async function Home({ params }: LangParams) {
  const { lang, d } = await resolveLang(params);
  const [home, all, series, speakers] = await Promise.all([
    contentService.getHome(lang), contentService.listAll(lang), contentService.getPodcastSeries(lang), contentService.getSpeakers(lang),
  ]);
  const spk = Object.fromEntries(speakers.map((s) => [s.slug, s.name]));
  const byType = (t: string, n = 8) => all.filter((c) => c.type === t).slice(0, n);
  const latest = all.filter((c) => c.type !== "podcast").slice(0, 5);
  const slides: Slide[] = home.hero.map((c) => ({
    slug: c.slug, href: contentHref(lang, c.slug), title: c.title, description: c.description, kicker: d.types[c.type],
    meta: [c.speaker ? spk[c.speaker] : c.bibleReference, formatDate(c.publishedAt, lang, "long"), formatDurationLong(c.durationSeconds)].filter(Boolean).join(" · "),
    visual: <Thumb c={c} typeLabel={d.types[c.type]} demoLabel={d.detail.demoBadge} aiLabel={d.detail.aiBadge} priority showDuration={false} />,
  }));

  return (
    <>
      <h1 className="sr-only">Talk The Talk — {d.home.missionTitle}</h1>

      {/* Hero editorial (sombre) + dernieres publications */}
      <section className="home-hero dark">
        <div className="container home-hero-grid">
          <HeroCarousel slides={slides} labels={{ region: d.a11y.carousel, watch: d.home.watch, prev: d.a11y.prev, next: d.a11y.next, goTo: d.a11y.goTo }} />
          <aside className="latest-panel" aria-labelledby="latest-title">
            <h2 id="latest-title">{d.home.latestTitle}</h2>
            <ol>
              {latest.map((c) => (
                <li key={c.id}>
                  <Link href={contentHref(lang, c.slug)} className="latest-item">
                    <span className="latest-thumb"><Thumb c={c} typeLabel={d.types[c.type]} /></span>
                    <span><strong>{c.title}</strong><small>{d.types[c.type]} · {formatDate(c.publishedAt, lang)}</small></span>
                  </Link>
                </li>
              ))}
            </ol>
            <Link href={`/${lang}/videos`} className="see-all">{d.home.seeAll} <Icon name="arrowRight" size={16} /></Link>
          </aside>
        </div>
      </section>

      {/* Formats */}
      <section className="block">
        <div className="container">
          <div className="formats">
            {([
              ["preaching", "preachings", d.home.preachings, d.home.preachingsText],
              ["teaching", "teachings", d.home.teachings, d.home.teachingsText],
              ["podcast", "podcasts", d.home.podcasts, d.home.podcastsText],
              ["bible-story", "bible-stories", d.home.bibleStories, d.home.bibleStoriesText],
            ] as const).map(([type, path, title, text]) => (
              <Link key={type} href={`/${lang}/${path}`} className="format">
                <span className="format-icon"><Icon name={type} size={24} /></span>
                <span className="format-text"><strong>{title}</strong><small>{text}</small></span>
                <Icon name="arrowRight" size={18} className="format-go" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {home.featured && <FeaturedContent c={home.featured} lang={lang} dict={d} eyebrow={d.home.featuredEyebrow} speakerName={home.featured.speaker ? spk[home.featured.speaker] : undefined} />}

      <ContentRail title={d.home.preachings} text={d.home.preachingsText} href={`/${lang}/preachings`} items={byType("preaching")} lang={lang} dict={d} speakers={spk} />

      <section className="block alt">
        <div className="container">
          <SectionHeading title={d.home.teachings} text={d.home.teachingsText} href={`/${lang}/teachings`} linkLabel={d.home.seeAll} />
          <div className="cards three-up">{byType("teaching", 3).map((c) => <ContentCard key={c.id} c={c} lang={lang} dict={d} speakerName={c.speaker ? spk[c.speaker] : undefined} />)}</div>
        </div>
      </section>

      <section className="block">
        <div className="container">
          <SectionHeading title={d.home.podcasts} text={d.home.podcastsText} href={`/${lang}/podcasts`} linkLabel={d.home.seeAll} />
          <div className="series-grid">
            {series.map((s) => (
              <article key={s.slug} className={`series-card tone-${s.tone}`}>
                <div className="series-head">
                  <span className="format-icon"><Icon name="podcast" size={22} /></span>
                  <div><h3>{s.title}</h3><p>{fmt(d.podcasts.episodes, { count: s.episodes.length })}</p></div>
                </div>
                <p className="series-desc">{s.description}</p>
                <ol className="episode-list">
                  {s.episodes.slice(0, 3).map((e) => (
                    <li key={e.id}><Link href={contentHref(lang, e.slug)}><span className="ep-n">{e.episode}</span><span>{e.title}</span><small>{formatDurationLong(e.durationSeconds)}</small></Link></li>
                  ))}
                </ol>
              </article>
            ))}
          </div>
        </div>
      </section>

      <ContentRail tone="dark" title={d.home.bibleStories} text={d.home.bibleStoriesText} href={`/${lang}/bible-stories`} items={byType("bible-story")} lang={lang} dict={d} variant="story" />

      {/* Selections editoriales */}
      <section className="block">
        <div className="container">
          <SectionHeading title={d.home.selectionsTitle} text={d.home.selectionsText} />
          <div className="collections">
            {home.collections.map((col) => (
              <article key={col.slug} className="collection">
                <h3>{col.title}</h3>
                <p>{col.description}</p>
                <div className="rows compact">{col.items.map((c) => <ContentCard key={c.id} c={c} lang={lang} dict={d} variant="row" />)}</div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Mission */}
      <section className="block alt mission">
        <div className="container mission-grid">
          <Logo size={110} />
          <div>
            <p className="eyebrow">{d.home.missionEyebrow}</p>
            <h2>{d.home.missionTitle}</h2>
            <p className="lede">{d.home.missionText}</p>
            <p className="founded-note">{d.footer.founded}</p>
            <Link href={`/${lang}/about`} className="btn ghost">{d.home.missionCta}</Link>
          </div>
        </div>
      </section>

      <SupportBanner title={d.home.supportTitle} text={d.home.supportText} cta={d.home.supportCta} href={`/${lang}/support`} />
    </>
  );
}
