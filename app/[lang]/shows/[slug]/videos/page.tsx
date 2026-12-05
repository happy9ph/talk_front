import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CatalogSection from "@/components/content/CatalogSection";
import ShowHeader from "@/components/shows/ShowHeader";
import { getDict, isLocale } from "@/lib/i18n";
import { contentService } from "@/lib/services";
import { pageMetadata } from "@/lib/seo";

type P = { params: Promise<{ lang: string; slug: string }> };

export async function generateStaticParams() {
  return (await contentService.getShows("fr")).map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isLocale(lang)) return {};
  const s = await contentService.getShow(lang, slug);
  return s ? pageMetadata(lang, `/shows/${slug}/videos`, `${s.title} · ${getDict(lang).shows.tabVideos}`, s.description) : {};
}

export default async function ShowVideosPage({ params }: P) {
  const { lang, slug } = await params;
  if (!isLocale(lang)) notFound();
  const d = getDict(lang);
  const [show, categories, speakers] = await Promise.all([contentService.getShow(lang, slug), contentService.getCategories(lang), contentService.getSpeakers(lang)]);
  if (!show) notFound();
  return (
    <>
      <ShowHeader show={show} lang={lang} d={d} current="videos" />
      <CatalogSection tone="alt" title={d.shows.catalog} lang={lang} dict={d} items={show.episodes} categories={categories} speakers={speakers}
        filters={["type", "category", "language"]} />
    </>
  );
}
