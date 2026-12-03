import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CatalogPage, { type SearchParams } from "@/components/CatalogPage";
import { getDict, isLocale } from "@/lib/i18n";
import { pageAlternates } from "@/lib/seo";

type P = { params: Promise<{ lang: string }>; searchParams: Promise<SearchParams> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const f = getDict(lang).formats.preachings;
  return { title: f.title, description: f.text, alternates: pageAlternates(lang, "/preachings") };
}

export default async function Page({ params, searchParams }: P) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const d = getDict(lang);
  return <CatalogPage lang={lang} dict={d} path="/preachings" title={d.formats.preachings.title} intro={d.formats.preachings.text} fixedType="preaching" sp={await searchParams} />;
}
