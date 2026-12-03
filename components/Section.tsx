import Link from "next/link";
import ContentCard from "./ContentCard";
import Rail from "./Rail";
import type { Content } from "@/lib/api";
import type { Dict, Locale } from "@/lib/i18n";

// Rangee de contenus a defilement horizontal. Pas de section vide : seulement des metadonnees reelles.
export default function Section({ title, href, items, lang, dict, dark, alt }: { title: string; href: string; items: Content[]; lang: Locale; dict: Dict; dark?: boolean; alt?: boolean }) {
  if (!items.length) return null;
  return (
    <section className={`block${dark ? " dark" : ""}${alt ? " alt" : ""}`}>
      <div className="container">
        <div className="head"><h2>{title}</h2><Link href={href}>{dict.home.seeAll} →</Link></div>
        <Rail prev={dict.a11y.scrollLeft} next={dict.a11y.scrollRight}>
          {items.map((c) => <ContentCard key={c.id} c={c} lang={lang} dict={dict} />)}
        </Rail>
      </div>
    </section>
  );
}
