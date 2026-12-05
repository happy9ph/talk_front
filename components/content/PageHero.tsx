import type { ReactNode } from "react";

// En-tete de page sombre (espaces immersifs du design "Mixed"). Les pages de contenu le gardent court.
export default function PageHero({ eyebrow, title, intro, children, compact }: { eyebrow?: string; title: string; intro?: string; children?: ReactNode; compact?: boolean }) {
  return (
    <section className={`page-hero dark${compact ? " compact" : ""}`}>
      <div className="container">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1>{title}</h1>
        {intro && <p className="lede">{intro}</p>}
        {children}
      </div>
    </section>
  );
}
