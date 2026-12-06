import type { ReactNode } from "react";

export type HeroVariant = "catalog" | "preachings" | "teachings" | "podcasts" | "stories" | "about" | "support" | "quiet";

// En-tete de page. Chaque rubrique a sa propre ambiance (fond, composition, typographie)
// dans la meme famille de marque : bleu ardoise, police systeme + Roboto Condensed, grille commune.
export default function PageHero({ eyebrow, title, intro, children, variant = "quiet", aside }: {
  eyebrow?: string; title: string; intro?: string; children?: ReactNode; variant?: HeroVariant; aside?: ReactNode; compact?: boolean;
}) {
  return (
    <section className={`page-hero ph-${variant}`}>
      <div className="container ph-inner">
        <div className="ph-text">
          {eyebrow && <p className="eyebrow">{eyebrow}</p>}
          <h1>{title}</h1>
          {intro && <p className="lede">{intro}</p>}
        </div>
        {aside && <div className="ph-aside">{aside}</div>}
      </div>
      {children && <div className="container ph-extra">{children}</div>}
    </section>
  );
}
