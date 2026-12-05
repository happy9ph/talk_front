import Link from "next/link";
import type { Dict, Locale } from "@/lib/i18n";

// Sous-navigation de l'espace "Videos" : remplace les entrees de menu supplementaires dans l'en-tete.
export default function FormatNav({ lang, d, current }: { lang: Locale; d: Dict; current: "videos" | "preachings" | "teachings" | "bible-stories" }) {
  const items = [
    { key: "videos", href: `/${lang}/videos`, label: d.nav.all },
    { key: "preachings", href: `/${lang}/preachings`, label: d.nav.preachings },
    { key: "teachings", href: `/${lang}/teachings`, label: d.nav.teachings },
    { key: "bible-stories", href: `/${lang}/bible-stories`, label: d.nav.bibleStories },
  ];
  return (
    <nav className="format-nav" aria-label={d.nav.formats}>
      {items.map((i) => <Link key={i.key} href={i.href} aria-current={i.key === current ? "page" : undefined}>{i.label}</Link>)}
    </nav>
  );
}
