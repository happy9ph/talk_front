import Link from "next/link";
import Thumb from "@/components/content/Thumb";
import Icon from "@/components/ui/Icon";
import { contentHref } from "@/lib/routes";
import type { Locale } from "@/lib/i18n";
import type { Content } from "@/lib/types/content";

// Bandeau "A la une" de la colonne laterale : miniature + bloc vert. Pas de direct : c'est une mise en avant editoriale.
export default function NowStrip({ c, lang, label, typeLabel }: { c: Content; lang: Locale; label: string; typeLabel: string }) {
  return (
    <Link href={contentHref(lang, c.slug)} className="now-strip">
      <span className="now-thumb">
        <Thumb c={c} typeLabel={typeLabel} showDuration={false} />
        <span className="now-play"><Icon name="play" size={16} /></span>
      </span>
      <span className="now-text">
        <span className="now-label"><span className="dot" aria-hidden="true" /> {label}</span>
        <strong>{c.title}</strong>
      </span>
    </Link>
  );
}
