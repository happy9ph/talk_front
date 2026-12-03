import Link from "next/link";
import { notFound } from "next/navigation";
import HeroCarousel, { type Slide } from "@/components/HeroCarousel";
import Logo from "@/components/Logo";
import Section from "@/components/Section";
import { formatDuration, getCategories, getHero, listContents } from "@/lib/api";
import { getDict, isLocale } from "@/lib/i18n";
import { typeHref } from "@/lib/routes";

const svg = (size: number, children: React.ReactNode) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
);
const ICONS = {
  preachings: (s: number) => svg(s, <><rect x="9" y="3" width="6" height="12" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" /></>),
  teachings: (s: number) => svg(s, <path d="M2 5h6a4 4 0 0 1 4 4v11a3 3 0 0 0-3-3H2zM22 5h-6a4 4 0 0 0-4 4v11a3 3 0 0 1 3-3h7z" />),
  podcasts: (s: number) => svg(s, <><path d="M4 15v-3a8 8 0 0 1 16 0v3" /><rect x="2" y="15" width="5" height="6" rx="2" /><rect x="17" y="15" width="5" height="6" rx="2" /></>),
  bibleStories: (s: number) => svg(s, <><path d="M5 3h11a3 3 0 0 1 3 3v15H8a3 3 0 0 1-3-3V3Z" /><path d="M9 7h6" /></>),
};

export default async function Home({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const d = getDict(lang);
  const [hero, latest, featured, preach, teach, pod, bible, cats] = await Promise.all([
    getHero(lang), listContents(lang, { limit: 4 }), listContents(lang, { sort: "featured", limit: 8 }),
    listContents(lang, { type: "preaching", limit: 8 }), listContents(lang, { type: "teaching", limit: 8 }),
    listContents(lang, { type: "podcast", limit: 8 }), listContents(lang, { type: "bible_story", limit: 8 }), getCategories(lang),
  ]);
  const types = d.types as Record<string, string>;
  const slides: Slide[] = (hero ?? []).map((h) => ({
    slug: h.slug, title: h.title, description: h.description.slice(0, 220), image: h.thumbnail_url,
    tag: types[h.content_type] ?? h.content_type, duration: formatDuration(h.duration_seconds),
  }));
  const formats = [
    { key: "preachings", href: `/${lang}/preachings`, cls: "p1" }, { key: "teachings", href: `/${lang}/teachings`, cls: "p2" },
    { key: "podcasts", href: `/${lang}/podcasts`, cls: "p3" }, { key: "bibleStories", href: `/${lang}/bible-stories`, cls: "p4" },
  ] as const;
  return (
    <>
      <h1 className="sr-only">{d.meta.title}</h1>
      <section className="home-hero">
        <div className="container grid">
          {slides.length > 0 ? (
            <HeroCarousel slides={slides} lang={lang} labels={{ region: d.a11y.carousel, watch: d.home.watch, prev: d.a11y.prev, next: d.a11y.next, goTo: d.a11y.goTo }} />
          ) : (
            <div className="carousel brand-panel">
              <div className="inner">
                <Logo size={96} />
                <h2>{d.home.heroFallbackTitle}</h2>
                <p>{d.home.heroFallbackText}</p>
                <div className="tags" style={{ gap: 12 }}>
                  <Link className="btn" href={`/${lang}/videos`}>▶ {d.home.watch}</Link>
                  <Link className="btn ghost" href={`/${lang}/about`}>{d.home.heroAbout}</Link>
                </div>
              </div>
            </div>
          )}
          <aside className="side">
            {(latest?.items.length ?? 0) > 0 && (
              <div className="panel">
                <h2>{d.home.latest}</h2>
                <ul className="mini">
                  {latest!.items.slice(0, 4).map((c) => (
                    <li key={c.id}>
                      <Link className="mini-item" href={`/${lang}/videos/${c.slug}`}>
                        <span className="mi-img">
                          {c.thumbnail_url && /* eslint-disable-next-line @next/next/no-img-element */ <img src={c.thumbnail_url} alt="" loading="lazy" />}
                          {c.duration_seconds ? <span className="dur">{formatDuration(c.duration_seconds)}</span> : null}
                        </span>
                        <span className="mi-t"><strong>{c.title}</strong><small>{types[c.content_type] ?? c.content_type}</small></span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <div className="panel cta">
              <h2>{d.home.supportTitle}</h2>
              <p>{d.home.supportText}</p>
              <Link className="btn light sm" href={`/${lang}/support`}>{d.nav.support}</Link>
            </div>
          </aside>
        </div>
      </section>

      <section className="block">
        <div className="container">
          <div className="head"><div><h2>{d.home.formatsTitle}</h2><p className="meta" style={{ margin: "6px 0 0" }}>{d.home.formatsText}</p></div></div>
          <div className="posters">
            {formats.map((f) => (
              <Link key={f.key} href={f.href} className={`poster ${f.cls}`}>
                <span className="bg" aria-hidden="true">{ICONS[f.key](190)}</span>
                <span className="pi">{ICONS[f.key](26)}</span>
                <span><h3>{d.formats[f.key].title}</h3><p>{d.formats[f.key].text}</p><span className="go">{d.home.seeAll} →</span></span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <Section alt title={d.videos.sortFeatured} href={`/${lang}/videos?sort=featured`} items={featured?.items ?? []} lang={lang} dict={d} />
      <Section dark title={d.home.preachings} href={typeHref(lang, "preaching")} items={preach?.items ?? []} lang={lang} dict={d} />
      <Section title={d.home.teachings} href={typeHref(lang, "teaching")} items={teach?.items ?? []} lang={lang} dict={d} />
      <Section alt title={d.home.podcasts} href={typeHref(lang, "podcast")} items={pod?.items ?? []} lang={lang} dict={d} />
      <Section dark title={d.home.bibleStories} href={typeHref(lang, "bible_story")} items={bible?.items ?? []} lang={lang} dict={d} />

      {cats && cats.length > 0 && (
        <section className="block">
          <div className="container">
            <div className="head"><h2>{d.home.categoriesTitle}</h2></div>
            <div className="chips">{cats.map((c) => <Link key={c.slug} className="chip" href={`/${lang}/videos?category=${c.slug}`}>{c.name}</Link>)}</div>
          </div>
        </section>
      )}

      <section className="dark support-band">
        <div className="container">
          <h2>{d.home.supportTitle}</h2><p>{d.home.supportText}</p>
          <Link className="btn light" href={`/${lang}/support`}>{d.home.supportCta}</Link>
        </div>
      </section>
    </>
  );
}
