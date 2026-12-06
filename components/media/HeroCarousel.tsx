"use client";
import Link from "next/link";
import { useState } from "react";
import VideoPlayer from "@/components/media/VideoPlayer";
import YtImage from "@/components/media/YtImage";
import Icon from "@/components/ui/Icon";

export type Slide = { slug: string; href: string; title: string; description: string; kicker: string; meta: string; visual: React.ReactNode; youtubeId?: string; playlistId?: string; demoNote?: string };
type PlayerLabels = { play: string; note: string; unavailable: string; openOnYoutube: string; retry: string };
type Labels = { region: string; watch: string; prev: string; next: string; goTo: string; player: PlayerLabels };

// "A la une", version cinema : l'image du programme actif occupe tout le fond (assombrie, sous l'en-tete transparent),
// le texte est a gauche, et a droite une pile de cartes : le programme actif devant, les suivants superposes derriere.
// Un clic sur une carte ou sur le sommaire la fait passer devant. Pas de rotation automatique.
export default function HeroCarousel({ slides, labels }: { slides: Slide[]; labels: Labels }) {
  const [i, setI] = useState(0);
  const s = slides[i];
  if (!s) return null;
  const peeks = Array.from({ length: Math.min(2, slides.length - 1) }, (_, d) => {
    const k = (i + d + 1) % slides.length;
    return { x: slides[k], k };
  });
  const art = (x: Slide, priority?: boolean) => (x.youtubeId ? <span className="thumb"><YtImage id={x.youtubeId} priority={priority} /></span> : x.visual);
  return (
    <div className="hero cine" role="region" aria-roledescription="carousel" aria-label={labels.region}>
      <div className="cine-backdrop" aria-hidden="true" key={`bg-${s.slug}`}>{art(s, true)}</div>
      <div className="container cine-inner">
        <div className="cine-copy" aria-live="polite" key={`copy-${s.slug}`}>
          <p className="eyebrow">{s.kicker}</p>
          <h2><Link href={s.href}>{s.title}</Link></h2>
          <p className="hero-desc">{s.description}</p>
          <p className="hero-meta">{s.meta}</p>
          {s.demoNote && <p className="hero-demo"><Icon name="info" size={14} /> {s.demoNote}</p>}
          <div className="cine-actions">
            <Link className="btn lg" href={s.href}><Icon name="play" size={16} /> {labels.watch}</Link>
            {slides.length > 1 && (
              <span className="cine-steps">
                <button type="button" className="icon-btn round" aria-label={labels.prev} onClick={() => setI((i - 1 + slides.length) % slides.length)}><Icon name="chevronLeft" size={18} /></button>
                <span className="cine-count">{String(i + 1).padStart(2, "0")} <span>/ {String(slides.length).padStart(2, "0")}</span></span>
                <button type="button" className="icon-btn round" aria-label={labels.next} onClick={() => setI((i + 1) % slides.length)}><Icon name="chevronRight" size={18} /></button>
              </span>
            )}
          </div>
        </div>

        <div className="hero-deck" style={{ "--peeks": peeks.length } as React.CSSProperties}>
          {peeks.map(({ x, k }, depth) => (
            <button key={x.slug} type="button" className={`deck-card depth-${depth + 1}`} onClick={() => setI(k)} aria-label={`${labels.goTo} ${k + 1} : ${x.title}`}>
              {art(x)}
              <span className="deck-label"><span>{x.kicker}</span></span>
            </button>
          )).reverse()}
          {s.youtubeId ? (
            <div className="hero-visual hero-video deck-front" key={s.slug}>
              <VideoPlayer cover youtubeId={s.youtubeId} playlistId={s.playlistId} title={s.title} poster={art(s, true)} labels={labels.player} />
            </div>
          ) : (
            <Link href={s.href} className="hero-visual deck-front" key={s.slug} tabIndex={-1} aria-hidden="true">
              {s.visual}
              <span className="hero-play"><Icon name="play" size={22} /></span>
            </Link>
          )}
        </div>
      </div>

      {slides.length > 1 && (
        <div className="container">
          <ol className="cine-index">
            {slides.map((x, k) => (
              <li key={x.slug}>
                <button type="button" aria-current={k === i ? "true" : undefined} aria-label={`${labels.goTo} ${k + 1} : ${x.title}`} onClick={() => setI(k)}>
                  <span className="ci-thumb">{art(x)}</span>
                  <span className="hi-text"><span className="hi-kicker">{x.kicker}</span><span className="hi-title">{x.title}</span></span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}
