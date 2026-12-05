"use client";
import { useState } from "react";
import Icon from "@/components/ui/Icon";

// Lecteur YouTube "facade" : rien n'est charge depuis YouTube avant le clic (performance + confidentialite).
// Domaine youtube-nocookie, lecture integree conforme aux conditions de YouTube (aucun telechargement ni rehebergement).
export default function VideoPlayer({ youtubeId, title, playLabel, note, poster }: {
  youtubeId: string; title: string; playLabel: string; note: string; poster: React.ReactNode;
}) {
  const [active, setActive] = useState(false);
  const id = encodeURIComponent(youtubeId);
  return (
    <div className="player">
      {active ? (
        <iframe
          title={title}
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1`}
          allow="accelerometer; autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      ) : (
        <button type="button" className="player-facade" onClick={() => setActive(true)} aria-label={`${playLabel} : ${title}`}>
          {poster}
          <span className="player-overlay">
            <span className="playbtn lg"><Icon name="play" size={30} /></span>
            <span className="player-note">{note}</span>
          </span>
        </button>
      )}
    </div>
  );
}
