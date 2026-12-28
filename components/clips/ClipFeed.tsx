"use client";
import "./clips.css";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import YoutubeLink from "@/components/media/YoutubeLink";
import Icon from "@/components/ui/Icon";
import type { Dict } from "@/lib/i18n";
import type { Clip, Locale } from "@/lib/types/content";
import { fmt } from "@/lib/utils/text";
import { ytThumb, ytWatchUrl } from "@/lib/utils/youtube";

const ORIGIN = "https://www.youtube-nocookie.com";
const DOUBLE_TAP_MS = 280;
const READY_TIMEOUT_MS = 15000;
const SOUND_KEY = "ttt_clip_sound";
const LIKES_KEY = "ttt_clip_likes";

export type ClipLabels = Dict["clips"];

const clock = (s: number) => {
  const t = Math.max(0, Math.floor(s));
  const h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), sec = String(t % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${sec}` : `${m}:${sec}`;
};
const initials = (title: string) => {
  const w = title.split(/\s+/).filter((x) => /^[A-Za-zÀ-ÿ]/.test(x));
  return ((w[0]?.[0] ?? "") + (w.length > 1 ? w[w.length - 1][0] : "")).toUpperCase();
};

// Fil d'extraits verticaux plein ecran, facon "shorts".
// - Un extrait par ecran, accroche magnetique (scroll-snap), lecture automatique sans le son de l'extrait visible.
// - L'extrait suivant est precharge (lecteur pret, en pause) : le passage d'un extrait a l'autre est instantane.
// - Gestes : toucher = lecture/pause, double toucher = j'aime (coeur anime), barre de progression deplacable.
// - Preferences gardees : son (session), j'aime (sur l'appareil). Lien partageable par extrait (?c=).
// - Ordinateur : colonne 9:16 centree, fleches, raccourcis, apercu "A suivre". Mouvement reduit : rien ne demarre seul.
export default function ClipFeed({ clips, lang, labels, backHref, showsHref }: {
  clips: Clip[]; lang: Locale; labels: ClipLabels; backHref: string; showsHref: string;
}) {
  const feed = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [muted, setMuted] = useState(true);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  // Les lecteurs ne sont crees qu'apres l'hydratation (sinon leur chargement passe avant l'ecoute des evenements).
  const [hydrated, setHydrated] = useState(false);
  const [moved, setMoved] = useState(false);
  const [likes, setLikes] = useState<Set<string>>(() => new Set());
  const [toast, setToast] = useState("");
  const toastTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const total = clips.length + 1; // + ecran de fin
  const onEnd = active >= clips.length;

  // Plein ecran : l'en-tete, le pied de page et la carte flottante sont masques, la page ne defile plus derriere le fil.
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add("clips-open");
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    setHydrated(true);
    try {
      if (sessionStorage.getItem(SOUND_KEY) === "on") setMuted(false);
      setLikes(new Set(JSON.parse(localStorage.getItem(LIKES_KEY) ?? "[]") as string[]));
    } catch { /* stockage indisponible : valeurs par defaut */ }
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
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.index));
    }, { root: feed.current, threshold: 0.6 });
    slides().forEach((el) => io.observe(el));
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

  const say = useCallback((msg: string) => {
    setToast(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 1800);
  }, []);

  const goTo = useCallback((i: number) => {
    slides()[Math.max(0, Math.min(total - 1, i))]?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  }, [slides, total, reduced]);

  const toggleMute = useCallback(() => {
    setMuted((m) => {
      try { sessionStorage.setItem(SOUND_KEY, m ? "on" : "off"); } catch { /* ignore */ }
      return !m;
    });
  }, []);

  const setLike = useCallback((id: string, value?: boolean) => {
    setLikes((prev) => {
      const on = value ?? !prev.has(id);
      if (on === prev.has(id)) return prev;
      const next = new Set(prev);
      if (on) next.add(id); else next.delete(id);
      try { localStorage.setItem(LIKES_KEY, JSON.stringify([...next].slice(-200))); } catch { /* ignore */ }
      if (on && typeof navigator.vibrate === "function") navigator.vibrate(12);
      return next;
    });
  }, []);

  // Clavier : fleches / J-K pour changer d'extrait, M pour le son, Espace pour lecture-pause, L pour aimer.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const t = e.target as HTMLElement;
      if (t.closest("input, textarea, select")) return;
      const control = t.closest("a, button");
      if (e.key === "ArrowDown" || e.key === "PageDown" || e.key === "j") { e.preventDefault(); goTo(active + 1); }
      else if (e.key === "ArrowUp" || e.key === "PageUp" || e.key === "k") { e.preventDefault(); goTo(active - 1); }
      else if (e.key === "m") toggleMute();
      else if (e.key === "l" && clips[active]) setLike(clips[active].id);
      else if (e.key === " " && !control && !onEnd) { e.preventDefault(); setPaused((p) => !p); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, goTo, toggleMute, setLike, clips, onEnd]);

  async function share(c: Clip) {
    const url = `${window.location.origin}/${lang}/clips?c=${encodeURIComponent(c.id)}`;
    if (typeof navigator.share === "function") {
      try { await navigator.share({ title: c.title, url }); } catch { /* partage annule */ }
      return;
    }
    try { await navigator.clipboard.writeText(url); say(labels.shareCopied); } catch { say(labels.shareFailed); }
  }

  const next = clips[active + 1];

  return (
    <div className="clips-root">
      <div className="clips-top">
        <Link href={backHref} className="clips-icon" aria-label={labels.back}><Icon name="chevronLeft" size={24} strokeWidth={2.2} /></Link>
        <h1 className="clips-title">{labels.title}</h1>
        {!onEnd && <span className="clips-pos" aria-hidden="true">{active + 1}<i>/</i>{clips.length}</span>}
      </div>

      {/* Son coupe par defaut (lecture automatique) : invitation discrete a l'activer. */}
      {muted && !onEnd && (
        <button type="button" className="clips-sound" onClick={toggleMute}>
          <Icon name="volumeOff" size={17} strokeWidth={2.2} /> {labels.soundHint}
        </button>
      )}

      <div className="clip-feed" ref={feed} role="region" aria-label={labels.feedLabel} aria-roledescription="feed">
        {clips.map((c, i) => (
          <ClipSlide key={c.id} clip={c} index={i} count={clips.length}
            mode={i === active ? "active" : i === active + 1 ? "preload" : Math.abs(i - active) <= 2 ? "near" : "far"} hydrated={hydrated}
            muted={muted} paused={paused} reduced={reduced} liked={likes.has(c.id)} labels={labels} showsHref={showsHref}
            onMute={toggleMute} onTogglePlay={() => setPaused((p) => !p)} onLike={(v) => setLike(c.id, v)} onShare={() => share(c)} />
        ))}
        <section className={`clip is-end${onEnd ? " is-active" : ""}`} data-index={clips.length} aria-labelledby="clips-end-title">
          <div className="clip-stage clip-end">
            <span className="clip-end-mark" aria-hidden="true"><Icon name="check" size={30} strokeWidth={2.4} /></span>
            <h2 id="clips-end-title">{labels.endTitle}</h2>
            <p>{labels.endText}</p>
            <div className="clip-end-actions">
              <Link href={showsHref} className="btn light" tabIndex={onEnd ? 0 : -1}>{labels.allShows}</Link>
              <button type="button" className="btn ghost-light" onClick={() => goTo(0)} tabIndex={onEnd ? 0 : -1}>
                <Icon name="chevronUp" size={16} strokeWidth={2.4} /> {labels.replay}
              </button>
              <Link href={backHref} className="clip-end-home" tabIndex={onEnd ? 0 : -1}>{labels.home}</Link>
            </div>
          </div>
        </section>
      </div>

      <div className="clips-nav">
        <button type="button" className="clips-icon" onClick={() => goTo(active - 1)} disabled={active === 0} aria-label={labels.prev}><Icon name="chevronUp" size={24} strokeWidth={2.2} /></button>
        <button type="button" className="clips-icon" onClick={() => goTo(active + 1)} disabled={onEnd} aria-label={labels.next}><Icon name="chevronDown" size={24} strokeWidth={2.2} /></button>
      </div>

      {/* Ordinateur : apercu de l'extrait suivant et rappel des raccourcis. */}
      {next && (
        <button type="button" className="clips-next" onClick={() => goTo(active + 1)} aria-label={`${labels.upNext} : ${next.title}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={ytThumb(next.youtubeId, "hq")} alt="" loading="lazy" decoding="async" />
          <span><small>{labels.upNext}</small><strong>{next.title}</strong></span>
        </button>
      )}
      <p className="clips-keys">{labels.shortcuts}</p>

      {clips.length > 1 && !moved && !reduced && <p className="clips-hint" aria-hidden="true"><Icon name="chevronUp" size={18} strokeWidth={2.4} />{labels.swipeHint}</p>}
      <p className="clips-toast" role="status" aria-live="polite">{toast}</p>
    </div>
  );
}

type Mode = "active" | "preload" | "near" | "far";

function ClipSlide({ clip, index, count, mode, hydrated, muted, paused, reduced, liked, labels, showsHref, onMute, onTogglePlay, onLike, onShare }: {
  clip: Clip; index: number; count: number; mode: Mode; hydrated: boolean; muted: boolean; paused: boolean; reduced: boolean; liked: boolean; labels: ClipLabels; showsHref: string;
  onMute: () => void; onTogglePlay: () => void; onLike: (value?: boolean) => void; onShare: () => void;
}) {
  const active = mode === "active";
  const frame = useRef<HTMLIFrameElement>(null);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [played, setPlayed] = useState(false);
  const [error, setError] = useState(false);
  const [time, setTime] = useState({ cur: 0, dur: 0 });
  const [scrub, setScrub] = useState<number | null>(null);
  const [flash, setFlash] = useState<{ key: number; icon: "play" | "pause" } | null>(null);
  const [hearts, setHearts] = useState<{ id: number; x: number; y: number }[]>([]);
  // Mouvement reduit : la video ne demarre qu'au toucher.
  const [started, setStarted] = useState(false);
  const lastTap = useRef(0);
  const tapTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const idle = !reduced || started;
  // Le lecteur existe pour l'extrait visible et pour le suivant (prechargement), puis il est libere.
  const mounted = hydrated && ((active && idle) || mode === "preload") && !error;
  const wantPlay = active && idle && !paused;
  const from = clip.start ?? 0;
  const to = clip.end ?? time.dur;
  const span = to > from ? to - from : 0;
  const progress = span ? Math.min(1, Math.max(0, (time.cur - from) / span)) : 0;

  useEffect(() => { if (!mounted) { setReady(false); setPlaying(false); setPlayed(false); } }, [mounted]);
  useEffect(() => { if (mode === "far" || mode === "near") { setError(false); setStarted(false); setTime({ cur: 0, dur: 0 }); } }, [mode]);

  const cmd = useCallback((func: string, args: unknown[] = []) => {
    frame.current?.contentWindow?.postMessage(JSON.stringify({ event: "command", func, args, id: clip.id, channel: "widget" }), ORIGIN);
  }, [clip.id]);

  // Evenements du lecteur YouTube (protocole postMessage de l'API IFrame, sans script tiers).
  useEffect(() => {
    if (!mounted) return;
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== ORIGIN || e.source !== frame.current?.contentWindow) return;
      let data: { event?: string; info?: unknown } | null = null;
      try { data = typeof e.data === "string" ? JSON.parse(e.data) : e.data; } catch { return; }
      if (data?.event === "onError") { setError(true); return; }
      if (data?.event === "onReady" || data?.event === "initialDelivery") setReady(true);
      const info = (data?.event === "infoDelivery" && typeof data.info === "object" ? data.info : null) as { playerState?: number; currentTime?: number; duration?: number } | null;
      const state = data?.event === "onStateChange" ? (data.info as number) : info?.playerState;
      if (state === 1) { setReady(true); setPlaying(true); setPlayed(true); }
      else if (state === 2) setPlaying(false);
      // Fin de l'extrait : il reprend au debut, comme une boucle.
      if (state === 0) { cmd("seekTo", [from, true]); cmd("playVideo"); }
      if (info && (info.currentTime !== undefined || info.duration !== undefined)) {
        setTime((t) => ({ cur: info.currentTime ?? t.cur, dur: info.duration || t.dur }));
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [mounted, cmd, from]);

  // Lecteur qui ne repond pas (reseau, video retiree) : etat de repli propre au lieu d'un chargement sans fin.
  useEffect(() => {
    if (!active || !mounted || ready) return;
    const timer = setTimeout(() => setError(true), READY_TIMEOUT_MS);
    return () => clearTimeout(timer);
  }, [active, mounted, ready]);

  // Son et lecture pilotes depuis le fil. Un extrait quitte est mis en pause et rembobine.
  useEffect(() => { if (ready) { if (muted) cmd("mute"); else { cmd("unMute"); cmd("setVolume", [100]); } } }, [muted, ready, cmd]);
  useEffect(() => {
    if (!ready) return;
    if (wantPlay) cmd("playVideo");
    else { cmd("pauseVideo"); if (!active) { cmd("seekTo", [from, true]); setTime((t) => ({ ...t, cur: from })); } }
  }, [wantPlay, ready, active, cmd, from]);

  // Poignee de main avec le lecteur : repetee jusqu'a sa reponse (comme le fait l'API IFrame officielle),
  // pour ne jamais dependre du moment exact ou l'iframe finit de charger.
  const listen = useCallback(() => {
    const w = frame.current?.contentWindow;
    if (!w) return;
    w.postMessage(JSON.stringify({ event: "listening", id: clip.id, channel: "widget" }), ORIGIN);
    for (const ev of ["onReady", "onError", "onStateChange"]) {
      w.postMessage(JSON.stringify({ event: "command", func: "addEventListener", args: [ev], id: clip.id, channel: "widget" }), ORIGIN);
    }
  }, [clip.id]);
  useEffect(() => {
    if (!mounted || ready) return;
    const timer = setInterval(listen, 400);
    return () => clearInterval(timer);
  }, [mounted, ready, listen]);

  const id = encodeURIComponent(clip.youtubeId);
  // Pas d'autoplay dans l'adresse : le meme lecteur sert au prechargement puis a la lecture (playVideo), sans rechargement.
  const params = new URLSearchParams({ mute: "1", controls: "0", playsinline: "1", rel: "0", modestbranding: "1", iv_load_policy: "3", enablejsapi: "1", disablekb: "1", fs: "0" });
  if (clip.start) params.set("start", String(clip.start));
  if (clip.end) params.set("end", String(clip.end));
  if (typeof window !== "undefined") params.set("origin", window.location.origin);
  const thumb = ytThumb(clip.youtubeId, "hq");
  const showThumb = mode !== "far";

  const single = () => {
    if (!idle) { setStarted(true); return; }
    setFlash({ key: Date.now(), icon: paused ? "play" : "pause" });
    onTogglePlay();
  };
  // Toucher simple = lecture/pause (apres un court delai), double toucher = j'aime avec un coeur a l'endroit touche.
  const tap = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (e.detail === 0) { single(); return; } // clavier (Entree / Espace)
    const now = Date.now();
    if (now - lastTap.current < DOUBLE_TAP_MS) {
      clearTimeout(tapTimer.current);
      lastTap.current = 0;
      const box = e.currentTarget.getBoundingClientRect();
      const heart = { id: now, x: e.clientX - box.left, y: e.clientY - box.top };
      setHearts((h) => [...h, heart]);
      setTimeout(() => setHearts((h) => h.filter((x) => x.id !== heart.id)), 900);
      onLike(true);
      return;
    }
    lastTap.current = now;
    tapTimer.current = setTimeout(single, DOUBLE_TAP_MS);
  };
  useEffect(() => () => clearTimeout(tapTimer.current), []);

  const commitScrub = (v: number) => {
    const target = from + (v / 1000) * span;
    cmd("seekTo", [target, true]);
    setTime((t) => ({ ...t, cur: target }));
    setScrub(null);
  };

  const showBigPlay = active && !error && (!idle || (ready && paused));
  const shown = scrub !== null ? scrub / 1000 : progress;

  return (
    <section className={`clip is-${clip.format}${active ? " is-active" : ""}${playing ? " is-playing" : ""}${scrub !== null ? " is-scrubbing" : ""}`}
      data-index={index} aria-label={fmt(labels.position, { index: index + 1, count })} aria-current={active ? "true" : undefined}>
      <div className="clip-stage">
        {/* Fond : miniature floutee (les videos horizontales sont centrees dessus). Chargee seulement pres de l'ecran. */}
        {/* Ordinateur : halo d'ambiance autour de la colonne, aux couleurs de la video. */}
        {showThumb && <span className="clip-glow" style={{ backgroundImage: `url(${thumb})` }} aria-hidden="true" />}
        {showThumb && <span className="clip-bg" style={{ backgroundImage: `url(${thumb})` }} aria-hidden="true" />}
        <div className="clip-media">
          {showThumb && (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img className="clip-poster" src={thumb} alt="" loading={index < 2 ? "eager" : "lazy"} decoding="async" />
          )}
          {/* Le lecteur n'apparait qu'une fois la lecture lancee : jamais d'ecran noir ni d'habillage YouTube a l'arret. */}
          {mounted && (
            <iframe ref={frame} className={played ? "is-ready" : undefined} title={clip.title} tabIndex={-1} aria-hidden={!active}
              src={`${ORIGIN}/embed/${id}?${params.toString()}`}
              allow="autoplay; encrypted-media; picture-in-picture" referrerPolicy="strict-origin-when-cross-origin" onLoad={listen} />
          )}
          {active && mounted && !playing && !paused && !error && <span className="clip-spinner" aria-hidden="true" />}
        </div>

        {/* Couche tactile au-dessus du lecteur : elle laisse passer le glissement vers le fil et gere les touchers. */}
        <button type="button" className="clip-tap" onClick={tap} tabIndex={active ? 0 : -1}
          aria-label={!idle ? `${labels.play} : ${clip.title}` : paused ? labels.play : labels.pause}>
          {showBigPlay && <span className="clip-bigplay"><Icon name="play" size={34} />{!idle && <small>{labels.tapToPlay}</small>}</span>}
          {flash && !showBigPlay && <span key={flash.key} className="clip-flash" aria-hidden="true"><Icon name={flash.icon} size={30} /></span>}
          {hearts.map((h) => (
            <span key={h.id} className="clip-heart" style={{ left: h.x, top: h.y }} aria-hidden="true"><Icon name="heart" size={84} /></span>
          ))}
        </button>

        {error && (
          <div className="clip-error" role="status">
            <Icon name="info" size={26} />
            <p>{labels.unavailable}</p>
            <button type="button" className="btn sm light" onClick={() => setError(false)}>{labels.retry}</button>
            <YoutubeLink href={ytWatchUrl(clip.youtubeId)} label={labels.openOnYoutube} />
          </div>
        )}

        <div className="clip-info">
          {clip.show && (
            <Link href={`${showsHref}/${clip.show.slug}`} className="clip-show" tabIndex={active ? 0 : -1} aria-label={`${labels.show} : ${clip.show.title}`}>
              <span className={`clip-avatar tone-${clip.show.tone % 6}`} aria-hidden="true">{initials(clip.show.title)}</span>
              <span className="clip-show-text"><strong>{clip.show.title}</strong><small>Talk The Talk</small></span>
            </Link>
          )}
          <h2 className="clip-h">{clip.title}</h2>
          <Link href={clip.episodeHref ?? showsHref} className="clip-cta" tabIndex={active ? 0 : -1}>
            <Icon name="play" size={13} /> {clip.episodeHref ? labels.fullEpisode : labels.allShows} <Icon name="arrowRight" size={15} />
          </Link>
        </div>

        <div className="clip-rail">
          <button type="button" className={`clips-icon lg clip-like${liked ? " is-liked" : ""}`} onClick={() => onLike()} aria-pressed={liked}
            aria-label={liked ? labels.unlike : labels.like} tabIndex={active ? 0 : -1}>
            <Icon name="heart" size={25} strokeWidth={2} />
          </button>
          <button type="button" className="clips-icon lg" onClick={onMute} aria-pressed={!muted} aria-label={muted ? labels.unmute : labels.mute} tabIndex={active ? 0 : -1}>
            <Icon name={muted ? "volumeOff" : "volume"} size={24} strokeWidth={2} />
          </button>
          <button type="button" className="clips-icon lg" onClick={onShare} aria-label={labels.share} tabIndex={active ? 0 : -1}>
            <Icon name="share" size={22} strokeWidth={2} />
          </button>
        </div>

        {/* Barre de progression : fine pendant la lecture, elle s'epaissit au toucher et se deplace pour avancer ou reculer. */}
        <div className="clip-progress">
          {scrub !== null && span > 0 && <span className="clip-time">{clock((scrub / 1000) * span)} <i>/</i> {clock(span)}</span>}
          <span className="clip-track" aria-hidden="true"><span style={{ transform: `scaleX(${shown})` }} /></span>
          <input type="range" min={0} max={1000} step={1} value={Math.round(shown * 1000)} aria-label={labels.seek}
            aria-valuetext={span ? `${clock(time.cur - from)} / ${clock(span)}` : undefined} disabled={!active || !ready || !span} tabIndex={active ? 0 : -1}
            onPointerDown={(e) => setScrub(Number(e.currentTarget.value))}
            onChange={(e) => { const v = Number(e.currentTarget.value); if (scrub === null) commitScrub(v); else setScrub(v); }}
            onPointerUp={(e) => commitScrub(Number(e.currentTarget.value))}
            onPointerCancel={() => setScrub(null)} />
        </div>
      </div>
    </section>
  );
}
