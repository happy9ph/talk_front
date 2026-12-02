import Link from "next/link";
import RailShell from "./RailShell";
import ShowCard from "./ShowCard";
import type { Show } from "@/lib/api";
import type { Dict, Locale } from "@/lib/i18n";

export default function ShowsRail({ shows, lang, dict }: { shows: Show[]; lang: Locale; dict: Dict }) {
  if (!shows.length) return null; // pas d'emission : pas de section
  return (
    <section className="shows-section" aria-labelledby="shows-title">
      <div className="head"><h2 id="shows-title">{dict.shows.title}</h2><Link href={`/${lang}/shows`}>{dict.home.seeAll} <span aria-hidden="true">›</span></Link></div>
      <RailShell tone="light" prevLabel={dict.rail.prev} nextLabel={dict.rail.next}>
        {shows.map((s) => <ShowCard key={s.slug} show={s} lang={lang} dict={dict} />)}
      </RailShell>
    </section>
  );
}
