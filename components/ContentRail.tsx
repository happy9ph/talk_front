import Link from "next/link";
import ContentCard from "./ContentCard";
import RailShell from "./RailShell";
import type { Content } from "@/lib/api";
import type { Dict, Locale } from "@/lib/i18n";

export default function ContentRail({ title, href, items, lang, dict }: { title: string; href: string; items: Content[]; lang: Locale; dict: Dict }) {
  if (!items.length) return null; // jamais de rail vide ni de contenu fictif
  return (
    <section className="panel rail-section" aria-label={title}>
      <div className="head"><h2>{title}</h2><Link href={href}>{dict.home.seeAll} <span aria-hidden="true">›</span></Link></div>
      <RailShell prevLabel={dict.rail.prev} nextLabel={dict.rail.next}>
        {items.map((c) => <ContentCard key={c.id} c={c} lang={lang} dict={dict} />)}
      </RailShell>
    </section>
  );
}
