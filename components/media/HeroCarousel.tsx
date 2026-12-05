"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import Icon from "@/components/ui/Icon";

export type Slide = { slug: string; href: string; title: string; description: string; kicker: string; meta: string; visual: React.ReactNode };
type Labels = { region: string; watch: string; prev: string; next: string; goTo: string };

// Hero editorial "A la une" (espace sombre). Rotation automatique desactivee si l'utilisateur prefere moins d'animations,
// pendant le survol et pendant la navigation clavier.
export default function HeroCarousel({ slides, labels }: { slides: Slide[]; labels: Labels }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const n = slides.length;
  useEffect(() => {
    if (n < 2 || paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((v) => (v + 1) % n), 8000);
    return () => clearInterval(t);
  }, [n, paused]);
  const s = slides[i];
  if (!s) return null;
  const go = (k: number) => setI((k + n) % n);
  return (
    <div className="hero-carousel" role="region" aria-roledescription="carousel" aria-label={labels.region}
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
      <div className="hero-visual" key={s.slug}>{s.visual}</div>
      <div className="hero-caption" aria-live={paused ? "polite" : "off"}>
        <p className="eyebrow">{s.kicker}</p>
        <h2>{s.title}</h2>
        <p className="hero-desc">{s.description}</p>
        <p className="hero-meta">{s.meta}</p>
        <Link className="btn" href={s.href}><Icon name="play" size={16} /> {labels.watch}</Link>
      </div>
      {n > 1 && (
        <div className="hero-controls">
          <button type="button" className="car-btn" aria-label={labels.prev} onClick={() => go(i - 1)}><Icon name="chevronLeft" size={20} strokeWidth={2.4} /></button>
          <div className="dots">
            {slides.map((x, k) => <button key={x.slug} type="button" aria-label={`${labels.goTo} ${k + 1}`} aria-current={k === i ? "true" : undefined} onClick={() => setI(k)} />)}
          </div>
          <button type="button" className="car-btn" aria-label={labels.next} onClick={() => go(i + 1)}><Icon name="chevronRight" size={20} strokeWidth={2.4} /></button>
        </div>
      )}
    </div>
  );
}
