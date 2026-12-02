import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import ContentList from "@/components/ContentList";
import { getDict, isLocale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo";

type P = { params: Promise<{ lang: string }>; searchParams: Promise<Record<string, string | undefined>> };

// Les resultats de recherche ne sont pas indexes.
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang } = await params;
  return isLocale(lang) ? pageMetadata(lang, { title: getDict(lang).search.title, path: "/search", noindex: true }) : {};
}

export default async function Search({ params, searchParams }: P) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const d = getDict(lang);
  const sp = await searchParams;
  return (
    <Suspense fallback={<div className="container detail"><div className="skeleton" aria-hidden="true" /></div>}>
      <ContentList lang={lang} dict={d} basePath={`/${lang}/search`} sp={sp} title={d.search.title} requireQuery />
    </Suspense>
  );
}
