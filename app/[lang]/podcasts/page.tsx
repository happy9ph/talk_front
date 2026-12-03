import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CatalogPage, { type SearchParams } from "@/components/CatalogPage";
import { getDict, isLocale } from "@/lib/i18n";
import { pageAlternates } from "@/lib/seo";

type P = { params: Promise<{ lang: string }>; searchParams: Promise<SearchParams> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const f = getDict(lang).formats.podcasts;
  return { title: f.title, description: f.text, alternates: pageAlternates(lang, "/podcasts") };
}

export default async function Page({ params, searchParams }: P) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const d = getDict(lang);
  return <CatalogPage lang={lang} dict={d} path="/podcasts" title={d.formats.podcasts.title} intro={d.formats.podcasts.text} fixedType="podcast" sp={await searchParams} />;
}
