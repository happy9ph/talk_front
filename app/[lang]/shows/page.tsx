import type { Metadata } from "next";
import PageHero from "@/components/content/PageHero";
import PosterCard from "@/components/portal/PosterCard";
import { contentService } from "@/lib/services";
import { metaLang, pageMetadata, resolveLang, type LangParams } from "@/lib/seo";
import { fmt } from "@/lib/utils/text";

export async function generateMetadata({ params }: LangParams): Promise<Metadata> {
  const m = await metaLang(params);
  return m ? pageMetadata(m.lang, "/shows", m.d.shows.title, m.d.shows.intro) : {};
}

export default async function ShowsPage({ params }: LangParams) {
  const { lang, d } = await resolveLang(params);
  const shows = await contentService.getShows(lang);
  return (
    <>
      <PageHero title={d.shows.title} intro={d.shows.intro} compact />
      <section className="block">
        <div className="container">
          <ul className="show-grid">
            {shows.map((s) => (
              <li key={s.slug} className="show-item">
                <PosterCard href={`/${lang}/shows/${s.slug}`} title={s.title} kicker={d.shows.title} caption={s.title}
                  meta={fmt(d.shows.episodes, { count: s.episodes.length })} tone={s.tone} />
                <p className="show-tagline">{s.tagline}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
