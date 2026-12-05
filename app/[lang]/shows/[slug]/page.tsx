import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Thumb from "@/components/content/Thumb";
import VideoPlayer from "@/components/media/VideoPlayer";
import ShowArt from "@/components/shows/ShowArt";
import ShowHeader from "@/components/shows/ShowHeader";
import Icon from "@/components/ui/Icon";
import { getDict, isLocale } from "@/lib/i18n";
import { contentHref } from "@/lib/routes";
import { CHANNEL_NAME } from "@/lib/config";
import { contentService } from "@/lib/services";
import { ytThumb } from "@/lib/utils/youtube";
import { pageMetadata } from "@/lib/seo";
import { formatDate, formatDuration } from "@/lib/utils/format";
import { fmt } from "@/lib/utils/text";

type P = { params: Promise<{ lang: string; slug: string }> };

export async function generateStaticParams() {
  return (await contentService.getShows("fr")).map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isLocale(lang)) return {};
  const s = await contentService.getShow(lang, slug);
  return s ? pageMetadata(lang, `/shows/${slug}`, s.title, s.description) : {};
}

// Accueil d'une emission : derniers programmes a gauche, fiche de l'emission a droite (avec la derniere video en lecture directe).
export default async function ShowPage({ params }: P) {
  const { lang, slug } = await params;
  if (!isLocale(lang)) notFound();
  const d = getDict(lang);
  const show = await contentService.getShow(lang, slug);
  if (!show) notFound();
  const latest = show.episodes.slice(0, Math.max(0, 6 - show.videos.length));
  const officialLead = show.videos[0];
  const demoLead = show.episodes.find((e) => e.youtubeId);
  const lead = officialLead ? { youtubeId: officialLead.youtubeId, title: officialLead.title, isDemo: false } : demoLead && { youtubeId: demoLead.youtubeId!, title: demoLead.title, isDemo: demoLead.isDemo };
  return (
    <>
      <ShowHeader show={show} lang={lang} d={d} current="home" />
      <div className="show-home">
        <div className="container sh-layout">
          <section aria-labelledby="latest-title">
            <h2 id="latest-title" className="sh-title"><strong>{d.shows.latestStrong}</strong> {d.shows.latestRest}</h2>
            {latest.length + show.videos.length ? (
              <ol className="ep-list">
                {show.videos.map((v) => (
                  <li key={v.youtubeId}>
                    <a href={`https://www.youtube.com/watch?v=${encodeURIComponent(v.youtubeId)}${show.playlistId ? `&list=${encodeURIComponent(show.playlistId)}` : ""}`}
                      className="ep ep-official" target="_blank" rel="noopener noreferrer">
                      <span className="ep-thumb">
                        <span className="thumb">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={ytThumb(v.youtubeId)} className="yt" alt="" loading="lazy" decoding="async" />
                          <span className="thumb-badges"><span className="badge official">{d.shows.official}</span></span>
                        </span>
                      </span>
                      <span className="ep-text">
                        <strong>{v.title}</strong>
                        <small><Icon name="play" size={12} /> {d.detail.openOnYoutube} · {CHANNEL_NAME}</small>
                      </span>
                    </a>
                  </li>
                ))}
                {latest.map((e) => (
                  <li key={e.id}>
                    <Link href={contentHref(lang, e.slug)} className="ep">
                      <span className="ep-thumb"><Thumb c={e} typeLabel={d.types[e.type]} demoLabel={d.detail.demoBadge} aiLabel={d.detail.aiBadge} /></span>
                      <span className="ep-text">
                        <strong>{e.title}</strong>
                        <small>{d.types[e.type]} · {formatDate(e.publishedAt, lang)}{e.durationSeconds ? ` · ${formatDuration(e.durationSeconds)}` : ""}</small>
                      </span>
                    </Link>
                  </li>
                ))}
              </ol>
            ) : <p className="state">{d.shows.noEpisodes}</p>}
            {show.episodes.length > latest.length && (
              <Link href={`/${lang}/shows/${show.slug}/videos`} className="see-all sh-more">{d.shows.allEpisodes} <Icon name="arrowRight" size={16} /></Link>
            )}
          </section>

          <aside className="show-card-info" aria-label={show.title}>
            <div className="sci-media">
              {lead?.youtubeId ? (
                <VideoPlayer mode="direct" youtubeId={lead.youtubeId} playlistId={officialLead ? show.playlistId : undefined} title={lead.title}
                  poster={<ShowArt title={show.title} kicker={d.detail.show} tone={show.tone} image={show.image} ratio="wide" />}
                  labels={{ play: d.detail.play, note: d.detail.playerNote, unavailable: lead.isDemo ? d.detail.demoUnavailable : d.detail.videoUnavailable, openOnYoutube: d.detail.openOnYoutube, retry: d.detail.retry }} />
              ) : <ShowArt title={show.title} kicker={d.detail.show} tone={show.tone} image={show.image} ratio="wide" />}
            </div>
            {lead?.isDemo && <p className="sci-demo"><Icon name="info" size={14} /> {d.detail.demoVideo}</p>}
            <div className="sci-body">
              <h2>{show.title}</h2>
              <p className="sci-schedule"><Icon name="clock" size={15} /> {show.schedule ?? d.shows.scheduleTbd}</p>
              <p className="sci-tagline">{show.tagline}</p>
              <p>{show.description}</p>
              <p className="sci-meta"><span className="chip sm">{show.category.name}</span> {fmt(d.shows.episodes, { count: show.episodes.length })}</p>
              {show.playlistId && (
                <a className="btn sm ghost sci-yt" href={`https://www.youtube.com/playlist?list=${encodeURIComponent(show.playlistId)}`} target="_blank" rel="noopener noreferrer">
                  <Icon name="play" size={14} /> {d.shows.playlist} · {CHANNEL_NAME}
                </a>
              )}
              <p className="show-note">{d.shows.provisional}</p>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
