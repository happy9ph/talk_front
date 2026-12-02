"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import ShareButton from "./ShareButton";
import Thumb from "./Thumb";
import type { Locale } from "@/lib/i18n";

export type Slide = {
  slug: string; title: string; description: string; thumbnail: string | null;
  typeLabel: string; duration: string; date: string;
  categories: { slug: string; name: string }[]; languages: string[]; hasSubtitles: boolean;
};
export type HeroLabels = {
  featured: string; watch: string; share: string; copied: string; prev: string; next: string;
  goTo: string; pause: string; play: string; languages: string; subtitles: string;
};

const INTERVAL = 8000;

export default function HeroCarousel({ slides, lang, labels }: { slides: Slide[]; lang: Locale; labels: HeroLabels }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const touchX = useRef<number | null>(null);
  const many = slides.length > 1;

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const on = () => setReduced(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  useEffect(() => {
    if (!many || paused || reduced) return;
    const t = setInterval(() => setI((v) => (v + 1) % slides.length), INTERVAL);
    return () => clearInterval(t);
  }, [many, paused, reduced, slides.length]);

  const go = (n: number) => setI((n + slides.length) % slides.length);

  return (
    <section className="hero-stage" aria-roledescription="carousel" aria-label={labels.featured}
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}
      onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => {
        if (touchX.current === null || !many) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        if (Math.abs(dx) > 50) go(i + (dx < 0 ? 1 : -1));
        touchX.current = null;
      }}>
      {slides.map((s, idx) => (
        <article key={s.slug} className={`slide${idx === i ? " active" : ""}`} inert={idx !== i} aria-roledescription="slide" aria-label={`${idx + 1} / ${slides.length}`}>
          <Thumb src={s.thumbnail} className="slide-bg" />
          <div className="slide-shade" />
          <div className="container slide-body">
            <span className="eyebrow"><span className="dot" aria-hidden="true" />{labels.featured} · {s.typeLabel}</span>
            <h1>{s.title}</h1>
            <div className="meta-row">
              {s.duration && <span>{s.duration}</span>}
              {s.date && <span>{s.date}</span>}
              <span className="langs" aria-label={labels.languages}>{s.languages.map((l) => <b key={l}>{l.toUpperCase()}</b>)}</span>
              {s.hasSubtitles && <span className="badge">{labels.subtitles}</span>}
            </div>
            <p className="desc">{s.description}</p>
            <div className="cta-row">
              <Link className="btn lg" href={`/${lang}/videos/${s.slug}`}><span aria-hidden="true">▶</span> {labels.watch}</Link>
              <ShareButton title={s.title} path={`/${lang}/videos/${s.slug}`} label={labels.share} copiedLabel={labels.copied} />
            </div>
            {s.categories.length > 0 && (
              <ul className="tags">{s.categories.map((c) => <li key={c.slug}><Link href={`/${lang}/videos?category=${c.slug}`}>{c.name}</Link></li>)}</ul>
            )}
          </div>
        </article>
      ))}
      {many && (
        <div className="hero-ctrl container">
          <div className="dots" role="group" aria-label={labels.goTo}>
            {slides.map((s, idx) => (
              <button key={s.slug} type="button" className={idx === i ? "on" : ""} aria-label={`${labels.goTo} ${idx + 1}`} aria-current={idx === i} onClick={() => go(idx)} />
            ))}
          </div>
          <div className="arrows">
            <button type="button" className="icon-btn" aria-label={labels.prev} onClick={() => go(i - 1)}>‹</button>
            <button type="button" className="icon-btn" aria-label={labels.next} onClick={() => go(i + 1)}>›</button>
          </div>
        </div>
      )}
      {many && !reduced && (
        <button type="button" className="sr-only-btn" onClick={() => setPaused((v) => !v)} aria-pressed={paused}>{paused ? labels.play : labels.pause}</button>
      )}
    </section>
  );
}
