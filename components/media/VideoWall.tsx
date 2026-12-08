"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import VideoPlayer from "@/components/media/VideoPlayer";
import YtImage from "@/components/media/YtImage";
import Icon from "@/components/ui/Icon";
import { tidyClipTitle } from "@/lib/utils/clips";
import "./wall.css";

export type WallTile = { key: string; title: string; kicker: string; sub: string; tone: number; youtubeId: string; playlistId?: string; href: string };
type PlayerLabels = { play: string; note: string; unavailable: string; openOnYoutube: string; retry: string };
type Labels = {
  region: string; intro: string; newEp: string; play: string; more: string; all: string; allText: string; show: string; library: string; close: string;
  watch: string; shows: string; explore: string; player: PlayerLabels;
};

// Accueil "mur video" : le slogan en tres grand avec deux appels a l'action, puis une scene cinema :
// halo ambiant tire de l'episode a la une, mosaique de grandes tuiles (vraies miniatures), carte "Toutes les videos".
// Un clic sur une tuile ouvre le lecteur en grand (fenetre modale, lecture immediate).
export default function VideoWall({ tiles, chips, allHref, showsHref, slogan, labels }: {
  tiles: WallTile[]; chips: { href: string; label: string }[]; allHref: string; showsHref: string; slogan: [string, string]; labels: Labels;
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
  // Reflet lumineux qui suit la souris sur la tuile survolee (souris uniquement, aucun effet au toucher).
  const spot = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const tile = (e.target as HTMLElement).closest<HTMLElement>(".tile");
    if (!tile) return;
    const r = tile.getBoundingClientRect();
    tile.style.setProperty("--mx", `${((e.clientX - r.left) / r.width) * 100}%`);
    tile.style.setProperty("--my", `${((e.clientY - r.top) / r.height) * 100}%`);
  };
  const lead = tiles[0];

  return (
    <div className="wall-wrap" role="region" aria-label={labels.region}>
      <div className="container">
        <div className="wall-head">
          <div className="wall-title">
            <p className="wall-eyebrow"><i aria-hidden="true" />Talk The Talk</p>
            <p className="wall-slogan" lang="en" aria-hidden="true">
              <span>{slogan[0]}</span>
              <em>{slogan[1]}
                <svg className="wall-swash" viewBox="0 0 300 20" preserveAspectRatio="none" aria-hidden="true">
                  <path d="M4 14 C 70 4, 150 3, 296 9" />
                </svg>
              </em>
            </p>
          </div>
          <div className="wall-aside">
            <p className="wall-intro">{labels.intro}</p>
            <div className="wall-cta">
              {lead && (
                <button type="button" className="wall-btn is-primary" onClick={play(lead)}>
                  <span className="wb-ic" aria-hidden="true"><Icon name="play" size={13} /></span>{labels.watch}
                </button>
              )}
              <Link href={showsHref} className="wall-btn">{labels.shows}<Icon name="arrowRight" size={16} /></Link>
            </div>
          </div>
        </div>

        <div className="wall-stage">
          {lead && <span className="wall-amb" aria-hidden="true"><span className="thumb"><YtImage id={lead.youtubeId} /></span></span>}
          <div className={`wall wall-${tiles.length}`} onPointerMove={spot}>
            {tiles.map((t, k) => {
              const isLead = k === 0;
              const episode = tidyClipTitle(t.sub, t.title);
              return (
                <article key={t.key} className={`tile tone-${t.tone % 6}${isLead ? " tile-lead" : ""}`}>
                  <button type="button" className="tile-hit" onClick={play(t)} aria-label={`${labels.play} : ${t.sub}`}>
                    <span className="thumb"><YtImage id={t.youtubeId} priority={isLead} /></span>
                    <span className="tile-play" aria-hidden="true"><Icon name="play" size={isLead ? 22 : 16} /></span>
                  </button>
                  <span className="tile-shine" aria-hidden="true" />
                  {isLead ? <span className="tile-new">{labels.newEp}</span> : <span className="tile-n" aria-hidden="true">{String(k + 1).padStart(2, "0")}</span>}
                  <div className="tile-lab">
                    <span className="tile-k"><i aria-hidden="true" />{labels.show}</span>
                    <h2 className="tile-title">{t.title}</h2>
                    <p className="tile-sub">{t.kicker}</p>
                    {isLead && (
                      <>
                        <p className="tile-ep"><span className="te-bar" aria-hidden="true" />{episode}</p>
                        <span className="tile-acts">
                          <span className="tile-cta" aria-hidden="true"><Icon name="play" size={14} />{labels.play}</span>
                          <Link href={t.href} className="tile-more">{labels.more} <Icon name="arrowRight" size={14} /></Link>
                        </span>
                      </>
                    )}
                  </div>
                </article>
              );
            })}
            <Link href={allHref} className="tile tile-all">
              <span className="ta-grid" aria-hidden="true" />
              <span className="ta-fan" aria-hidden="true">
                {tiles.slice(0, 3).map((t) => <span key={t.key} className="ta-card"><span className="thumb"><YtImage id={t.youtubeId} /></span></span>)}
              </span>
              <span className="tile-shine" aria-hidden="true" />
              <span className="tile-lab">
                <span className="tile-k"><i aria-hidden="true" />{labels.library}</span>
                <span className="ta-row">
                  <span className="tile-title">{labels.all}</span>
                  <span className="ta-go" aria-hidden="true"><Icon name="arrowRight" size={18} /></span>
                </span>
                <span className="tile-sub">{labels.allText}</span>
              </span>
            </Link>
          </div>
        </div>

        <nav className="wall-chips" aria-label={labels.explore}>
          <span className="wc-label" aria-hidden="true">{labels.explore}</span>
          <span className="wc-list">
            {chips.map((c, k) => <Link key={c.href} href={c.href} className={k === 0 ? "is-on" : undefined}>{c.label}</Link>)}
          </span>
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
