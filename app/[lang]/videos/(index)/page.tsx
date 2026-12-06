import type { Metadata } from "next";
import CatalogSection from "@/components/content/CatalogSection";
import FormatNav from "@/components/navigation/FormatNav";
import PageHero from "@/components/content/PageHero";
import { contentService } from "@/lib/services";
import { metaLang, pageMetadata, resolveLang, type LangParams } from "@/lib/seo";

export async function generateMetadata({ params }: LangParams): Promise<Metadata> {
  const m = await metaLang(params);
  return m ? pageMetadata(m.lang, "/videos", m.d.videos.title, m.d.videos.intro) : {};
}

export default async function VideosPage({ params }: LangParams) {
  const { lang, d } = await resolveLang(params);
  const [items, categories, speakers] = await Promise.all([contentService.listAll(lang), contentService.getCategories(lang), contentService.getSpeakers(lang)]);
  return (
    <>
      <PageHero variant="catalog" title={d.videos.title} intro={d.videos.intro}>
        <FormatNav lang={lang} d={d} current="videos" />
      </PageHero>
      <CatalogSection title={d.catalog.filters} lang={lang} dict={d} items={items} categories={categories} speakers={speakers}
        filters={["type", "category", "language"]} />
    </>
  );
}
