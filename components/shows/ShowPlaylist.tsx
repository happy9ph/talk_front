"use client";
import { useEffect, useRef, useState } from "react";
import VideoPlayer from "@/components/media/VideoPlayer";
import YtImage from "@/components/media/YtImage";
import Icon from "@/components/ui/Icon";
import type { Locale } from "@/lib/i18n";
import type { OfficialVideo } from "@/lib/types/content";
import { formatDate } from "@/lib/utils/format";

type Labels = {
  heading: { strong: string; rest: string }; official: string; nowPlaying: string; upNext: string; autoNext: string; channel: string;
  player: { play: string; note: string; unavailable: string; openOnYoutube: string; retry: string; loading: string };
};

// Page d'une emission : liste des videos de la playlist officielle (a gauche) et lecteur (a droite, avec la fiche).
// Un clic sur une video la lance dans le lecteur ; a la fin d'une video, la suivante demarre automatiquement.
export default function ShowPlaylist({ videos, lang, title, labels, info }: {
  videos: OfficialVideo[]; title: string; lang: Locale; labels: Labels; info: React.ReactNode;
}) {
  const [current, setCurrent] = useState(0);
  const [autoStart, setAutoStart] = useState(false);
  const media = useRef<HTMLDivElement>(null);
  const video = videos[current];
  const hasNext = current < videos.length - 1;

  // Lien "Voir l'episode complet" du fil d'extraits (?v=<id>) : la video demandee est chargee dans le lecteur.
  useEffect(() => {
    const v = new URLSearchParams(window.location.search).get("v");
    const i = v ? videos.findIndex((x) => x.youtubeId === v) : -1;
    // Lecture immediate seulement apres un geste sur le site (clic depuis le fil) ; lien ouvert directement : affiche + bouton lecture.
    if (i >= 0) { setCurrent(i); setAutoStart(!!navigator.userActivation?.hasBeenActive); }
  }, [videos]);

  const play = (i: number, scroll: boolean) => {
    setCurrent(i);
    setAutoStart(true);
    // Sur mobile, le lecteur est au-dessus de la liste : on le ramene a l'ecran.
    if (scroll && media.current && media.current.getBoundingClientRect().top < 0) {
      media.current.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
    }
  };

  return (
    <>
      <section aria-labelledby="latest-title">
        <h2 id="latest-title" className="sh-title"><strong>{labels.heading.strong}</strong> {labels.heading.rest}</h2>
        <ol className="ep-list">
          {videos.map((v, i) => {
            const active = i === current;
            return (
              <li key={v.youtubeId}>
                <button type="button" className={`ep ep-official${active ? " is-current" : ""}`} aria-current={active ? "true" : undefined} onClick={() => play(i, true)}>
                  <span className="ep-thumb">
                    <span className="thumb">
                      <YtImage id={v.youtubeId} />
                      <span className="thumb-badges"><span className="badge official">{active ? labels.nowPlaying : labels.official}</span></span>
                    </span>
                  </span>
                  <span className="ep-text">
                    <strong>{v.title}</strong>
                    <small>
                      <Icon name="play" size={12} /> {i === current + 1 ? `${labels.upNext} · ` : ""}{v.publishedAt ? formatDate(v.publishedAt, lang) : labels.channel}
                    </small>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </section>

      <aside className="show-card-info" aria-label={title}>
        <div className="sci-media" ref={media}>
          <VideoPlayer key={video.youtubeId} youtubeId={video.youtubeId} cover title={video.title} autoStart={autoStart}
            onEnded={hasNext ? () => play(current + 1, false) : undefined}
            poster={<span className="thumb"><YtImage id={video.youtubeId} priority={current === 0} /></span>}
            labels={labels.player} />
        </div>
        <p className="sci-now"><span>{labels.nowPlaying}</span> {video.title}</p>
        {videos.length > 1 && <p className="sci-demo"><Icon name="info" size={14} /> {labels.autoNext}</p>}
        {info}
      </aside>
    </>
  );
}
