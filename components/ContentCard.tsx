import Link from "next/link";
import { formatDuration, type Content } from "@/lib/api";
import type { Dict, Locale } from "@/lib/i18n";

export default function ContentCard({ c, lang, dict }: { c: Content; lang: Locale; dict: Dict }) {
  const typeLabel = (dict.types as Record<string, string>)[c.content_type] ?? c.content_type;
  return (
    <Link href={`/${lang}/videos/${c.slug}`} className="card">
      <div className="img">
        {c.thumbnail_url && /* eslint-disable-next-line @next/next/no-img-element */ <img src={c.thumbnail_url} alt="" loading="lazy" />}
        {c.duration_seconds ? <span className="dur">{formatDuration(c.duration_seconds)}</span> : null}
      </div>
      <div className="body"><span className="tag">{typeLabel}</span><h3>{c.title}</h3></div>
    </Link>
  );
}
