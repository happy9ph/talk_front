import Link from "next/link";
import Icon from "@/components/ui/Icon";
import Thumb from "./Thumb";
import type { CardDict, Locale } from "@/lib/i18n";
import { contentHref } from "@/lib/routes";
import type { Content } from "@/lib/types/content";
import { formatDate } from "@/lib/utils/format";

export type CardVariant = "default" | "row" | "story";

// Carte de contenu. Trois variantes pour eviter des sections toutes identiques :
// default (grille / rangees), row (liste horizontale compacte : episodes, recherche), story (format portrait : Bible Stories).
export default function ContentCard({ c, lang, dict, variant = "default", headingLevel = 3 }: {
  c: Content; lang: Locale; dict: CardDict; variant?: CardVariant; headingLevel?: 2 | 3;
}) {
  const typeLabel = dict.types[c.type];
  const H = headingLevel === 2 ? "h2" : "h3";
  const sub = [
    c.bibleReference && variant !== "story" ? c.bibleReference : null,
    c.speaker,
    formatDate(c.publishedAt, lang),
  ].filter(Boolean).join(" · ");
  return (
    <Link href={contentHref(lang, c.slug)} className={`card card-${variant}`}>
      <div className="card-media">
        <Thumb c={c} typeLabel={typeLabel} aiLabel={dict.detail.aiBadge} />
        <span className="hover" aria-hidden="true"><span className="playbtn"><Icon name="play" size={20} /></span></span>
      </div>
      <div className="body">
        <span className="kicker">{typeLabel}</span>
        <H className="card-title">{c.title}</H>
        {variant === "row" && <p className="card-desc">{c.description}</p>}
        <span className="sub">{sub}</span>
      </div>
    </Link>
  );
}
