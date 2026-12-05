import Link from "next/link";
import Thumb from "@/components/content/Thumb";
import type { Dict, Locale } from "@/lib/i18n";
import { contentHref } from "@/lib/routes";
import type { Content } from "@/lib/types/content";

// Liste des dernieres publications (colonne laterale), miniature a gauche + titre et rubrique.
export default function TodayList({ title, items, lang, dict, more }: { title: string; items: Content[]; lang: Locale; dict: Dict; more: { href: string; label: string } }) {
  return (
    <section className="side-card today" aria-labelledby="today-title">
      <h2 id="today-title">{title}</h2>
      <ol>
        {items.map((c) => (
          <li key={c.id}>
            <Link href={contentHref(lang, c.slug)} className="today-item">
              <span className="today-thumb"><Thumb c={c} typeLabel={dict.types[c.type]} /></span>
              <span><strong>{c.title}</strong><small>{dict.types[c.type]}</small></span>
            </Link>
          </li>
        ))}
      </ol>
      <Link href={more.href} className="see-all">{more.label} →</Link>
    </section>
  );
}
