"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import VideoPlayer from "@/components/media/VideoPlayer";
import YoutubeLink from "@/components/media/YoutubeLink";
import YtImage from "@/components/media/YtImage";
import Icon from "@/components/ui/Icon";
import { tidyClipTitle } from "@/lib/utils/clips";
import { ytWatchUrl } from "@/lib/utils/youtube";
import "./wall.css";

export type WallTile = { key: string; title: string; kicker: string; sub: string; tone: number; youtubeId: string; playlistId?: string; href: string };
/** Rendez-vous de l'agenda, deja mis en forme cote serveur (pas de date relative recalculee au navigateur). */
export type WallEvent = { title: string; summary: string; href: string; day: string; month: string; time: string };
type PlayerLabels = { play: string; note: string; unavailable: string; openOnYoutube: string; retry: string };
type Links = { about: string; support: string; search: string; events: string; shows: string };
type Labels = {
  region: string; intro: string; play: string; all: string; allText: string; shows: string; showsText: string; library: string; close: string;
  watch: string; more: string; explore: string; langs: string; agenda: string; noEvent: string; church: string;
  about: string; support: string; search: string; events: string; menu: string; closeMenu: string; player: PlayerLabels;
};

// Accueil : "tableau de widgets", calque sur la reference choisie par hap (barre d'icones rondes, titre centre,
// six cartes anthracite aux coins tres arrondis) sur un fond clair en degrade. Les cartes apparaissent une a une,
// puis leur contenu se pose (lignes, bulles, avatars). Tout est coupe en mouvement reduit.
export default function VideoWall({ tiles, agenda, chips, links, allHref, slogan, labels }: {
  tiles: WallTile[]; agenda: WallEvent[]; chips: { href: string; label: string }[]; links: Links; allHref: string; slogan: [string, string]; labels: Labels;
}) {
  const [open, setOpen] = useState<WallTile | null>(null);
  // Bouton menu : fait descendre la barre de navigation (rangee en haut de l'accueil) ; l'en-tete renvoie son etat.
  const [navShown, setNavShown] = useState(false);
  useEffect(() => {
    const onState = (e: Event) => setNavShown(Boolean((e as CustomEvent<boolean>).detail));
    window.addEventListener("ttt:nav-state", onState);
    return () => window.removeEventListener("ttt:nav-state", onState);
  }, []);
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
  const pair = tiles.slice(1, 3);
  const play = (t: WallTile) => (e: React.MouseEvent<HTMLElement>) => { last.current = e.currentTarget; setOpen(t); };
  const d = (n: number) => ({ "--d": n }) as React.CSSProperties;

  return (
    <div className={`wb${navShown ? " nav-on" : ""}`} role="region" aria-label={labels.region}>
      <div className="wb-stage">
        <span className="wb-bg" aria-hidden="true" />

        <div className="container wb-inner">
          {/* Barre du haut : pastilles rondes a gauche et a droite, titre au centre */}
          <div className="wb-bar">
            <span className="wb-side">
              <Link href={links.about} className="wb-round wb-me" aria-label={labels.about}>TT</Link>
              <button type="button" className={`wb-round wb-menu${navShown ? " is-on" : ""}`} aria-label={navShown ? labels.closeMenu : labels.menu} aria-expanded={navShown}
                onClick={() => window.dispatchEvent(new CustomEvent("ttt:nav", { detail: !navShown }))}>
                <Icon name={navShown ? "close" : "menu"} size={18} />
              </button>
            </span>
            <header className="wb-head">
              <p className="wb-slogan" lang="en" aria-hidden="true"><span>{slogan[0]}</span> <em>{slogan[1]}</em></p>
              <p className="wb-church">{labels.church}</p>
            </header>
            <span className="wb-side is-end">
              <Link href={links.search} className="wb-round" aria-label={labels.search}><Icon name="search" size={17} /></Link>
              <Link href={links.events} className="wb-round" aria-label={labels.events}><Icon name="calendar" size={17} /></Link>
            </span>
          </div>

          <div className="wb-grid">
            {/* 1. Regarder : zone givree, sans cadre (comme "Start stream") */}
            <button type="button" className="w w-watch" style={d(0)} onClick={play(lead)}>
              <span className="ww-bg" aria-hidden="true"><span className="thumb"><YtImage id={lead.youtubeId} priority /></span></span>
              <span className="ww-ic" aria-hidden="true"><Icon name="video" size={24} /></span>
              <span className="ww-t">{labels.watch}</span>
              <span className="ww-s">{tidyClipTitle(lead.sub, lead.title)}</span>
            </button>

            {/* 2. Agenda, presente comme une liste de conversations (heure a droite, "Plus" en bas) */}
            <section className="w w-list" style={d(1)} aria-label={labels.agenda}>
              <div className="w-top"><h2 className="w-h">{labels.agenda}</h2><Link href={links.events} className="w-plus" aria-label={labels.events}>+</Link></div>
              {agenda.length === 0 && <p className="wl-empty"><Icon name="calendar" size={22} />{labels.noEvent}</p>}
              {agenda.length > 0 && <ul className="wl-rows">
                {agenda.slice(0, 2).map((e, k) => (
                  <li key={e.href} style={{ "--i": k } as React.CSSProperties}>
                    <Link href={e.href} className="wl-row">
                      <span className="wl-av" aria-hidden="true"><b>{e.day}</b>{e.month}</span>
                      <span className="wl-txt"><span className="wl-t">{e.title}</span><span className="wl-s">{e.summary}</span></span>
                      <span className="wl-time">{e.time}</span>
                    </Link>
                  </li>
                ))}
              </ul>}
              <Link href={links.events} className="w-more">{labels.more}</Link>
            </section>

            {/* 3. Emissions : texte + avatars empiles (comme "Near you") */}
            <Link href={links.shows} className="w w-near" style={d(2)}>
              <span className="w-top"><span className="w-h">{labels.shows}</span><span className="w-chev" aria-hidden="true"><Icon name="chevronRight" size={18} /></span></span>
              <span className="wn-s">{labels.showsText}</span>
              <span className="wn-stack">
                {tiles.slice(0, 3).map((t) => <span key={t.key} className="wn-av"><span className="thumb"><YtImage id={t.youtubeId} /></span></span>)}
                <span className="wn-av wn-count">{tiles.length}+</span>
              </span>
            </Link>

            {/* 4. Message de bienvenue en bulles (comme la carte de conversation) */}
            <section className="w w-chat" style={d(3)} aria-label="Talk The Talk">
              <div className="w-top">
                <span className="wc-who"><span className="wc-av" aria-hidden="true">TT</span><span className="w-h">Talk The Talk</span></span>
                <span className="wc-dots" aria-hidden="true">•••</span>
              </div>
              <p className="wc-b b1" lang="en">{slogan[0]} {slogan[1]}</p>
              <p className="wc-b b2"><span className="wc-typing" aria-hidden="true"><i /><i /><i /></span><span className="wc-msg">{labels.intro}</span></p>
            </section>

            {/* 5. Deux photos cote a cote (comme "It's a match!") */}
            <div className="w w-pair" style={d(4)}>
              <Link href={allHref} className="w-h wp-h">{labels.all}</Link>
              <span className="wp-pics">
                {pair.map((t) => (
                  <button key={t.key} type="button" className="wp-pic" onClick={play(t)} aria-label={`${labels.play} : ${t.sub}`}>
                    <span className="thumb"><YtImage id={t.youtubeId} /></span>
                  </button>
                ))}
              </span>
            </div>

            {/* 6. Chiffres reels, en pastilles rondes (comme "Last stream") */}
            <section className="w w-stats" style={d(5)} aria-label={labels.library}>
              <h2 className="w-h">{labels.library}</h2>
              <p className="wst-s">{labels.allText}</p>
              <div className="wst-row">
                <span className="wst"><Icon name="video" size={18} /><b>{tiles.length}</b><span className="sr-only">{labels.shows}</span></span>
                <span className="wst"><Icon name="globe" size={18} /><b>4</b><span className="sr-only">{labels.langs}</span></span>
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
            <div className="sm-cap">
              <p>{open.sub}</p>
              <YoutubeLink href={ytWatchUrl(open.youtubeId)} label={labels.player.openOnYoutube} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
