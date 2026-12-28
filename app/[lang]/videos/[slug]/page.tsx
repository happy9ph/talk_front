import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ContentCard from "@/components/content/ContentCard";
import Thumb from "@/components/content/Thumb";
import ShareButton from "@/components/media/ShareButton";
import VideoPlayer from "@/components/media/VideoPlayer";
import YoutubeLink from "@/components/media/YoutubeLink";
import YtImage from "@/components/media/YtImage";
import JsonLd from "@/components/seo/JsonLd";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Icon from "@/components/ui/Icon";
import { LOCALE_NAMES, getDict, isLocale } from "@/lib/i18n";
import { TYPE_SECTION, sectionHref } from "@/lib/routes";
import { contentService } from "@/lib/services";
import { pageMetadata } from "@/lib/seo";
import type { ContentType } from "@/lib/types/content";
import { formatDate, formatDurationLong, isoDuration } from "@/lib/utils/format";
import { fmt } from "@/lib/utils/text";
import { ytWatchUrl } from "@/lib/utils/youtube";

type P = { params: Promise<{ lang: string; slug: string }> };

// Slugs connus pre-generes ; un slug inconnu declenche notFound() et la page 404 localisee.
export async function generateStaticParams() {
  return (await contentService.listSlugs()).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isLocale(lang)) return {};
  const c = await contentService.getBySlug(lang, slug);
  if (!c) return {};
  return pageMetadata(lang, `/videos/${slug}`, c.title, c.description.slice(0, 160), {
    openGraph: { type: c.youtubeId ? "video.other" : "article", ...(c.thumbnail ? { images: [c.thumbnail] } : {}) },
    // Contenu de demonstration : jamais indexe, meme une fois le site ouvert aux moteurs.
    ...(c.isDemo ? { robots: { index: false, follow: true } } : {}),
  });
}

const NAV_KEY: Record<ContentType, "videos" | "preachings" | "teachings" | "podcasts" | "bibleStories"> = {
  video: "videos", preaching: "preachings", teaching: "teachings", podcast: "podcasts", "bible-story": "bibleStories",
};

export default async function DetailPage({ params }: P) {
  const { lang, slug } = await params;
  if (!isLocale(lang)) notFound();
  const d = getDict(lang);
  const c = await contentService.getBySlug(lang, slug);
  if (!c) notFound();
  const [related, speakers, categories, series] = await Promise.all([
    contentService.getRelated(lang, c, 4), contentService.getSpeakers(lang), contentService.getCategories(lang),
    c.series ? contentService.getPodcastSeries(lang) : Promise.resolve([]),
  ]);
  const speaker = speakers.find((s) => s.slug === c.speaker);
  const serie = series.find((s) => s.slug === c.series);
  const cats = categories.filter((k) => c.categories.includes(k.slug));
  const section = NAV_KEY[c.type];
  const typeLabel = d.types[c.type];
  const spk = Object.fromEntries(speakers.map((s) => [s.slug, s.name]));
  const poster = <Thumb c={c} typeLabel={typeLabel} showDuration={false} priority variant="hero" />;

  // Donnees structurees : uniquement pour un contenu reel (jamais pour les donnees de demonstration).
  const jsonLd = !c.isDemo && c.youtubeId ? {
    "@context": "https://schema.org", "@type": "VideoObject", name: c.title, description: c.description,
    uploadDate: c.publishedAt, duration: isoDuration(c.durationSeconds), inLanguage: c.language,
    thumbnailUrl: c.thumbnail ? [c.thumbnail] : undefined, embedUrl: `https://www.youtube-nocookie.com/embed/${c.youtubeId}`,
  } : null;

  return (
    <article className="detail">
      {jsonLd && <JsonLd data={jsonLd} />}
      <div className="detail-stage dark">
        <div className="container">
          <Breadcrumbs label={d.a11y.breadcrumb} items={[
            { href: `/${lang}`, label: d.nav.home }, { href: `/${lang}/${TYPE_SECTION[c.type]}`, label: d.nav[section] }, { label: c.title },
          ]} />
          {c.youtubeId ? (
            <VideoPlayer cover youtubeId={c.youtubeId} title={c.title} poster={<span className="thumb"><YtImage id={c.youtubeId} priority /></span>} labels={{ play: d.detail.play, note: d.detail.playerNote, unavailable: c.isDemo ? d.detail.demoUnavailable : d.detail.videoUnavailable, openOnYoutube: d.detail.openOnYoutube, retry: d.detail.retry, loading: d.detail.loadingVideo }} />
          ) : c.videoUrl ? (
            <div className="player"><video controls playsInline preload="metadata" src={c.videoUrl} poster={c.thumbnail} aria-label={c.title} /></div>
          ) : c.audioUrl ? (
            <div className="player">
              {poster}
              <audio className="player-audio" controls preload="metadata" src={c.audioUrl} aria-label={c.title} />
            </div>
          ) : (
            <div className="player">
              {poster}
              <div className="player-overlay static" role="note">
                <span className="playbtn lg muted"><Icon name={c.type === "podcast" ? "podcast" : "video"} size={28} /></span>
                <span className="player-note">{c.type === "podcast" ? d.detail.audioUnavailable : d.detail.noVideo}</span>
              </div>
            </div>
          )}
          {c.isDemo && c.youtubeId && <p className="demo-note"><Icon name="info" size={16} /> {d.detail.demoVideo}</p>}
        </div>
      </div>

      <div className="container detail-body">
        <div className="detail-main">
          <p className="eyebrow">{typeLabel}{serie ? ` · ${serie.title} · ${fmt(d.podcasts.episode, { n: c.episode ?? 1 })}` : ""}</p>
          <h1>{c.title}</h1>
          <div className="detail-actions">
            <ShareButton title={c.title} label={d.detail.share} copiedLabel={d.detail.shareCopied} failedLabel={d.detail.shareFailed} />
            {c.youtubeId && !c.isDemo && <YoutubeLink href={ytWatchUrl(c.youtubeId)} label={d.detail.openOnYoutube} />}
            {c.isDemo && <span className="badge demo">{d.detail.demoBadge}</span>}
            {c.aiGenerated && <span className="badge ai">{d.detail.aiBadge}</span>}
          </div>
          {c.aiGenerated && <p className="notice ai" role="note"><Icon name="sparkle" size={16} /> {d.detail.aiNotice}</p>}
          <h2 className="sr-only">{d.detail.about}</h2>
          <p className="detail-desc">{c.description}</p>
          {c.bibleReference && <p className="scripture"><Icon name="bible-story" size={18} /> <span><strong>{d.detail.reference} :</strong> {c.bibleReference}</span></p>}
          <Link href={sectionHref(lang, c.type)} className="back-link"><Icon name="chevronLeft" size={16} /> {d.detail.back} · {d.nav[section]}</Link>
        </div>

        <aside className="detail-facts" aria-label={d.detail.about}>
          <dl>
            <div><dt>{d.detail.published}</dt><dd>{formatDate(c.publishedAt, lang, "long")}</dd></div>
            {c.durationSeconds ? <div><dt>{d.detail.duration}</dt><dd>{formatDurationLong(c.durationSeconds)}</dd></div> : null}
            {speaker && <div><dt>{d.detail.speaker}</dt><dd><Link href={`/${lang}/preachings?speaker=${speaker.slug}#catalog`}>{speaker.name}</Link><small>{speaker.role}</small></dd></div>}
            {!speaker && c.speakerName && <div><dt>{d.detail.speaker}</dt><dd>{c.speakerName}</dd></div>}
            {c.show && c.showTitle && <div><dt>{d.detail.show}</dt><dd><Link href={`/${lang}/shows/${c.show}`}>{c.showTitle}</Link></dd></div>}
            {serie && <div><dt>{d.detail.series}</dt><dd><Link href={`/${lang}/podcasts`}>{serie.title}</Link></dd></div>}
            <div><dt>{d.detail.originalLanguage}</dt><dd>{LOCALE_NAMES[c.language]}</dd></div>
            {c.subtitles?.length ? <div><dt>{d.detail.subtitles}</dt><dd>{c.subtitles.map((l) => LOCALE_NAMES[l]).join(", ")}</dd></div> : null}
            {cats.length > 0 && (
              <div><dt>{d.detail.category}</dt><dd className="chips">{cats.map((k) => <Link key={k.slug} className="chip sm" href={`/${lang}/search?category=${k.slug}`}>{k.name}</Link>)}</dd></div>
            )}
          </dl>
        </aside>
      </div>

      {related.length > 0 && (
        <section className="block alt" aria-labelledby="related-title">
          <div className="container">
            <div className="section-heading"><div><h2 id="related-title">{d.detail.related}</h2></div></div>
            <div className="cards">{related.map((r) => <ContentCard key={r.id} c={r} lang={lang} dict={d} speakerName={r.speaker ? spk[r.speaker] : undefined} />)}</div>
          </div>
        </section>
      )}
    </article>
  );
}
