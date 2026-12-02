import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ContentCard from "@/components/ContentCard";
import { formatDuration, getContent, listContents } from "@/lib/api";
import { LOCALE_NAMES, getDict, isLocale, type Locale } from "@/lib/i18n";
import { OG_LOCALE, alternatesFor } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ lang: string; slug: string }> }): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isLocale(lang)) return {};
  const c = await getContent(lang, slug);
  if (!c) return {};
  return {
    title: c.title, description: c.description.slice(0, 160), alternates: alternatesFor(lang, `/videos/${slug}`),
    openGraph: { title: c.title, description: c.description.slice(0, 160), url: `/${lang}/videos/${slug}`, locale: OG_LOCALE[lang], siteName: "Talk The Talk", type: "video.other", images: c.thumbnail_url ? [c.thumbnail_url] : [] },
  };
}

export default async function Detail({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  const { lang, slug } = await params;
  if (!isLocale(lang)) notFound();
  const d = getDict(lang);
  const c = await getContent(lang, slug);
  if (!c) notFound();
  const related = await listContents(lang, { type: c.content_type, limit: 5 });
  const others = (related?.items ?? []).filter((x) => x.id !== c.id).slice(0, 4);
  const typeLabel = (d.types as Record<string, string>)[c.content_type] ?? c.content_type;
  const date = c.published_at ? new Date(c.published_at).toLocaleDateString(lang, { dateStyle: "long" }) : null;
  return (
    <div className="container detail">
      <Link href={`/${lang}/videos`} className="meta">← {d.detail.back}</Link>
      <div className="player" style={{ marginTop: 16 }}>
        {c.youtube_video_id && (
          <iframe title={c.title} src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(c.youtube_video_id)}`}
            allow="accelerometer; encrypted-media; picture-in-picture; fullscreen" allowFullScreen loading="lazy" referrerPolicy="strict-origin-when-cross-origin" />
        )}
      </div>
      <p className="eyebrow" style={{ color: "var(--accent)", marginTop: 20 }}>{typeLabel}{c.show && <> · <Link href={`/${lang}/shows/${c.show.slug}`} className="show-link">{d.detail.show} : {c.show.name}</Link></>}</p>
      <h1 style={{ margin: "4px 0 10px" }}>{c.title}</h1>
      <div className="meta">
        {date && <span>{date}</span>}
        {c.duration_seconds ? <span>{formatDuration(c.duration_seconds)}</span> : null}
        <span>{d.detail.originalLanguage} : {LOCALE_NAMES[c.original_language as Locale] ?? c.original_language}</span>
        {c.categories.map((x) => <Link key={x.slug} href={`/${lang}/videos?category=${x.slug}`}>#{x.name}</Link>)}
      </div>
      {c.speakers.length > 0 && <p className="meta"><strong>{d.detail.speakers} :</strong> {c.speakers.map((s) => s.name).join(", ")}</p>}
      {c.language !== lang && <p className="notice">{d.detail.notTranslated}</p>}
      {c.ai_generated && <p className="notice">{d.detail.aiNotice}</p>}
      {c.bible_reference && <p className="meta"><strong>{d.detail.reference} :</strong> {c.bible_reference}</p>}
      <div className="prose">{c.description}</div>
      {others.length > 0 && (
        <section style={{ marginTop: 48 }}>
          <h2>{d.detail.related}</h2>
          <div className="cards">{others.map((x) => <ContentCard key={x.id} c={x} lang={lang} dict={d} />)}</div>
        </section>
      )}
    </div>
  );
}
