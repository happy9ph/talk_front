"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Icon from "@/components/ui/Icon";
import { ytEmbedUrl, ytWatchUrl } from "@/lib/utils/youtube";

const ORIGIN = "https://www.youtube-nocookie.com";
/** Lecteur charge mais muet (reseau lent, evenements bloques) : on l'affiche quand meme, la video est lisible sur le site. */
const SILENT_MS = 6000;
/** Rien n'a charge du tout : etat de repli. */
const LOAD_TIMEOUT_MS = 30000;

type Labels = { play: string; note: string; unavailable: string; openOnYoutube: string; retry: string; loading?: string };

// Lecteur YouTube "facade" : rien n'est charge depuis YouTube avant le clic (performance + confidentialite).
// Apres le clic, le lecteur integre (youtube-nocookie) est surveille via son protocole postMessage :
// si YouTube signale une erreur (video supprimee, privee, integration interdite) ou ne charge pas,
// un etat de repli propre remplace le lecteur casse. La lecture reste sur le site ; YouTube n'est qu'un choix du visiteur. Aucun telechargement ni rehebergement.
// cover : l'affiche est la miniature officielle de la video. Elle reste visible tant que la video ne joue pas,
// avec un simple bouton lecture (sans voile ni texte par-dessus l'image).
// onEnded : appele quand la video est terminee (lecture enchainee d'une liste de videos).
export default function VideoPlayer({ youtubeId, title, labels, poster, cover = false, playlistId, autoStart = false, onEnded }: {
  youtubeId: string; title: string; labels: Labels; poster: React.ReactNode; cover?: boolean; playlistId?: string; autoStart?: boolean; onEnded?: () => void;
}) {
  // autoStart : lecteur ouvert par un geste explicite (bouton "Regarder"), la lecture demarre tout de suite.
  const [state, setState] = useState<"idle" | "loading" | "ready" | "error">(autoStart ? "loading" : "idle");
  const frame = useRef<HTMLIFrameElement>(null);
  const [loaded, setLoaded] = useState(false);
  const endedRef = useRef(onEnded);
  useEffect(() => { endedRef.current = onEnded; }, [onEnded]);
  const live = state === "loading" || state === "ready";

  useEffect(() => {
    if (!live) return;
    let ended = false;
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== ORIGIN || e.source !== frame.current?.contentWindow) return;
      let data: { event?: string; info?: unknown } | null = null;
      try { data = typeof e.data === "string" ? JSON.parse(e.data) : e.data; } catch { return; }
      if (data?.event === "onError") { setState("error"); return; }
      if (data?.event === "onReady" || data?.event === "infoDelivery" || data?.event === "initialDelivery") setState((s) => (s === "loading" ? "ready" : s));
      // Etat 0 = video terminee (evenement onStateChange, ou playerState dans infoDelivery).
      const info = data?.info as { playerState?: number } | number | undefined;
      const playerState = data?.event === "onStateChange" ? info : typeof info === "object" && info ? info.playerState : undefined;
      if (playerState === 0 && !ended) { ended = true; endedRef.current?.(); }
      else if (playerState === 1) ended = false;
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [live]);

  useEffect(() => {
    if (state !== "loading") return;
    const timer = loaded
      ? setTimeout(() => setState((s) => (s === "loading" ? "ready" : s)), SILENT_MS)
      : setTimeout(() => setState((s) => (s === "loading" ? "error" : s)), LOAD_TIMEOUT_MS);
    return () => clearTimeout(timer);
  }, [state, loaded]);

  // Abonnement aux evenements du lecteur (equivalent minimal de l'API IFrame, sans charger de script tiers).
  const listen = useCallback(() => {
    const w = frame.current?.contentWindow;
    if (!w) return;
    w.postMessage(JSON.stringify({ event: "listening", id: "ttt-player", channel: "widget" }), ORIGIN);
    w.postMessage(JSON.stringify({ event: "command", func: "addEventListener", args: ["onError"], id: "ttt-player", channel: "widget" }), ORIGIN);
    w.postMessage(JSON.stringify({ event: "command", func: "addEventListener", args: ["onStateChange"], id: "ttt-player", channel: "widget" }), ORIGIN);
  }, []);

  // Poignee de main repetee jusqu'a la reponse du lecteur : envoyee une seule fois, elle peut arriver avant qu'il ecoute,
  // et une video parfaitement lisible passait alors pour indisponible.
  useEffect(() => {
    if (state !== "loading" || !loaded) return;
    listen();
    const timer = setInterval(listen, 400);
    return () => clearInterval(timer);
  }, [state, loaded, listen]);

  const start = () => { setLoaded(false); setState("loading"); };
  // Video deja affichee puis choisie dans la liste : le lecteur reste monte, la demande de lecture arrive apres coup.
  useEffect(() => { if (autoStart) setState((s) => (s === "idle" ? "loading" : s)); }, [autoStart]);

  if (state === "error") {
    return (
      <div className="player is-error">
        {poster}
        <div className="player-overlay static" role="status">
          <span className="playbtn lg muted"><Icon name="info" size={28} /></span>
          <span className="player-note">{labels.unavailable}</span>
          <span className="player-actions">
            <button type="button" className="btn sm" onClick={start}>{labels.retry}</button>
            <a className="btn ghost sm" href={ytWatchUrl(youtubeId)} target="_blank" rel="noopener noreferrer">{labels.openOnYoutube}</a>
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className={`player${cover ? " has-cover" : ""}`}>
      {state === "idle" ? (
        <button type="button" className="player-facade" onClick={start} aria-label={`${labels.play} : ${title}`}>
          {poster}
          <span className="player-overlay">
            <span className="playbtn lg"><Icon name="play" size={30} /></span>
            {cover ? <span className="sr-only">{labels.note}</span> : <span className="player-note">{labels.note}</span>}
          </span>
        </button>
      ) : (
        <>
        {/* Pendant le chargement du lecteur YouTube : l'affiche reste en place, avec un indicateur de chargement,
            puis le lecteur apparait en fondu quand il est pret (plus d'ecran noir). */}
        {state === "loading" && (
          <div className="player-loading" role="status" aria-live="polite">
            <span className="pl-poster" aria-hidden="true">{poster}</span>
            <span className="pl-spinner" aria-hidden="true"><span /></span>
            <span className="sr-only">{labels.loading ?? labels.play}</span>
          </div>
        )}
        <iframe
          className={state === "ready" ? "is-ready" : undefined}
          ref={frame}
          title={title}
          src={ytEmbedUrl(youtubeId, { playlistId, origin: typeof window === "undefined" ? undefined : window.location.origin })}
          allow="accelerometer; autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
          onLoad={() => setLoaded(true)}
        />
        </>
      )}
    </div>
  );
}
