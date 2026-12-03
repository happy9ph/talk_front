import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ContentCard from "@/components/ContentCard";
import ShareButton from "@/components/ShareButton";
import { formatDuration, getContent, isoDuration, listContents } from "@/lib/api";
import { LOCALE_NAMES, getDict, isLocale, type Locale } from "@/lib/i18n";
import { typeHref } from "@/lib/routes";
import { pageAlternates } from "@/lib/seo";

type P = { params: Promise<{ lang: string; slug: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isLocale(lang)) return {};
  const c = await getContent(lang, slug);
  if (!c) return {};
  const desc = (c.description || c.title).slice(0, 160);
  return {
    title: c.title, description: desc, alternates: pageAlternates(lang, `/videos/${slug}`),
    openGraph: { type: "video.other", title: c.title, description: desc, images: c.thumbnail_url ? [c.thumbnail_url] : [] },
  };
}

export default async function Detail({ params }: P) {
  const { lang, slug } = await params;
  if (!isLocale(lang)) notFound();
  const d = getDict(lang);
  const c = await getContent(lang, slug);
  if (!c) notFound();
  const related = await listContents(lang, { type: c.content_type, limit: 5 });
  const others = (related?.items ?? []).filter((x) => x.id !== c.id).slice(0, 4);
  const typeLabel = (d.types as Record<string, string>)[c.content_type] ?? c.content_type;
  const date = c.published_at ? new Date(c.published_at).toLocaleDateString(lang, { dateStyle: "long", timeZone: "UTC" }) : null;
  // Donnees structurees : uniquement quand les informations sont reelles (video YouTube + date de publication).
  const jsonLd = c.youtube_video_id && c.published_at ? {
    "@context": "https://schema.org", "@type": "VideoObject", name: c.title, description: (c.description || c.title).slice(0, 500),
    thumbnailUrl: c.thumbnail_url ? [c.thumbnail_url] : undefined, uploadDate: c.published_at, duration: isoDuration(c.duration_seconds),
    embedUrl: `https://www.youtube.com/embed/${encodeURIComponent(c.youtube_video_id)}`, inLanguage: c.original_language,
  } : null;
  return (
    <div className="container detail">
      {jsonLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />}
      <Link href={typeHref(lang, c.content_type)} className="meta">← {d.detail.back}</Link>
      <div className="player" style={{ marginTop: 16 }}>
        {c.youtube_video_id ? (
          <iframe title={c.title} src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(c.youtube_video_id)}?rel=0`}
            allow="accelerometer; encrypted-media; picture-in-picture; fullscreen" allowFullScreen loading="lazy" referrerPolicy="strict-origin-when-cross-origin" />
        ) : <div className="none">{d.detail.noVideo}</div>}
      </div>
      <p className="eyebrow" style={{ marginTop: 24 }}>{typeLabel}</p>
      <h1>{c.title}</h1>
      <div className="meta">
        {date && <span>{date}</span>}
        {c.duration_seconds ? <span>{formatDuration(c.duration_seconds)}</span> : null}
        <span>{d.detail.originalLanguage} : {LOCALE_NAMES[c.original_language as Locale] ?? c.original_language}</span>
        {c.categories.map((x) => <Link key={x.slug} href={`/${lang}/videos?category=${x.slug}`}>#{x.name}</Link>)}
      </div>
      <div className="detail-actions"><ShareButton title={c.title} label={d.detail.share} copiedLabel={d.detail.shareCopied} /></div>
      {c.speakers.length > 0 && (
        <p className="meta"><strong>{d.detail.speakers} :</strong>{" "}
          {c.speakers.map((s, i) => <span key={s.slug}>{i > 0 && ", "}<Link href={`/${lang}/videos?speaker=${s.slug}`} style={{ textDecoration: "underline" }}>{s.name}</Link></span>)}
        </p>
      )}
      {c.language !== lang && <p className="notice">{d.detail.notTranslated}</p>}
      {c.ai_generated && <p className="notice">{d.detail.aiNotice}</p>}
      {c.bible_reference && <p className="meta"><strong>{d.detail.reference} :</strong> {c.bible_reference}</p>}
      <div className="prose pre" style={{ marginTop: 16 }}>{c.description}</div>
      {others.length > 0 && (
        <section style={{ marginTop: 56 }}>
          <h2>{d.detail.related}</h2>
          <div className="cards" style={{ marginTop: 20 }}>{others.map((x) => <ContentCard key={x.id} c={x} lang={lang} dict={d} />)}</div>
        </section>
      )}
    </div>
  );
}
