import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import ContentList from "@/components/ContentList";
import { getDict, isLocale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo";

type P = { params: Promise<{ lang: string }>; searchParams: Promise<Record<string, string | undefined>> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return pageMetadata(lang, { title: getDict(lang).videos.title, path: "/videos" });
}

export default async function Videos({ params, searchParams }: P) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const d = getDict(lang);
  const sp = await searchParams;
  return (
    <Suspense fallback={<div className="container detail"><div className="skeleton" aria-hidden="true" /></div>}>
      <ContentList lang={lang} dict={d} basePath={`/${lang}/videos`} sp={sp} title={d.videos.title} />
    </Suspense>
  );
}
