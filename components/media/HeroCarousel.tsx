"use client";
import Link from "next/link";
import { useState } from "react";
import Icon from "@/components/ui/Icon";

export type Slide = { slug: string; href: string; title: string; description: string; kicker: string; meta: string; visual: React.ReactNode };
type Labels = { region: string; watch: string; prev: string; next: string; goTo: string };

// "A la une" : un programme a la fois, grand visuel + texte lisible a cote (jamais superpose a l'image).
// Pas de rotation automatique : le visiteur choisit dans le sommaire numerote.
export default function HeroCarousel({ slides, labels }: { slides: Slide[]; labels: Labels }) {
  const [i, setI] = useState(0);
  const s = slides[i];
  if (!s) return null;
  return (
    <div className="hero" role="region" aria-roledescription="carousel" aria-label={labels.region}>
      <div className="hero-stage">
        <Link href={s.href} className="hero-visual" key={s.slug} tabIndex={-1} aria-hidden="true">
          {s.visual}
          <span className="hero-play"><Icon name="play" size={22} /></span>
        </Link>
        <div className="hero-copy" aria-live="polite">
          <p className="eyebrow">{s.kicker}</p>
          <h2><Link href={s.href}>{s.title}</Link></h2>
          <p className="hero-desc">{s.description}</p>
          <p className="hero-meta">{s.meta}</p>
          <Link className="btn" href={s.href}><Icon name="play" size={15} /> {labels.watch}</Link>
        </div>
      </div>
      {slides.length > 1 && (
        <ol className="hero-index">
          {slides.map((x, k) => (
            <li key={x.slug}>
              <button type="button" aria-current={k === i ? "true" : undefined} aria-label={`${labels.goTo} ${k + 1} : ${x.title}`} onClick={() => setI(k)}>
                <span className="hi-n">{String(k + 1).padStart(2, "0")}</span>
                <span className="hi-text"><span className="hi-kicker">{x.kicker}</span><span className="hi-title">{x.title}</span></span>
              </button>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
