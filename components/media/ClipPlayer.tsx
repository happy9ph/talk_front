"use client";
import { useState } from "react";
import VideoPlayer from "./VideoPlayer";
import YtImage from "./YtImage";
import Icon from "@/components/ui/Icon";

export type Playable = { title: string; youtubeId?: string; tiktokId?: string; facebookUrl?: string; videoUrl?: string; thumbnail?: string; aspectRatio?: number };
export type ClipPlayerLabels = React.ComponentProps<typeof VideoPlayer>["labels"];

const embedOf = (v: Playable) =>
  // Sans autoplay=1, le lecteur TikTok n'annonce jamais qu'il est pret.
  v.tiktokId ? `https://www.tiktok.com/player/v1/${v.tiktokId}?autoplay=1&rel=0&description=0`
    : v.facebookUrl ? `https://www.facebook.com/plugins/video.php?${new URLSearchParams({ href: v.facebookUrl, autoplay: "true", show_text: "false" })}` : null;

/** Proportion d'affichage : TikTok et les fichiers du telephone sont verticaux sauf indication contraire. */
export const ratioOf = (v: Playable) => v.aspectRatio ?? (v.youtubeId ? 16 / 9 : 9 / 16);

// Lit sur le site une video publiee dans l'app, quelle que soit sa source : YouTube, TikTok, Facebook ou fichier.
// Rien n'est charge depuis un autre service avant le clic.
export default function ClipPlayer({ video, labels, unavailable, autoStart = false }: { video: Playable; labels: ClipPlayerLabels; unavailable: string; autoStart?: boolean }) {
  const [started, setStarted] = useState(autoStart);
  const [failed, setFailed] = useState(false);
  const style = { aspectRatio: String(ratioOf(video)) };
  if (video.youtubeId) {
    return <VideoPlayer cover autoStart={autoStart} youtubeId={video.youtubeId} title={video.title} labels={labels}
      poster={<span className="thumb"><YtImage id={video.youtubeId} /></span>} />;
  }
  /* eslint-disable-next-line @next/next/no-img-element */
  const poster = <span className="thumb">{video.thumbnail && <img src={video.thumbnail} alt="" />}</span>;
  if (failed) {
    return (
      <div className="player is-error" style={style}>
        {poster}
        <div className="player-overlay static" role="status">
          <span className="player-note">{unavailable}</span>
          <button type="button" className="btn sm" onClick={() => setFailed(false)}>{labels.retry}</button>
        </div>
      </div>
    );
  }
  if (!started) {
    return (
      <div className="player has-cover" style={style}>
        <button type="button" className="player-facade" onClick={() => setStarted(true)} aria-label={`${labels.play} : ${video.title}`}>
          {poster}
          <span className="player-overlay"><span className="playbtn lg"><Icon name="play" size={30} /></span></span>
        </button>
      </div>
    );
  }
  const embed = embedOf(video);
  return (
    <div className="player" style={style}>
      {embed ? (
        <iframe className="is-ready" src={embed} title={video.title} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
      ) : (
        <video src={video.videoUrl} poster={video.thumbnail} controls autoPlay playsInline aria-label={video.title} onError={() => setFailed(true)} />
      )}
    </div>
  );
}
