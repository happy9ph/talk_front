import type { Metadata } from "next";
import Link from "next/link";
import CatalogSection from "@/components/content/CatalogSection";
import ContentCard from "@/components/content/ContentCard";
import FormatNav from "@/components/navigation/FormatNav";
import PageHero from "@/components/content/PageHero";
import FeaturedContent from "@/components/sections/FeaturedContent";
import SectionHeading from "@/components/ui/SectionHeading";
import { RubricEmpty } from "@/components/ui/States";
import { contentService } from "@/lib/services";
import { metaLang, pageMetadata, resolveLang, type LangParams } from "@/lib/seo";

export async function generateMetadata({ params }: LangParams): Promise<Metadata> {
  const m = await metaLang(params);
  return m ? pageMetadata(m.lang, "/preachings", m.d.preachings.title, m.d.preachings.intro) : {};
}

export default async function PreachingsPage({ params }: LangParams) {
  const { lang, d } = await resolveLang(params);
  const [items, categories] = await Promise.all([
    contentService.listAll(lang, "preaching"), contentService.getCategories(lang),
  ]);
  const featured = items.filter((c) => c.featured);
  const [hero, ...recommended] = featured.length ? featured : items;
  const speakers = [...new Set(items.flatMap((c) => c.speaker ?? []))].sort();
  const rows = (recommended.length ? recommended : items.slice(1)).slice(0, 3);
  return (
    <>
      <PageHero variant="preachings" title={d.preachings.title} intro={d.preachings.intro}>
        <FormatNav lang={lang} d={d} current="preachings" />
      </PageHero>
      {hero && <FeaturedContent c={hero} lang={lang} dict={d} eyebrow={d.home.featuredEyebrow} />}
      {rows.length > 0 && (
        <section className="block">
          <div className={`container${speakers.length ? " split-2" : ""}`}>
            <div>
              <SectionHeading title={d.preachings.recommended} />
              <div className="rows">{rows.map((c) => <ContentCard key={c.id} c={c} lang={lang} dict={d} variant="row" />)}</div>
            </div>
            {speakers.length > 0 && (
              <aside className="panel">
                <h2 className="panel-title">{d.preachings.speakersTitle}</h2>
                <p className="muted">{d.preachings.speakersText}</p>
                <ul className="speaker-list">
                  {speakers.map((name) => (
                    <li key={name}>
                      <Link href={`/${lang}/preachings?speaker=${encodeURIComponent(name)}#catalog`}>
                        <span className="avatar" aria-hidden="true">{name.slice(0, 1).toUpperCase()}</span>
                        <span><strong>{name}</strong></span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </aside>
            )}
          </div>
        </section>
      )}
      {items.length ? (
        <CatalogSection tone="alt" title={d.preachings.catalog} lang={lang} dict={d} items={items} categories={categories}
          filters={["category", "speaker", "language"]} />
      ) : <RubricEmpty lang={lang} d={d} icon="video" />}
    </>
  );
}
