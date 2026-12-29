import type { Metadata } from "next";
import CatalogSection from "@/components/content/CatalogSection";
import PageHero from "@/components/content/PageHero";
import { RubricEmpty } from "@/components/ui/States";
import { contentService } from "@/lib/services";
import { metaLang, pageMetadata, resolveLang, type LangParams } from "@/lib/seo";

export async function generateMetadata({ params }: LangParams): Promise<Metadata> {
  const m = await metaLang(params);
  return m ? pageMetadata(m.lang, "/podcasts", m.d.podcasts.title, m.d.podcasts.intro) : {};
}

export default async function PodcastsPage({ params }: LangParams) {
  const { lang, d } = await resolveLang(params);
  const [items, categories] = await Promise.all([contentService.listAll(lang, "podcast"), contentService.getCategories(lang)]);
  return (
    <>
      <PageHero variant="podcasts" title={d.podcasts.title} intro={d.podcasts.intro} />
      {items.length ? (
        <CatalogSection title={d.podcasts.catalog} lang={lang} dict={d} items={items} categories={categories}
          filters={["category", "speaker", "language"]} variant="row" />
      ) : <RubricEmpty lang={lang} d={d} icon="podcast" />}
    </>
  );
}
