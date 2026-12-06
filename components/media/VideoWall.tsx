"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import VideoPlayer from "@/components/media/VideoPlayer";
import YtImage from "@/components/media/YtImage";
import Icon from "@/components/ui/Icon";

export type WallTile = { key: string; title: string; kicker: string; sub: string; youtubeId: string; playlistId?: string; href: string };
type PlayerLabels = { play: string; note: string; unavailable: string; openOnYoutube: string; retry: string };
type Labels = { region: string; intro: string; newEp: string; play: string; more: string; all: string; allText: string; close: string; player: PlayerLabels };

// Accueil "mur video" : le slogan en tres grand, puis une mosaique de grandes tuiles avec les vraies miniatures
// des episodes. Un clic sur une tuile ouvre le lecteur en grand (fenetre modale, lecture immediate).
export default function VideoWall({ tiles, chips, allHref, slogan, labels }: {
  tiles: WallTile[]; chips: { href: string; label: string }[]; allHref: string; slogan: [string, string]; labels: Labels;
}) {
  const [open, setOpen] = useState<WallTile | null>(null);
  const dialog = useRef<HTMLDivElement>(null);
  const last = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const back = last.current;
    dialog.current?.querySelector<HTMLElement>("button")?.focus();
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(null); };
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; back?.focus(); };
  }, [open]);

  const play = (t: WallTile) => (e: React.MouseEvent<HTMLElement>) => { last.current = e.currentTarget; setOpen(t); };
  const [lead, ...rest] = tiles;
  return (
    <div className="wall-wrap" role="region" aria-label={labels.region}>
      <div className="container">
        <div className="wall-head">
          <p className="wall-slogan" lang="en" aria-hidden="true"><span>{slogan[0]}</span><em>{slogan[1]}</em></p>
          <p className="wall-intro">{labels.intro}</p>
        </div>

        <div className={`wall wall-${tiles.length}`}>
          {[lead, ...rest].filter(Boolean).map((t, k) => (
            <article key={t.key} className={`tile${k === 0 ? " tile-lead" : ""}`}>
              <button type="button" className="tile-hit" onClick={play(t)} aria-label={`${labels.play} : ${t.sub}`}>
                <span className="thumb"><YtImage id={t.youtubeId} priority={k === 0} /></span>
                <span className="tile-play"><Icon name="play" size={k === 0 ? 26 : 20} /></span>
              </button>
              <div className="tile-lab">
                {k === 0 && <span className="tile-new">{labels.newEp}</span>}
                <h2 className="tile-title">{t.title}</h2>
                <p className="tile-sub">{t.kicker}</p>
                <Link href={t.href} className="tile-more">{labels.more} <Icon name="arrowRight" size={14} /></Link>
              </div>
            </article>
          ))}
          <Link href={allHref} className="tile tile-all">
            <span className="tile-collage" aria-hidden="true">
              {tiles.map((t) => <span key={t.key} className="thumb"><YtImage id={t.youtubeId} /></span>)}
            </span>
            <span className="tile-lab">
              <span className="tile-title">{labels.all}</span>
              <span className="tile-sub">{labels.allText}</span>
            </span>
            <span className="tile-play"><Icon name="arrowRight" size={20} /></span>
          </Link>
        </div>

        <nav className="wall-chips" aria-label={labels.region}>
          {chips.map((c, k) => <Link key={c.href} href={c.href} className={k === 0 ? "is-on" : undefined}>{c.label}</Link>)}
        </nav>
      </div>

      {open && (
        <div className="stream-modal" role="dialog" aria-modal="true" aria-label={open.sub} ref={dialog} onClick={(e) => { if (e.target === e.currentTarget) setOpen(null); }}>
          <div className="sm-box">
            <button type="button" className="sm-close" aria-label={labels.close} onClick={() => setOpen(null)}><Icon name="close" size={22} /></button>
            <VideoPlayer cover autoStart youtubeId={open.youtubeId} playlistId={open.playlistId} title={open.sub}
              poster={<span className="thumb"><YtImage id={open.youtubeId} /></span>} labels={labels.player} />
          </div>
        </div>
      )}
    </div>
  );
}
