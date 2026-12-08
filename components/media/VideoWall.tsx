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
  watch: string; explore: string; pause: string; resume: string; player: PlayerLabels;
};

// Accueil : scene plein ecran facon plateforme de streaming.
// L'episode de l'emission active occupe tout le fond (fondu enchaine entre emissions), le slogan et la fiche
// de l'emission sont poses dessus, et un selecteur d'emissions a cheval sur le bord bas fait defiler la scene
// (barre de progression ; pause au survol, au clavier ou par le bouton ; aucun defilement en mouvement reduit).
// "Regarder l'episode" ouvre le lecteur en grand (fenetre modale, lecture immediate).
export default function VideoWall({ tiles, chips, allHref, slogan, labels }: {
  tiles: WallTile[]; chips: { href: string; label: string }[]; allHref: string; slogan: [string, string]; labels: Labels;
}) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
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

  const cur = tiles[active] ?? tiles[0];
  if (!cur) return null;
  const play = (t: WallTile) => (e: React.MouseEvent<HTMLElement>) => { last.current = e.currentTarget; setOpen(t); };
  // La barre de progression de l'emission active pilote le defilement : a la fin de son animation, on passe a la suivante.
  const next = () => setActive((k) => (k + 1) % tiles.length);
  const episode = tidyClipTitle(cur.sub, cur.title);
  const halted = paused || !!open;

  return (
    <div className={`hs${halted ? " is-paused" : ""}`} role="region" aria-label={labels.region}>
      <div className="hs-stage">
        <div className="hs-bg" aria-hidden="true">
          {tiles.map((t, k) => (
            <span key={t.key} className={`hs-shot${k === active ? " is-on" : ""}`}><span className="thumb"><YtImage id={t.youtubeId} priority={k === 0} /></span></span>
          ))}
        </div>

        <div className="container hs-inner">
          <div className="hs-copy">
            <p className="hs-eyebrow"><i aria-hidden="true" />Talk The Talk</p>
            <p className="hs-slogan" lang="en" aria-hidden="true"><span>{slogan[0]}</span> <em>{slogan[1]}</em></p>
            <p className="hs-intro">{labels.intro}</p>
          </div>

          <div className="hs-feature" key={cur.key} aria-live="polite">
            <p className="hs-meta">
              <span className="hs-badge">{active === 0 ? labels.newEp : labels.show}</span>
              <span className="hs-count">{String(active + 1).padStart(2, "0")} <i>/ {String(tiles.length).padStart(2, "0")}</i></span>
            </p>
            <h2 className="hs-title">{cur.title}</h2>
            <p className="hs-kicker">{cur.kicker}</p>
            <p className="hs-ep"><Icon name="play" size={11} />{episode}</p>
            <div className="hs-cta">
              <button type="button" className="hs-btn is-primary" onClick={play(cur)}>
                <Icon name="play" size={16} />{labels.watch}
              </button>
              <Link href={cur.href} className="hs-btn">{labels.more}<Icon name="arrowRight" size={16} /></Link>
            </div>
          </div>
        </div>
      </div>

      <div className="container hs-dock">
        <div className="hs-rail" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setPaused(false); }}>
          {tiles.map((t, k) => (
            <button key={t.key} type="button" className={`hs-pick tone-${t.tone % 6}${k === active ? " is-on" : ""}`} aria-current={k === active ? "true" : undefined}
              onClick={() => setActive(k)}>
              <span className="hs-pick-media"><span className="thumb"><YtImage id={t.youtubeId} /></span></span>
              <span className="hs-pick-text">
                <span className="hs-pick-k">{labels.show}</span>
                <span className="hs-pick-t">{t.title}</span>
              </span>
              <span className="hs-prog" aria-hidden="true">{k === active && <span key={`${t.key}-${active}`} onAnimationEnd={next} />}</span>
            </button>
          ))}
          <Link href={allHref} className="hs-pick hs-all">
            <span className="hs-all-ic" aria-hidden="true"><Icon name="arrowRight" size={18} /></span>
            <span className="hs-pick-text">
              <span className="hs-pick-k">{labels.library}</span>
              <span className="hs-pick-t">{labels.all}</span>
            </span>
          </Link>
        </div>
        <button type="button" className="hs-pause" aria-pressed={paused} onClick={() => setPaused((p) => !p)} aria-label={paused ? labels.resume : labels.pause} title={paused ? labels.resume : labels.pause}>
          <Icon name={paused ? "play" : "pause"} size={14} />
        </button>
      </div>

      <div className="container">
        <nav className="hs-chips" aria-label={labels.explore}>
          <span className="hs-chips-l" aria-hidden="true">{labels.explore}</span>
          <span className="hs-chips-list">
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
