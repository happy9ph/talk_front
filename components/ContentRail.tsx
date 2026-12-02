import Link from "next/link";
import PosterCard from "./PosterCard";
import RailShell from "./RailShell";
import type { Content } from "@/lib/api";
import type { Dict, Locale } from "@/lib/i18n";

export default function ContentRail({ title, href, items, lang, dict }: { title: string; href: string; items: Content[]; lang: Locale; dict: Dict }) {
  if (!items.length) return null; // jamais de rail vide ni de contenu fictif
  return (
    <section className="rail-section" aria-label={title}>
      <div className="container head"><h2>{title}</h2><Link href={href}>{dict.home.seeAll} <span aria-hidden="true">›</span></Link></div>
      <RailShell prevLabel={dict.rail.prev} nextLabel={dict.rail.next}>
        {items.map((c) => <PosterCard key={c.id} c={c} lang={lang} dict={dict} />)}
      </RailShell>
    </section>
  );
}
