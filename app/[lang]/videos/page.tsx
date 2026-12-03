import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CatalogPage, { type SearchParams } from "@/components/CatalogPage";
import { getDict, isLocale } from "@/lib/i18n";
import { pageAlternates } from "@/lib/seo";

type P = { params: Promise<{ lang: string }>; searchParams: Promise<SearchParams> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const d = getDict(lang);
  return { title: d.videos.title, description: d.videos.intro, alternates: pageAlternates(lang, "/videos") };
}

export default async function Videos({ params, searchParams }: P) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const d = getDict(lang);
  return <CatalogPage lang={lang} dict={d} path="/videos" title={d.videos.title} intro={d.videos.intro} sp={await searchParams} />;
}
