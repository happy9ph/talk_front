import Link from "next/link";
import Thumb from "./Thumb";
import { formatDuration, type Content } from "@/lib/api";
import type { Dict, Locale } from "@/lib/i18n";

export default function ContentCard({ c, lang, dict }: { c: Content; lang: Locale; dict: Dict }) {
  const typeLabel = (dict.types as Record<string, string>)[c.content_type] ?? c.content_type;
  return (
    <Link href={`/${lang}/videos/${c.slug}`} className="card">
      <div className="img">
        <Thumb src={c.thumbnail_url} />
        {c.duration_seconds ? <span className="dur">{formatDuration(c.duration_seconds)}</span> : null}
      </div>
      <div className="body"><span className="tag">{typeLabel}</span><h3>{c.title}</h3></div>
    </Link>
  );
}
