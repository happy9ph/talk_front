import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ShowCard from "@/components/ShowCard";
import { getShows } from "@/lib/api";
import { getDict, isLocale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo";

type P = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const d = getDict(lang).shows;
  return pageMetadata(lang, { title: d.title, description: d.description, path: "/shows" });
}

export default async function Shows({ params }: P) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const d = getDict(lang);
  const shows = await getShows(lang);
  return (
    <div className="detail">
      <h1>{d.shows.title}</h1>
      <p className="meta">{d.shows.description}</p>
      {shows === null ? <p className="empty" role="status">{d.videos.unavailable}</p>
        : shows.length === 0 ? <p className="empty" role="status">{d.shows.empty}</p>
        : <div className="show-grid">{shows.map((s) => <ShowCard key={s.slug} show={s} lang={lang} dict={d} />)}</div>}
    </div>
  );
}
