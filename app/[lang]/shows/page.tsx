import type { Metadata } from "next";
import ShowsExplorer from "@/components/shows/ShowsExplorer";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { contentService } from "@/lib/services";
import { metaLang, pageMetadata, resolveLang, type LangParams } from "@/lib/seo";

export async function generateMetadata({ params }: LangParams): Promise<Metadata> {
  const m = await metaLang(params);
  return m ? pageMetadata(m.lang, "/shows", m.d.shows.title, m.d.shows.intro) : {};
}

export default async function ShowsPage({ params }: LangParams) {
  const { lang, d } = await resolveLang(params);
  const shows = await contentService.getShows(lang);
  const t = d.shows;
  return (
    <section className="shows-index">
      <div className="container">
        <Breadcrumbs label={d.a11y.breadcrumb} items={[{ href: `/${lang}/videos`, label: d.nav.videos }, { label: d.nav.shows }]} />
        <h1 className="sr-only">{t.title}</h1>
        <ShowsExplorer lang={lang} t={{ find: t.find, findLabel: t.findLabel, all: t.all, tabsLabel: t.tabsLabel, none: t.none, reset: t.reset, kicker: d.detail.show }}
          shows={shows.map((s) => ({ slug: s.slug, title: s.title, tagline: s.tagline, tone: s.tone, image: s.image, category: s.category }))} />
        <p className="show-provisional">{t.provisional}</p>
      </div>
    </section>
  );
}
