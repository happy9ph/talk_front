"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import VideoPlayer from "@/components/media/VideoPlayer";
import YtImage from "@/components/media/YtImage";
import Icon from "@/components/ui/Icon";
import { tidyClipTitle } from "@/lib/utils/clips";
import "./wall.css";

export type WallTile = { key: string; title: string; kicker: string; sub: string; tone: number; youtubeId: string; playlistId?: string; href: string };
/** Prochain rendez-vous, deja mis en forme cote serveur (pas de date relative recalculee au navigateur). */
export type WallEvent = { title: string; summary: string; href: string; day: string; month: string; when: string; live?: string };
type PlayerLabels = { play: string; note: string; unavailable: string; openOnYoutube: string; retry: string };
type Labels = {
  region: string; intro: string; newEp: string; play: string; all: string; allText: string; shows: string; library: string; close: string;
  watch: string; more: string; explore: string; langs: string; next: string; church: string; player: PlayerLabels;
};

// Accueil : "tableau de widgets" sur fond photo.
// L'episode a la une occupe tout le fond ; le slogan est centre en haut ; dessous, des cartes en verre
// (regarder, emissions, prochain rendez-vous, message de bienvenue, bibliotheque, chiffres) apparaissent
// une a une a l'arrivee, et leur contenu (lignes, bulles, avatars) se pose ensuite. Tout est coupe en mouvement reduit.
export default function VideoWall({ tiles, chips, allHref, showsHref, next, slogan, labels }: {
  tiles: WallTile[]; chips: { href: string; label: string }[]; allHref: string; showsHref: string; next?: WallEvent; slogan: [string, string]; labels: Labels;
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

  const lead = tiles[0];
  if (!lead) return null;
  const others = tiles.slice(1, 3);
  const play = (t: WallTile) => (e: React.MouseEvent<HTMLElement>) => { last.current = e.currentTarget; setOpen(t); };
  const d = (n: number) => ({ "--d": n }) as React.CSSProperties;

  return (
    <div className="wb" role="region" aria-label={labels.region}>
      <div className="wb-stage">
        <span className="wb-bg" aria-hidden="true" />

        <div className="container wb-inner">
          <header className="wb-head">
            <p className="wb-eyebrow">Talk The Talk</p>
            <p className="wb-slogan" lang="en" aria-hidden="true"><span>{slogan[0]}</span> <em>{slogan[1]}</em></p>
            <p className="wb-church">{labels.church}</p>
          </header>

          <div className="wb-grid">
            {/* 1. Regarder l'episode a la une */}
            <button type="button" className="w w-watch" style={d(0)} onClick={play(lead)}>
              <span className="ww-bg" aria-hidden="true"><span className="thumb"><YtImage id={lead.youtubeId} priority /></span></span>
              <span className="w-new">{labels.newEp}</span>
              <span className="ww-ic" aria-hidden="true"><Icon name="play" size={22} /></span>
              <span className="ww-t">{labels.watch}</span>
              <span className="ww-s">{tidyClipTitle(lead.sub, lead.title)}</span>
            </button>

            {/* 2. Les emissions, presentees comme une liste de conversations */}
            <section className="w w-shows" style={d(1)} aria-label={labels.shows}>
              <div className="w-top"><h2 className="w-h">{labels.shows}</h2><Link href={showsHref} className="w-ico" aria-label={labels.shows}><Icon name="arrowRight" size={16} /></Link></div>
              <ul className="ws-list">
                {tiles.slice(0, 3).map((t, k) => (
                  <li key={t.key} style={{ "--i": k } as React.CSSProperties}>
                    <button type="button" className="ws-row" onClick={play(t)} aria-label={`${labels.play} : ${t.sub}`}>
                      <span className="ws-av"><span className="thumb"><YtImage id={t.youtubeId} /></span></span>
                      <span className="ws-txt"><span className="ws-t">{t.title}</span><span className="ws-s">{t.kicker}</span></span>
                      <span className="ws-go" aria-hidden="true"><Icon name="play" size={11} /></span>
                    </button>
                  </li>
                ))}
              </ul>
              <Link href={showsHref} className="ws-more">{labels.more}</Link>
            </section>

            {/* 3. Prochain rendez-vous */}
            <Link href={next?.href ?? allHref} className="w w-next" style={d(2)}>
              <span className="w-top"><span className="w-h">{next ? labels.next : labels.all}</span><span className="w-ico" aria-hidden="true"><Icon name="chevronRight" size={16} /></span></span>
              {next ? (
                <>
                  <span className="wn-t">{next.title}</span>
                  <span className="wn-s">{next.when}</span>
                  <span className="wn-sum">{next.summary}</span>
                  <span className="wn-foot">
                    <span className="wn-date" aria-hidden="true"><b>{next.day}</b>{next.month}</span>
                    {next.live && <span className="wn-live"><i aria-hidden="true" />{next.live}</span>}
                  </span>
                </>
              ) : <span className="wn-s">{labels.allText}</span>}
            </Link>

            {/* 4. Message de bienvenue : les bulles arrivent l'une apres l'autre */}
            <section className="w w-chat" style={d(3)} aria-label="Talk The Talk">
              <div className="w-top">
                <span className="wc-who"><span className="wc-av" aria-hidden="true">TT</span><span className="w-h">Talk The Talk</span></span>
                <span className="wc-dots" aria-hidden="true">•••</span>
              </div>
              <p className="wc-b b1" lang="en">{slogan[0]} {slogan[1]}</p>
              <p className="wc-b b2">{labels.intro}</p>
              <p className="wc-b b3"><span className="wc-typing" aria-hidden="true"><i /><i /><i /></span><span className="wc-msg">{labels.allText}</span></p>
            </section>

            {/* 5. Bibliotheque : deux images cote a cote */}
            <Link href={allHref} className="w w-lib" style={d(4)}>
              <span className="w-h wl-h">{labels.all}</span>
              <span className="wl-pics">
                {others.map((t) => <span key={t.key} className="wl-pic"><span className="thumb"><YtImage id={t.youtubeId} /></span></span>)}
              </span>
              <span className="wl-go" aria-hidden="true"><Icon name="arrowRight" size={16} /></span>
            </Link>

            {/* 6. En chiffres (donnees reelles : nombre d'emissions et de langues) */}
            <section className="w w-stats" style={d(5)} aria-label={labels.library}>
              <h2 className="w-h">{labels.library}</h2>
              <p className="wst-s">Talk The Talk</p>
              <div className="wst-row">
                <span className="wst"><span className="wst-ic" aria-hidden="true"><Icon name="video" size={18} /></span><b>{tiles.length}</b><small>{labels.shows}</small></span>
                <span className="wst"><span className="wst-ic" aria-hidden="true"><Icon name="globe" size={18} /></span><b>4</b><small>{labels.langs}</small></span>
              </div>
            </section>
          </div>
        </div>
      </div>

      <div className="container">
        <nav className="wb-chips" aria-label={labels.explore}>
          <span className="wb-chips-l" aria-hidden="true">{labels.explore}</span>
          <span className="wb-chips-list">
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
