import Link from "next/link";
import Thumb from "@/components/content/Thumb";
import Icon from "@/components/ui/Icon";
import type { Dict, Locale } from "@/lib/i18n";
import { contentHref } from "@/lib/routes";
import type { Content } from "@/lib/types/content";
import { formatDate, formatDurationLong } from "@/lib/utils/format";

// Mise en avant editoriale d'un contenu (grand format, espace sombre).
export default function FeaturedContent({ c, lang, dict, eyebrow, speakerName }: { c: Content; lang: Locale; dict: Dict; eyebrow: string; speakerName?: string }) {
  const meta = [dict.types[c.type], speakerName, formatDate(c.publishedAt, lang, "long"), formatDurationLong(c.durationSeconds)].filter(Boolean).join(" · ");
  return (
    <section className="block dark featured">
      <div className="container featured-grid">
        <Link href={contentHref(lang, c.slug)} className="featured-media" aria-hidden="true" tabIndex={-1}>
          <Thumb c={c} typeLabel={dict.types[c.type]} demoLabel={dict.detail.demoBadge} aiLabel={dict.detail.aiBadge} />
          <span className="playbtn lg"><Icon name="play" size={28} /></span>
        </Link>
        <div className="featured-text">
          <p className="eyebrow">{eyebrow}</p>
          <h2>{c.title}</h2>
          <p className="lede">{c.description}</p>
          <p className="hero-meta">{meta}</p>
          <Link className="btn" href={contentHref(lang, c.slug)}><Icon name="play" size={16} /> {dict.home.watch}</Link>
        </div>
      </div>
    </section>
  );
}
