import Link from "next/link";
import Logo from "./Logo";
import Thumb from "./Thumb";
import type { Show } from "@/lib/api";
import type { Dict, Locale } from "@/lib/i18n";

const hue = (slug: string) => Array.from(slug).reduce((a, c) => a + c.charCodeAt(0), 0) % 4;

/** Affiche verticale d'une emission. Sans image fournie : affiche typographique generee (nom reel, aucune donnee inventee). */
export default function ShowCard({ show, lang, dict }: { show: Show; lang: Locale; dict: Dict }) {
  const n = show.video_count;
  return (
    <Link href={`/${lang}/shows/${show.slug}`} className="show-card">
      <span className="show-poster">
        {show.poster_url ? <Thumb src={show.poster_url} /> : (
          <span className={`gen g${hue(show.slug)}`} aria-hidden="true">
            <span className="gen-name">{show.name}</span>
            <span className="gen-mark"><Logo size={22} /></span>
          </span>
        )}
      </span>
      <span className="show-name">{show.name}</span>
      <span className="show-count">{n} {n === 1 ? dict.shows.video : dict.shows.videos}</span>
    </Link>
  );
}
