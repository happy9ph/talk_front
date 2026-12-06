import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Thumb from "@/components/content/Thumb";
import VideoPlayer from "@/components/media/VideoPlayer";
import YtImage from "@/components/media/YtImage";
import ShowArt from "@/components/shows/ShowArt";
import ShowHeader from "@/components/shows/ShowHeader";
import ShowPlaylist from "@/components/shows/ShowPlaylist";
import Icon from "@/components/ui/Icon";
import { getDict, isLocale } from "@/lib/i18n";
import { contentHref } from "@/lib/routes";
import { CHANNEL_NAME } from "@/lib/config";
import { contentService } from "@/lib/services";
import { getPlaylistVideos } from "@/lib/services/youtube-playlist";
import { pageMetadata } from "@/lib/seo";
import { formatDate, formatDuration } from "@/lib/utils/format";
import { fmt } from "@/lib/utils/text";

type P = { params: Promise<{ lang: string; slug: string }> };

// Les videos de la playlist YouTube sont relues au plus une fois par heure (ISR).
export const revalidate = 3600;

export async function generateStaticParams() {
  return (await contentService.getShows("fr")).map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isLocale(lang)) return {};
  const s = await contentService.getShow(lang, slug);
  return s ? pageMetadata(lang, `/shows/${slug}`, s.title, s.description, { kicker: getDict(lang).shows.title }) : {};
}

// Accueil d'une emission : videos de la playlist officielle a gauche, lecteur + fiche de l'emission a droite.
// Sans playlist (ni video officielle), on garde l'ancien affichage : episodes (de demonstration) et lecteur.
export default async function ShowPage({ params }: P) {
  const { lang, slug } = await params;
  if (!isLocale(lang)) notFound();
  const d = getDict(lang);
  const show = await contentService.getShow(lang, slug);
  if (!show) notFound();
  const videos = await getPlaylistVideos(show.playlistId, show.videos);
  const info = (meta: string) => (
    <div className="sci-body">
      <h2>{show.title}</h2>
      <p className="sci-schedule"><Icon name="clock" size={15} /> {show.schedule ?? d.shows.scheduleTbd}</p>
      <p className="sci-tagline">{show.tagline}</p>
      <p>{show.description}</p>
      <p className="sci-meta"><span className="chip sm">{show.category.name}</span> {meta}</p>
      {show.playlistId && (
        <a className="btn sm ghost sci-yt" href={`https://www.youtube.com/playlist?list=${encodeURIComponent(show.playlistId)}`} target="_blank" rel="noopener noreferrer">
          <Icon name="play" size={14} /> {d.shows.playlist} · {CHANNEL_NAME}
        </a>
      )}
      <p className="show-note">{d.shows.provisional}</p>
    </div>
  );
  if (videos.length) {
    return (
      <>
        <ShowHeader show={show} lang={lang} d={d} current="home" />
        <div className="show-home">
          <div className="container sh-layout">
            <ShowPlaylist videos={videos} lang={lang} title={show.title}
              info={info(videos.length === 1 ? d.shows.videoOne : fmt(d.shows.videoCount, { count: videos.length }))}
              labels={{
                heading: { strong: d.shows.latestStrong, rest: d.shows.latestRest }, official: d.shows.official, nowPlaying: d.shows.nowPlaying,
                upNext: d.shows.upNext, autoNext: d.shows.autoNext, channel: CHANNEL_NAME,
                player: { play: d.detail.play, note: d.detail.playerNote, unavailable: d.detail.videoUnavailable, openOnYoutube: d.detail.openOnYoutube, retry: d.detail.retry, loading: d.detail.loadingVideo },
              }} />
          </div>
        </div>
      </>
    );
  }
  const latest = show.episodes.slice(0, 6);
  const demoLead = show.episodes.find((e) => e.youtubeId);
  const lead = demoLead && { youtubeId: demoLead.youtubeId!, title: demoLead.title, isDemo: demoLead.isDemo };
  return (
    <>
      <ShowHeader show={show} lang={lang} d={d} current="home" />
      <div className="show-home">
        <div className="container sh-layout">
          <section aria-labelledby="latest-title">
            <h2 id="latest-title" className="sh-title"><strong>{d.shows.latestStrong}</strong> {d.shows.latestRest}</h2>
            {latest.length ? (
              <ol className="ep-list">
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
                <VideoPlayer youtubeId={lead.youtubeId} cover title={lead.title}
                  poster={<span className="thumb"><YtImage id={lead.youtubeId} priority /></span>}
                  labels={{ play: d.detail.play, note: d.detail.playerNote, unavailable: lead.isDemo ? d.detail.demoUnavailable : d.detail.videoUnavailable, openOnYoutube: d.detail.openOnYoutube, retry: d.detail.retry, loading: d.detail.loadingVideo }} />
              ) : <ShowArt title={show.title} kicker={d.detail.show} tone={show.tone} image={show.image} ratio="wide" />}
            </div>
            {lead?.isDemo && <p className="sci-demo"><Icon name="info" size={14} /> {d.detail.demoVideo}</p>}
            {info(fmt(d.shows.episodes, { count: show.episodes.length }))}
          </aside>
        </div>
      </div>
    </>
  );
}
