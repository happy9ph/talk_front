import Link from "next/link";
import Thumb from "./Thumb";
import { formatDuration, type Content } from "@/lib/api";
import type { Dict, Locale } from "@/lib/i18n";

/** Carte a titre superpose, pour les rails (miniature 16:9, degrade, meta). */
export default function PosterCard({ c, lang, dict }: { c: Content; lang: Locale; dict: Dict }) {
  const type = (dict.types as Record<string, string>)[c.content_type] ?? c.content_type;
  return (
    <Link href={`/${lang}/videos/${c.slug}`} className="poster">
      <Thumb src={c.thumbnail_url} />
      <span className="poster-shade" aria-hidden="true" />
      {c.duration_seconds ? <span className="dur">{formatDuration(c.duration_seconds)}</span> : null}
      <span className="poster-body"><span className="tag">{type}</span><span className="ptitle">{c.title}</span></span>
    </Link>
  );
}
