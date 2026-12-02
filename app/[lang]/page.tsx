import Link from "next/link";
import { notFound } from "next/navigation";
import ContentRail from "@/components/ContentRail";
import HeroCarousel, { type Slide } from "@/components/HeroCarousel";
import PlatformsBand, { type Platform } from "@/components/PlatformsBand";
import PortalSidebar from "@/components/PortalSidebar";
import ShowsRail from "@/components/ShowsRail";
import { formatDuration, getHero, getShows, listContents, type Content } from "@/lib/api";
import { getDict, isLocale, type Dict, type Locale } from "@/lib/i18n";
import { SECTIONS } from "@/lib/sections";

function toSlide(c: Content, lang: Locale, d: Dict): Slide {
  const langs = Array.from(new Set([c.original_language, ...c.available_translations]));
  return {
    slug: c.slug, title: c.title, description: c.description, thumbnail: c.thumbnail_url,
    typeLabel: c.show?.name ?? (d.types as Record<string, string>)[c.content_type] ?? c.content_type,
    duration: formatDuration(c.duration_seconds),
    date: c.published_at ? new Date(c.published_at).toLocaleDateString(lang, { dateStyle: "medium" }) : "",
    categories: c.categories, languages: langs, hasSubtitles: c.subtitle_languages.length > 0,
  };
}

// Plateformes affichees seulement si leur lien est configure (variables publiques, jamais de secret).
function configuredPlatforms(): Platform[] {
  const all: Platform[] = [
    { name: "YouTube", href: process.env.NEXT_PUBLIC_YOUTUBE_URL ?? "" },
    { name: "App Store", href: process.env.NEXT_PUBLIC_IOS_URL ?? "" },
    { name: "Google Play", href: process.env.NEXT_PUBLIC_ANDROID_URL ?? "" },
  ];
  return all.filter((p) => p.href);
}

export default async function Home({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const d = getDict(lang);
  const [hero, shows, latest, ...bySection] = await Promise.all([
    getHero(lang), getShows(lang), listContents(lang, { limit: 12 }),
    ...SECTIONS.map((s) => listContents(lang, { type: s.type, limit: 10 })),
  ]);
  const slides = (hero ?? []).map((c) => toSlide(c, lang, d));
  return (
    <>
      <div className="portal-wrap">
        <div className="portal">
          <div className="portal-main">
            {slides.length > 0 ? (
              <HeroCarousel slides={slides} lang={lang} labels={{ featured: d.home.featured, watch: d.home.watch, ...d.hero }} />
            ) : (
              <section className="hero-stage brand-hero">
                <div className="slide-body">
                  <span className="eyebrow"><span className="dot" aria-hidden="true" />Talk The Talk</span>
                  <h1>{d.home.heroFallbackTitle}</h1>
                  <p className="desc">{d.home.heroFallbackText}</p>
                  <div className="cta-row"><Link className="btn lg" href={`/${lang}/videos`}><span aria-hidden="true">▶</span> {d.home.watch}</Link></div>
                </div>
              </section>
            )}
            <ShowsRail shows={shows ?? []} lang={lang} dict={d} />
            <PlatformsBand platforms={configuredPlatforms()} dict={d} />
          </div>
          <PortalSidebar latest={latest?.items ?? []} lang={lang} dict={d} />
          <div className="portal-rails">
            {SECTIONS.map((s, k) => (
              <ContentRail key={s.slug} title={d.sections[s.type].title} href={`/${lang}/${s.slug}`} items={bySection[k]?.items ?? []} lang={lang} dict={d} />
            ))}
          </div>
        </div>
      </div>

      <section className="mission-panel">
        <div className="container">
          <h2>{d.home.missionTitle}</h2>
          <p>{d.home.missionText}</p>
          <Link className="btn solid" href={`/${lang}/about`}>{d.home.missionCta}</Link>
        </div>
      </section>
    </>
  );
}
