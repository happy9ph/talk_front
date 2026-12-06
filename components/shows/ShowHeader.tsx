import Link from "next/link";
import YtImage from "@/components/media/YtImage";
import Icon from "@/components/ui/Icon";
import type { Dict, Locale } from "@/lib/i18n";
import type { Show } from "@/lib/types/content";
import { ytIdFromThumb } from "@/lib/utils/youtube";
import ShowArt from "./ShowArt";

// Bandeau d'une emission, en pleine largeur sous l'en-tete transparent : l'image de l'episode officiel en fond,
// assombrie pour la lisibilite (repli : motif dans la couleur de l'emission), puis vignette-logo, nom, accroche, horaire, onglets.
export default function ShowHeader({ show, lang, d, current }: { show: Show; lang: Locale; d: Dict; current: "home" | "videos" }) {
  const base = `/${lang}/shows/${show.slug}`;
  const backdrop = show.image ? ytIdFromThumb(show.image) : null;
  return (
    <header className={`show-banner tone-${show.tone % 6}${backdrop ? " has-backdrop" : ""}`}>
      <div className="sbn-cover" aria-hidden="true">
        {backdrop && <YtImage id={backdrop} priority />}
      </div>
      <div className="container sbn-inner">
        <div className="sbn-logo">
          {show.logo ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img src={show.logo} alt="" />
          ) : <ShowArt title={show.title} kicker={d.detail.show} tone={show.tone} ratio="square" />}
        </div>
        <div className="sbn-id">
          <p className="sbn-kicker">{d.detail.show} · {show.category.name}</p>
          <h1>{show.title}</h1>
          <p className="sbn-tagline">{show.tagline}</p>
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
