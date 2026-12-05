import type { Metadata } from "next";
import { Suspense } from "react";
import PageHero from "@/components/content/PageHero";
import SearchView from "@/components/search/SearchView";
import { LoadingState } from "@/components/ui/States";
import { searchDict } from "@/lib/i18n";
import { contentService } from "@/lib/services";
import { metaLang, pageMetadata, resolveLang, type LangParams } from "@/lib/seo";

export async function generateMetadata({ params }: LangParams): Promise<Metadata> {
  const m = await metaLang(params);
  return m ? pageMetadata(m.lang, "/search", m.d.search.title, m.d.search.intro, { robots: { index: false, follow: true } }) : {};
}

export default async function SearchPage({ params }: LangParams) {
  const { lang, d } = await resolveLang(params);
  const [items, categories, speakers] = await Promise.all([contentService.listAll(lang), contentService.getCategories(lang), contentService.getSpeakers(lang)]);
  return (
    <>
      <PageHero eyebrow="Talk The Talk" title={d.search.title} intro={d.search.intro} compact />
      <section className="block">
        <div className="container narrow">
          <Suspense fallback={<LoadingState label={d.a11y.loading} count={3} />}>
            <SearchView lang={lang} dict={searchDict(d)} items={items} categories={categories} speakers={speakers} />
          </Suspense>
        </div>
      </section>
    </>
  );
}
