import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CatalogSection from "@/components/content/CatalogSection";
import ShowArt from "@/components/shows/ShowArt";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { getDict, isLocale } from "@/lib/i18n";
import { contentService } from "@/lib/services";
import { pageMetadata } from "@/lib/seo";
import { fmt } from "@/lib/utils/text";

type P = { params: Promise<{ lang: string; slug: string }> };

export async function generateStaticParams() {
  return (await contentService.getShows("fr")).map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isLocale(lang)) return {};
  const s = await contentService.getShow(lang, slug);
  return s ? pageMetadata(lang, `/shows/${slug}`, s.title, s.description) : {};
}

export default async function ShowPage({ params }: P) {
  const { lang, slug } = await params;
  if (!isLocale(lang)) notFound();
  const d = getDict(lang);
  const [show, categories, speakers] = await Promise.all([contentService.getShow(lang, slug), contentService.getCategories(lang), contentService.getSpeakers(lang)]);
  if (!show) notFound();
  return (
    <>
      <section className={`show-hero tone-${show.tone % 6}`}>
        <div className="container">
          <Breadcrumbs label={d.a11y.breadcrumb} items={[{ href: `/${lang}`, label: d.nav.home }, { href: `/${lang}/shows`, label: d.nav.shows }, { label: show.title }]} />
          <div className="sh-grid">
            <div className="sh-text">
              <p className="sb-kicker">{d.detail.show} · {fmt(d.shows.episodes, { count: show.episodes.length })}</p>
              <h1>{show.title}</h1>
              <p className="sb-tagline">{show.tagline}</p>
              <p className="sb-desc">{show.description}</p>
              <p className="show-note">{d.shows.provisional}</p>
            </div>
            <div className="sh-art"><ShowArt title={show.title} kicker={d.detail.show} tone={show.tone} image={show.image} /></div>
          </div>
        </div>
      </section>
      <CatalogSection title={d.shows.catalog} lang={lang} dict={d} items={show.episodes} categories={categories} speakers={speakers}
        filters={["type", "category", "language"]} />
    </>
  );
}
