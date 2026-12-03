import Link from "next/link";
import { formatDuration, type Content } from "@/lib/api";
import type { Dict, Locale } from "@/lib/i18n";

export default function ContentCard({ c, lang, dict }: { c: Content; lang: Locale; dict: Dict }) {
  const typeLabel = (dict.types as Record<string, string>)[c.content_type] ?? c.content_type;
  const date = c.published_at ? new Date(c.published_at).toLocaleDateString(lang, { dateStyle: "medium", timeZone: "UTC" }) : "";
  const sub = c.bible_reference ?? date;
  return (
    <Link href={`/${lang}/videos/${c.slug}`} className="card">
      <div className="img">
        {c.thumbnail_url && /* eslint-disable-next-line @next/next/no-img-element */ <img src={c.thumbnail_url} alt="" loading="lazy" />}
        <span className="hover" aria-hidden="true">
          <span className="playbtn"><svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l11-6.5-11-6.5Z" /></svg></span>
        </span>
        {c.duration_seconds ? <span className="dur">{formatDuration(c.duration_seconds)}</span> : null}
      </div>
      <div className="body">
        <div className="tags">
          <span className="tag">{typeLabel}</span>
          {c.ai_generated && <span className="tag ai" title={dict.detail.aiNotice}>{dict.detail.aiBadge}</span>}
        </div>
        <h3>{c.title}</h3>
        {sub && <span className="sub">{sub}</span>}
      </div>
    </Link>
  );
}
