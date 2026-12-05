import type { Metadata } from "next";
import Link from "next/link";
import ShowArt from "@/components/shows/ShowArt";
import Icon from "@/components/ui/Icon";
import { contentHref } from "@/lib/routes";
import { contentService } from "@/lib/services";
import { metaLang, pageMetadata, resolveLang, type LangParams } from "@/lib/seo";
import { formatDurationLong } from "@/lib/utils/format";
import { fmt } from "@/lib/utils/text";

export async function generateMetadata({ params }: LangParams): Promise<Metadata> {
  const m = await metaLang(params);
  return m ? pageMetadata(m.lang, "/shows", m.d.shows.title, m.d.shows.intro) : {};
}

// Page "Emissions" : chaque emission a sa propre bande, dans sa couleur, affiche + presentation + derniers episodes.
export default async function ShowsPage({ params }: LangParams) {
  const { lang, d } = await resolveLang(params);
  const shows = await contentService.getShows(lang);
  return (
    <>
      <section className="shows-head">
        <div className="container">
          <p className="eyebrow">Talk The Talk</p>
          <h1>{d.shows.title}</h1>
          <p className="lede">{d.shows.intro}</p>
        </div>
      </section>
      {shows.map((s, i) => (
        <section key={s.slug} className={`show-band tone-${s.tone % 6}${i % 2 ? " flip" : ""}`} aria-labelledby={`show-${s.slug}`}>
          <div className="container sb-grid">
            <Link href={`/${lang}/shows/${s.slug}`} className="sb-art" tabIndex={-1} aria-hidden="true">
              <ShowArt title={s.title} kicker={d.detail.show} tone={s.tone} image={s.image} />
            </Link>
            <div className="sb-text">
              <p className="sb-kicker">{d.detail.show} · {fmt(d.shows.episodes, { count: s.episodes.length })}</p>
              <h2 id={`show-${s.slug}`}>{s.title}</h2>
              <p className="sb-tagline">{s.tagline}</p>
              <p className="sb-desc">{s.description}</p>
              {s.episodes.length > 0 && (
                <ol className="sb-episodes">
                  {s.episodes.slice(0, 3).map((e) => (
                    <li key={e.id}><Link href={contentHref(lang, e.slug)}><span>{e.title}</span><small>{formatDurationLong(e.durationSeconds)}</small></Link></li>
                  ))}
                </ol>
              )}
              <Link href={`/${lang}/shows/${s.slug}`} className="btn">{d.shows.watchShow} <Icon name="arrowRight" size={16} /></Link>
            </div>
          </div>
        </section>
      ))}
      <p className="container show-provisional">{d.shows.provisional}</p>
    </>
  );
}
