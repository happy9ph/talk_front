"use client";
import "./clips.css";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import Icon from "@/components/ui/Icon";
import type { Clip, Locale } from "@/lib/types/content";
import { fmt } from "@/lib/utils/text";
import { ytThumb } from "@/lib/utils/youtube";

const ORIGIN = "https://www.youtube-nocookie.com";

export type ClipLabels = {
  title: string; back: string; feedLabel: string; mute: string; unmute: string; pause: string; play: string; fullEpisode: string; allShows: string;
  share: string; shareCopied: string; shareFailed: string; prev: string; next: string; position: string; swipeHint: string; unavailable: string;
  openOnYoutube: string; tapToPlay: string;
};

// Fil d'extraits verticaux plein ecran, facon "shorts" : un extrait par ecran, defilement par glissement (scroll-snap),
// lecture automatique sans le son de l'extrait visible (un seul lecteur YouTube charge a la fois), bouton son, partage,
// lien vers l'episode complet. Sur ordinateur : colonne 9:16 centree, fleches et raccourcis clavier.
// Mouvement reduit : pas de lecture automatique ni de defilement anime.
export default function ClipFeed({ clips, lang, labels, backHref, showsHref }: {
  clips: Clip[]; lang: Locale; labels: ClipLabels; backHref: string; showsHref: string;
}) {
  const feed = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [muted, setMuted] = useState(true);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [moved, setMoved] = useState(false);
  const [status, setStatus] = useState("");

  // Plein ecran : l'en-tete, le pied de page et la carte flottante sont masques, la page ne defile plus derriere le fil.
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add("clips-open");
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    return () => root.classList.remove("clips-open");
  }, []);

  const slides = useCallback(() => Array.from(feed.current?.querySelectorAll<HTMLElement>(".clip") ?? []), []);

  // Lien partage (?c=<id>) : on ouvre le fil directement sur cet extrait.
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("c");
    const i = id ? clips.findIndex((c) => c.id === id) : -1;
    if (i > 0) { slides()[i]?.scrollIntoView({ block: "start" }); setActive(i); }
  }, [clips, slides]);

  // Extrait visible : celui qui occupe la majeure partie de l'ecran.
  useEffect(() => {
    const els = slides();
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.index));
    }, { root: feed.current, threshold: 0.6 });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [slides, clips.length]);

  // L'adresse suit l'extrait affiche (sans navigation), pour pouvoir le partager ou y revenir.
  useEffect(() => {
    setPaused(false);
    if (active > 0) setMoved(true);
    const c = clips[active];
    if (!c) return;
    const url = new URL(window.location.href);
    url.searchParams.set("c", c.id);
    window.history.replaceState(window.history.state, "", url);
  }, [active, clips]);

  const goTo = useCallback((i: number) => {
    const el = slides()[Math.max(0, Math.min(clips.length - 1, i))];
    el?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  }, [slides, clips.length, reduced]);

  // Clavier : fleches / J-K pour changer d'extrait, M pour le son, Espace pour lecture-pause.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const t = e.target as HTMLElement;
      const control = t.closest("a, button, input, textarea, select");
      if (e.key === "ArrowDown" || e.key === "PageDown" || e.key === "j") { e.preventDefault(); goTo(active + 1); }
      else if (e.key === "ArrowUp" || e.key === "PageUp" || e.key === "k") { e.preventDefault(); goTo(active - 1); }
      else if (e.key === "m") setMuted((m) => !m);
      else if (e.key === " " && !control) { e.preventDefault(); setPaused((p) => !p); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, goTo]);

  async function share(c: Clip) {
    const url = `${window.location.origin}/${lang}/clips?c=${encodeURIComponent(c.id)}`;
    if (typeof navigator.share === "function") {
      try { await navigator.share({ title: c.title, url }); } catch { /* partage annule */ }
      return;
    }
    try { await navigator.clipboard.writeText(url); setStatus(labels.shareCopied); } catch { setStatus(labels.shareFailed); }
    setTimeout(() => setStatus(""), 2400);
  }

  return (
    <div className="clips-root">
      <div className="clips-top">
        <Link href={backHref} className="clips-icon" aria-label={labels.back}><Icon name="chevronLeft" size={24} strokeWidth={2.2} /></Link>
        <h1 className="clips-title">{labels.title}</h1>
        <span className="clips-pos" aria-hidden="true">{active + 1}/{clips.length}</span>
      </div>

      <div className="clip-feed" ref={feed} role="region" aria-label={labels.feedLabel} aria-roledescription="feed">
        {clips.map((c, i) => (
          <ClipSlide key={c.id} clip={c} index={i} count={clips.length} active={i === active} near={Math.abs(i - active) <= 1}
            muted={muted} paused={paused} reduced={reduced} labels={labels} showsHref={showsHref}
            onMute={() => setMuted((m) => !m)} onTogglePlay={() => setPaused((p) => !p)} onShare={() => share(c)} />
        ))}
      </div>

      {clips.length > 1 && (
        <div className="clips-nav">
          <button type="button" className="clips-icon" onClick={() => goTo(active - 1)} disabled={active === 0} aria-label={labels.prev}><Icon name="chevronUp" size={24} strokeWidth={2.2} /></button>
          <button type="button" className="clips-icon" onClick={() => goTo(active + 1)} disabled={active === clips.length - 1} aria-label={labels.next}><Icon name="chevronDown" size={24} strokeWidth={2.2} /></button>
        </div>
      )}

      {clips.length > 1 && !moved && !reduced && <p className="clips-hint" aria-hidden="true"><Icon name="chevronUp" size={18} strokeWidth={2.4} />{labels.swipeHint}</p>}
      <p className="clips-toast" role="status" aria-live="polite">{status}</p>
    </div>
  );
}

function ClipSlide({ clip, index, count, active, near, muted, paused, reduced, labels, showsHref, onMute, onTogglePlay, onShare }: {
  clip: Clip; index: number; count: number; active: boolean; near: boolean; muted: boolean; paused: boolean; reduced: boolean; labels: ClipLabels; showsHref: string;
  onMute: () => void; onTogglePlay: () => void; onShare: () => void;
}) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState(false);
  const [progress, setProgress] = useState(0);
  // Mouvement reduit : la video ne demarre qu'au toucher.
  const [started, setStarted] = useState(false);
  const live = active && (started || !reduced) && !error;

  useEffect(() => { if (!active) { setReady(false); setProgress(0); setStarted(false); setError(false); } }, [active]);

  // Lecteur qui ne repond pas (reseau, video retiree) : etat de repli propre au lieu d'un chargement sans fin.
  useEffect(() => {
    if (!live || ready) return;
    const timer = setTimeout(() => setError(true), 15000);
    return () => clearTimeout(timer);
  }, [live, ready]);

  const cmd = useCallback((func: string, args: unknown[] = []) => {
    frame.current?.contentWindow?.postMessage(JSON.stringify({ event: "command", func, args, id: clip.id, channel: "widget" }), ORIGIN);
  }, [clip.id]);

  // Evenements du lecteur YouTube (protocole postMessage de l'API IFrame, sans script tiers).
  useEffect(() => {
    if (!live) return;
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== ORIGIN || e.source !== frame.current?.contentWindow) return;
      let data: { event?: string; info?: unknown } | null = null;
      try { data = typeof e.data === "string" ? JSON.parse(e.data) : e.data; } catch { return; }
      if (data?.event === "onError") { setError(true); return; }
      if (data?.event === "onReady" || data?.event === "initialDelivery") setReady(true);
      const info = (data?.event === "infoDelivery" && typeof data.info === "object" ? data.info : null) as { playerState?: number; currentTime?: number; duration?: number } | null;
      const state = data?.event === "onStateChange" ? (data.info as number) : info?.playerState;
      if (state === 1) setReady(true);
      // Fin de l'extrait : il reprend au debut, comme une boucle.
      if (state === 0) { cmd("seekTo", [clip.start ?? 0, true]); cmd("playVideo"); }
      if (info?.currentTime !== undefined) {
        const from = clip.start ?? 0;
        const to = clip.end ?? info.duration ?? 0;
        if (to > from) setProgress(Math.min(1, Math.max(0, (info.currentTime - from) / (to - from))));
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [live, cmd, clip.start, clip.end]);

  useEffect(() => { if (ready) { if (muted) cmd("mute"); else { cmd("unMute"); cmd("setVolume", [100]); } } }, [muted, ready, cmd]);
  useEffect(() => { if (ready) cmd(paused ? "pauseVideo" : "playVideo"); }, [paused, ready, cmd]);

  const onLoad = () => {
    const w = frame.current?.contentWindow;
    if (!w) return;
    w.postMessage(JSON.stringify({ event: "listening", id: clip.id, channel: "widget" }), ORIGIN);
    for (const ev of ["onReady", "onError", "onStateChange"]) {
      w.postMessage(JSON.stringify({ event: "command", func: "addEventListener", args: [ev], id: clip.id, channel: "widget" }), ORIGIN);
    }
  };

  const id = encodeURIComponent(clip.youtubeId);
  const params = new URLSearchParams({ autoplay: "1", mute: "1", controls: "0", playsinline: "1", rel: "0", modestbranding: "1", iv_load_policy: "3", enablejsapi: "1", disablekb: "1" });
  if (clip.start) params.set("start", String(clip.start));
  if (clip.end) params.set("end", String(clip.end));
  if (typeof window !== "undefined") params.set("origin", window.location.origin);
  const toneClass = clip.show ? ` tone-${clip.show.tone % 6}` : "";
  const thumb = ytThumb(clip.youtubeId, "hq");

  const tap = () => {
    if (!live) { setError(false); setStarted(true); return; }
    onTogglePlay();
  };
  const showPaused = live && ready && paused;

  return (
    <section className={`clip is-${clip.format}${active ? " is-active" : ""}`} data-index={index} aria-label={fmt(labels.position, { index: index + 1, count })}
      aria-current={active ? "true" : undefined}>
      <div className="clip-stage">
        {/* Fond : miniature floutee (les videos horizontales sont centrees dessus). Chargee seulement pres de l'ecran. */}
        {near && <span className="clip-bg" style={{ backgroundImage: `url(${thumb})` }} aria-hidden="true" />}
        <div className="clip-media">
          {near && (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img className="clip-poster" src={thumb} alt="" loading={index < 2 ? "eager" : "lazy"} decoding="async" />
          )}
          {live && (
            <iframe ref={frame} className={ready ? "is-ready" : undefined} title={clip.title} tabIndex={-1}
              src={`${ORIGIN}/embed/${id}?${params.toString()}`}
              allow="autoplay; encrypted-media; picture-in-picture" referrerPolicy="strict-origin-when-cross-origin" onLoad={onLoad} />
          )}
          {live && !ready && <span className="clip-spinner" aria-hidden="true" />}
        </div>

        {/* Couche tactile au-dessus du lecteur : elle laisse passer le glissement vers le fil et gere lecture-pause. */}
        <button type="button" className="clip-tap" onClick={tap} aria-label={!live ? `${labels.play} : ${clip.title}` : paused ? labels.play : labels.pause}
          tabIndex={active ? 0 : -1}>
          {(!live || showPaused) && !error && (
            <span className="clip-bigplay"><Icon name="play" size={34} />{!live && reduced && <small>{labels.tapToPlay}</small>}</span>
          )}
        </button>

        {error && (
          <div className="clip-error" role="status">
            <Icon name="info" size={26} />
            <p>{labels.unavailable}</p>
            <a className="btn sm light" href={`https://www.youtube.com/watch?v=${id}`} target="_blank" rel="noopener noreferrer">{labels.openOnYoutube}</a>
          </div>
        )}

        <div className="clip-info">
          {clip.show && <span className={`clip-show${toneClass}`}>{clip.show.title}</span>}
          <h2 className="clip-h">{clip.title}</h2>
          <Link href={clip.episodeHref ?? showsHref} className="clip-cta" tabIndex={active ? 0 : -1}>
            <Icon name="play" size={14} /> {clip.episodeHref ? labels.fullEpisode : labels.allShows} <Icon name="arrowRight" size={15} />
          </Link>
        </div>

        <div className="clip-rail">
          <button type="button" className="clips-icon lg" onClick={onMute} aria-pressed={!muted} aria-label={muted ? labels.unmute : labels.mute} tabIndex={active ? 0 : -1}>
            <Icon name={muted ? "volumeOff" : "volume"} size={24} strokeWidth={2} />
          </button>
          <button type="button" className="clips-icon lg" onClick={onShare} aria-label={labels.share} tabIndex={active ? 0 : -1}>
            <Icon name="share" size={22} strokeWidth={2} />
          </button>
        </div>

        <span className="clip-progress" aria-hidden="true"><span style={{ transform: `scaleX(${progress})` }} /></span>
      </div>
    </section>
  );
}
