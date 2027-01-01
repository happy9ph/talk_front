import type { Metadata } from "next";
import CatalogSection from "@/components/content/CatalogSection";
import FormatNav from "@/components/navigation/FormatNav";
import PageHero from "@/components/content/PageHero";
import Icon from "@/components/ui/Icon";
import { RubricEmpty } from "@/components/ui/States";
import { contentService } from "@/lib/services";
import { metaLang, pageMetadata, resolveLang, type LangParams } from "@/lib/seo";

export async function generateMetadata({ params }: LangParams): Promise<Metadata> {
  const m = await metaLang(params);
  return m ? pageMetadata(m.lang, "/bible-stories", m.d.bibleStories.title, m.d.bibleStories.intro) : {};
}

export default async function BibleStoriesPage({ params }: LangParams) {
  const { lang, d } = await resolveLang(params);
  const [items, categories] = await Promise.all([contentService.listAll(lang, "bible-story"), contentService.getCategories(lang)]);
  return (
    <>
      <PageHero variant="stories" title={d.bibleStories.title} intro={d.bibleStories.intro}>
        <FormatNav lang={lang} d={d} current="bible-stories" />
        {items.some((c) => c.aiGenerated) && <p className="ai-callout" role="note"><Icon name="sparkle" size={18} /> <span>{d.bibleStories.aiNotice}</span></p>}
      </PageHero>
      {items.length ? (
        <CatalogSection title={d.bibleStories.catalog} lang={lang} dict={d} items={items} categories={categories}
          filters={["category", "language"]} variant="story" hideTitle />
      ) : <RubricEmpty lang={lang} d={d} icon="bible-story" />}
    </>
  );
}
