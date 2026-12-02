import Link from "next/link";
import Thumb from "./Thumb";
import { formatDuration, type Content } from "@/lib/api";
import type { Dict, Locale } from "@/lib/i18n";

/** Colonne laterale : derniere publication, soutien, dernieres videos (meme logique que le portail EMCI, sans direct). */
export default function PortalSidebar({ latest, lang, dict }: { latest: Content[]; lang: Locale; dict: Dict }) {
  const newest = latest[0];
  const list = latest.slice(1, 6);
  return (
    <aside className="side" aria-label={dict.home.latestSide}>
      {newest && (
        <Link href={`/${lang}/videos/${newest.slug}`} className="newest">
          <span className="newest-img"><Thumb src={newest.thumbnail_url} /><span className="play" aria-hidden="true">▶</span></span>
          <span className="newest-txt">
            <span className="newest-eyebrow">{dict.home.newest}</span>
            <span className="newest-title">{newest.title}</span>
          </span>
        </Link>
      )}

      <div className="panel support-card">
        <h2><span className="hl">{dict.home.supportTitle}</span></h2>
        <svg viewBox="0 0 160 90" className="support-art" aria-hidden="true" focusable="false">
          <defs><linearGradient id="sg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#dff5e9" /><stop offset="1" stopColor="#fdf1d2" /></linearGradient></defs>
          <rect width="160" height="90" rx="6" fill="url(#sg)" />
          <path d="M34 18h72a8 8 0 0 1 8 8v26a8 8 0 0 1-8 8H66l-14 12V60h-18a8 8 0 0 1-8-8V26a8 8 0 0 1 8-8Z" fill="#138a4f" />
          <path d="M70 46s-12-7-12-15a7 7 0 0 1 12-4 7 7 0 0 1 12 4c0 8-12 15-12 15Z" transform="translate(0 -1)" fill="#fff" />
          <circle cx="132" cy="30" r="9" fill="#f4bf4f" /><circle cx="128" cy="62" r="5" fill="#3be08b" opacity=".7" />
        </svg>
        <p>{dict.home.supportText}</p>
        <Link className="btn solid" href={`/${lang}/support`}>{dict.home.supportCta}</Link>
      </div>

      {list.length > 0 && (
        <div className="panel">
          <h2>{dict.home.latestSide}</h2>
          <ul className="mini-list">
            {list.map((c) => (
              <li key={c.id}>
                <Link href={`/${lang}/videos/${c.slug}`}>
                  <span className="mini-img"><Thumb src={c.thumbnail_url} />{c.duration_seconds ? <span className="dur">{formatDuration(c.duration_seconds)}</span> : null}</span>
                  <span className="mini-txt"><span className="mini-title">{c.title}</span><span className="mini-sub">{c.show?.name ?? (dict.types as Record<string, string>)[c.content_type]}</span></span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </aside>
  );
}
