import type { Metadata } from "next";
import Link from "next/link";
import CatalogSection from "@/components/content/CatalogSection";
import PageHero from "@/components/content/PageHero";
import Icon from "@/components/ui/Icon";
import SectionHeading from "@/components/ui/SectionHeading";
import { contentHref } from "@/lib/routes";
import { contentService } from "@/lib/services";
import { metaLang, pageMetadata, resolveLang, type LangParams } from "@/lib/seo";
import { formatDate, formatDurationLong } from "@/lib/utils/format";
import { fmt } from "@/lib/utils/text";

export async function generateMetadata({ params }: LangParams): Promise<Metadata> {
  const m = await metaLang(params);
  return m ? pageMetadata(m.lang, "/podcasts", m.d.podcasts.title, m.d.podcasts.intro) : {};
}

export default async function PodcastsPage({ params }: LangParams) {
  const { lang, d } = await resolveLang(params);
  const [series, items, categories, speakers] = await Promise.all([
    contentService.getPodcastSeries(lang), contentService.listAll(lang, "podcast"), contentService.getCategories(lang), contentService.getSpeakers(lang),
  ]);
  return (
    <>
      <PageHero eyebrow="Talk The Talk" title={d.podcasts.title} intro={d.podcasts.intro} compact />
      <section className="block">
        <div className="container">
          <SectionHeading title={d.podcasts.seriesTitle} />
          <p className="notice" role="note">{d.podcasts.audioNotice}</p>
          <div className="series-grid">
            {series.map((s) => (
              <article key={s.slug} className={`series-card tone-${s.tone}`} aria-labelledby={`series-${s.slug}`}>
                <div className="series-head">
                  <span className="format-icon"><Icon name="podcast" size={22} /></span>
                  <div><h3 id={`series-${s.slug}`}>{s.title}</h3><p>{fmt(d.podcasts.episodes, { count: s.episodes.length })}</p></div>
                </div>
                <p className="series-desc">{s.description}</p>
                <ol className="episode-list">
                  {s.episodes.map((e) => (
                    <li key={e.id}>
                      <Link href={contentHref(lang, e.slug)}>
                        <span className="ep-n">{e.episode}</span>
                        <span>{e.title}<small className="block-sm">{formatDate(e.publishedAt, lang)}</small></span>
                        <small>{formatDurationLong(e.durationSeconds)}</small>
                      </Link>
                    </li>
                  ))}
                </ol>
              </article>
            ))}
          </div>
        </div>
      </section>
      <CatalogSection tone="alt" title={d.podcasts.catalog} lang={lang} dict={d} items={items} categories={categories} speakers={speakers}
        filters={["category", "language"]} variant="row" />
    </>
  );
}
