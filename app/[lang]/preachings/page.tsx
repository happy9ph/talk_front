import type { Metadata } from "next";
import Link from "next/link";
import CatalogSection from "@/components/content/CatalogSection";
import ContentCard from "@/components/content/ContentCard";
import FormatNav from "@/components/navigation/FormatNav";
import PageHero from "@/components/content/PageHero";
import FeaturedContent from "@/components/sections/FeaturedContent";
import SectionHeading from "@/components/ui/SectionHeading";
import { contentService } from "@/lib/services";
import { metaLang, pageMetadata, resolveLang, type LangParams } from "@/lib/seo";

export async function generateMetadata({ params }: LangParams): Promise<Metadata> {
  const m = await metaLang(params);
  return m ? pageMetadata(m.lang, "/preachings", m.d.preachings.title, m.d.preachings.intro) : {};
}

export default async function PreachingsPage({ params }: LangParams) {
  const { lang, d } = await resolveLang(params);
  const [items, categories, speakers] = await Promise.all([
    contentService.listAll(lang, "preaching"), contentService.getCategories(lang), contentService.getSpeakers(lang),
  ]);
  const spk = Object.fromEntries(speakers.map((s) => [s.slug, s.name]));
  const featured = items.filter((c) => c.featured);
  const [hero, ...recommended] = featured.length ? featured : items;
  const pageSpeakers = speakers.filter((s) => items.some((c) => c.speaker === s.slug));
  return (
    <>
      <PageHero variant="preachings" title={d.preachings.title} intro={d.preachings.intro}>
        <FormatNav lang={lang} d={d} current="preachings" />
      </PageHero>
      {hero && <FeaturedContent c={hero} lang={lang} dict={d} eyebrow={d.home.featuredEyebrow} speakerName={hero.speaker ? spk[hero.speaker] : undefined} />}
      <section className="block">
        <div className="container split-2">
          <div>
            <SectionHeading title={d.preachings.recommended} />
            <div className="rows">{(recommended.length ? recommended : items.slice(1, 3)).slice(0, 3).map((c) =>
              <ContentCard key={c.id} c={c} lang={lang} dict={d} variant="row" speakerName={c.speaker ? spk[c.speaker] : undefined} />)}</div>
          </div>
          <aside className="panel">
            <h2 className="panel-title">{d.preachings.speakersTitle}</h2>
            <p className="muted">{d.preachings.speakersText}</p>
            <ul className="speaker-list">
              {pageSpeakers.map((s) => (
                <li key={s.slug}>
                  <Link href={`/${lang}/preachings?speaker=${s.slug}#catalog`}>
                    <span className="avatar" aria-hidden="true">{s.name.slice(-1)}</span>
                    <span><strong>{s.name}</strong><small>{s.role}</small></span>
                  </Link>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </section>
      <CatalogSection tone="alt" title={d.preachings.catalog} lang={lang} dict={d} items={items} categories={categories} speakers={speakers}
        filters={["category", "speaker", "language"]} />
    </>
  );
}
