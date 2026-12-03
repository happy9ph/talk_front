"use client";
import Link from "next/link";
import { useEffect, useState } from "react";

export type Slide = { slug: string; title: string; description: string; image: string | null; tag: string; duration: string };
type Labels = { region: string; watch: string; prev: string; next: string; goTo: string };

// Carrousel "A la une" alimente par /hero (contenus choisis par l'administration). Pas de defilement automatique
// si l'utilisateur prefere moins d'animations, ni pendant le survol ou le focus clavier.
export default function HeroCarousel({ slides, lang, labels }: { slides: Slide[]; lang: string; labels: Labels }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const n = slides.length;
  useEffect(() => {
    if (n < 2 || paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((v) => (v + 1) % n), 7000);
    return () => clearInterval(t);
  }, [n, paused]);
  const s = slides[i] ?? slides[0];
  if (!s) return null;
  const go = (k: number) => setI((k + n) % n);
  const chev = (d: string) => <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;
  return (
    <div className="carousel" role="region" aria-roledescription="carousel" aria-label={labels.region}
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
      {s.image && /* eslint-disable-next-line @next/next/no-img-element */ <img key={s.slug} src={s.image} alt="" />}
      <div className="caption" aria-live={paused ? "polite" : "off"}>
        <div className="tags"><span className="tag">{s.tag}</span>{s.duration && <span className="tag">{s.duration}</span>}</div>
        <h2>{s.title}</h2>
        {s.description && <p className="desc">{s.description}</p>}
        <Link className="btn" href={`/${lang}/videos/${s.slug}`}>▶ {labels.watch}</Link>
      </div>
      {n > 1 && (
        <>
          <button type="button" className="car-btn l" aria-label={labels.prev} onClick={() => go(i - 1)}>{chev("m15 6-6 6 6 6")}</button>
          <button type="button" className="car-btn r" aria-label={labels.next} onClick={() => go(i + 1)}>{chev("m9 6 6 6-6 6")}</button>
          <div className="dots">
            {slides.map((x, k) => <button key={x.slug} type="button" aria-label={`${labels.goTo} ${k + 1}`} aria-current={k === i ? "true" : undefined} onClick={() => setI(k)} />)}
          </div>
        </>
      )}
    </div>
  );
}
