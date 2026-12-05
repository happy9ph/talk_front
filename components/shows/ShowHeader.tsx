import Link from "next/link";
import Icon from "@/components/ui/Icon";
import type { Dict, Locale } from "@/lib/i18n";
import type { Show } from "@/lib/types/content";
import ShowArt from "./ShowArt";

// Bandeau d'une emission : fond a motif dans la couleur de l'emission, vignette-logo, nom, horaire, onglets.
export default function ShowHeader({ show, lang, d, current }: { show: Show; lang: Locale; d: Dict; current: "home" | "videos" }) {
  const base = `/${lang}/shows/${show.slug}`;
  return (
    <header className={`show-banner tone-${show.tone % 6}`}>
      <div className="sbn-cover" aria-hidden="true" />
      <div className="container sbn-inner">
        <div className="sbn-logo">
          {show.logo ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img src={show.logo} alt="" />
          ) : <ShowArt title={show.title} kicker={d.detail.show} tone={show.tone} ratio="square" />}
        </div>
        <div className="sbn-id">
          <h1>{show.title}</h1>
          <p className="sbn-schedule"><Icon name="clock" size={15} /> {show.schedule ?? d.shows.scheduleTbd}</p>
        </div>
      </div>
      <nav className="sbn-tabs" aria-label={d.shows.navLabel}>
        <div className="container">
          <Link href={base} aria-current={current === "home" ? "page" : undefined} aria-label={d.shows.tabHome}><Icon name="home" size={18} /></Link>
          <Link href={`${base}/videos`} aria-current={current === "videos" ? "page" : undefined}>{d.shows.tabVideos}</Link>
          <Link href={`${base}/videos#catalog`} className="sbn-search" aria-label={d.shows.searchIn}><Icon name="search" size={16} /></Link>
        </div>
      </nav>
    </header>
  );
}
