import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import ContentList from "@/components/ContentList";
import { getShow } from "@/lib/api";
import { getDict, isLocale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo";

type P = { params: Promise<{ lang: string; slug: string }>; searchParams: Promise<Record<string, string | undefined>> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isLocale(lang)) return {};
  const show = await getShow(lang, slug);
  if (!show) return {};
  return pageMetadata(lang, { title: show.name, description: show.description || undefined, path: `/shows/${slug}` });
}

export default async function ShowPage({ params, searchParams }: P) {
  const { lang, slug } = await params;
  if (!isLocale(lang)) notFound();
  const show = await getShow(lang, slug);
  if (!show) notFound();
  const d = getDict(lang);
  const sp = await searchParams;
  return (
    <>
      <section className="show-hero">
        <div className="container">
          <Link href={`/${lang}/shows`} className="back">← {d.shows.back}</Link>
          <h1>{show.name}</h1>
          {show.description && <p>{show.description}</p>}
          <span className="badge">{show.video_count} {show.video_count === 1 ? d.shows.video : d.shows.videos}</span>
        </div>
      </section>
      <Suspense fallback={<div className="detail"><div className="skeleton" aria-hidden="true" /></div>}>
        <ContentList lang={lang} dict={d} basePath={`/${lang}/shows/${slug}`} sp={sp} title="" show={slug} />
      </Suspense>
    </>
  );
}
