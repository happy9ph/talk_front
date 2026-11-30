import Link from "next/link";
import ContentCard from "./ContentCard";
import type { Content } from "@/lib/api";
import type { Dict, Locale } from "@/lib/i18n";

export default function Section({ title, href, items, lang, dict, dark }: { title: string; href: string; items: Content[]; lang: Locale; dict: Dict; dark?: boolean }) {
  if (!items.length) return null; // pas de section vide : seulement des metadonnees reelles
  return (
    <section className={`block${dark ? " dark" : ""}`}>
      <div className="container">
        <div className="head"><h2>{title}</h2><Link href={href}>{dict.home.seeAll} →</Link></div>
        <div className="cards">{items.map((c) => <ContentCard key={c.id} c={c} lang={lang} dict={dict} />)}</div>
      </div>
    </section>
  );
}
