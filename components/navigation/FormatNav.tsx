import Link from "next/link";
import type { Dict, Locale } from "@/lib/i18n";
import { contentService } from "@/lib/services";
import type { ContentType } from "@/lib/types/content";

// Sous-navigation de l'espace "Videos" : remplace les entrees de menu supplementaires dans l'en-tete.
// Un format sans contenu publie n'apparait que sur sa propre page.
export default async function FormatNav({ lang, d, current }: { lang: Locale; d: Dict; current: "videos" | "preachings" | "teachings" | "bible-stories" }) {
  const types = await contentService.listTypes();
  const items: { key: string; type?: ContentType; href: string; label: string }[] = [
    { key: "videos", href: `/${lang}/videos`, label: d.nav.all },
    { key: "clips", href: `/${lang}/clips`, label: d.nav.clips },
    { key: "preachings", type: "preaching", href: `/${lang}/preachings`, label: d.nav.preachings },
    { key: "teachings", type: "teaching", href: `/${lang}/teachings`, label: d.nav.teachings },
    { key: "bible-stories", type: "bible-story", href: `/${lang}/bible-stories`, label: d.nav.bibleStories },
  ];
  return (
    <nav className="format-nav" aria-label={d.nav.formats}>
      {items.filter((i) => !i.type || types.includes(i.type) || i.key === current).map((i) => <Link key={i.key} href={i.href} aria-current={i.key === current ? "page" : undefined}>{i.label}</Link>)}
    </nav>
  );
}
