import type { Metadata } from "next";
import Link from "next/link";
import CatalogSection from "@/components/content/CatalogSection";
import ContentCard from "@/components/content/ContentCard";
import FormatNav from "@/components/navigation/FormatNav";
import PageHero from "@/components/content/PageHero";
import SectionHeading from "@/components/ui/SectionHeading";
import { RubricEmpty } from "@/components/ui/States";
import { contentService } from "@/lib/services";
import { metaLang, pageMetadata, resolveLang, type LangParams } from "@/lib/seo";

export async function generateMetadata({ params }: LangParams): Promise<Metadata> {
  const m = await metaLang(params);
  return m ? pageMetadata(m.lang, "/teachings", m.d.teachings.title, m.d.teachings.intro) : {};
}

export default async function TeachingsPage({ params }: LangParams) {
  const { lang, d } = await resolveLang(params);
  const [items, categories] = await Promise.all([
    contentService.listAll(lang, "teaching"), contentService.getCategories(lang),
  ]);
  // Selection : contenus mis en avant d'abord, puis les parcours d'initiation.
  const selection = [...items.filter((c) => c.featured), ...items.filter((c) => !c.featured)].slice(0, 3);
  const cats = categories.map((k) => ({ ...k, count: items.filter((c) => c.categories.includes(k.slug)).length })).filter((k) => k.count > 0);
  return (
    <>
      <PageHero variant="teachings" title={d.teachings.title} intro={d.teachings.intro}>
        <FormatNav lang={lang} d={d} current="teachings" />
      </PageHero>
      {!items.length ? <RubricEmpty lang={lang} d={d} icon="video" /> : (
        <>
          <section className="block">
            <div className="container">
              <SectionHeading title={d.teachings.selection} />
              <div className="cards three-up">{selection.map((c) => <ContentCard key={c.id} c={c} lang={lang} dict={d} />)}</div>
            </div>
          </section>
          <section className="block dark">
            <div className="container">
              <SectionHeading title={d.teachings.categoriesTitle} />
              <ul className="theme-grid">
                {cats.map((k) => (
                  <li key={k.slug}><Link href={`/${lang}/teachings?category=${k.slug}#catalog`}><strong>{k.name}</strong><small>{k.count}</small></Link></li>
                ))}
              </ul>
            </div>
          </section>
          <CatalogSection title={d.teachings.catalog} lang={lang} dict={d} items={items} categories={categories}
            filters={["category", "speaker", "language"]} />
        </>
      )}
    </>
  );
}
