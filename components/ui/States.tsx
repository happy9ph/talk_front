import Link from "next/link";
import Icon from "./Icon";
import type { Dict, Locale } from "@/lib/i18n";

export function EmptyState({ title, hint, action }: { title: string; hint?: string; action?: React.ReactNode }) {
  return (
    <div className="state empty" role="status">
      <span className="state-icon"><Icon name="search" size={26} /></span>
      <p className="state-title">{title}</p>
      {hint && <p className="state-hint">{hint}</p>}
      {action}
    </div>
  );
}

/** Rubrique sans aucun contenu publie : on l'annonce clairement et on oriente vers les videos. */
export function RubricEmpty({ lang, d, icon }: { lang: Locale; d: Dict; icon: "video" | "podcast" | "bible-story" }) {
  return (
    <section className="block">
      <div className="container">
        <div className="state empty">
          <span className="state-icon"><Icon name={icon} size={26} /></span>
          <h2 className="state-title">{d.catalog.soon}</h2>
          <p className="state-hint">{d.catalog.soonHint}</p>
          <Link className="btn" href={`/${lang}/videos`}><Icon name="play" size={16} /> {d.home.allVideos}</Link>
        </div>
      </div>
    </section>
  );
}

export function ErrorState({ title, text, action }: { title: string; text: string; action?: React.ReactNode }) {
  return (
    <div className="state error" role="alert">
      <span className="state-icon"><Icon name="info" size={26} /></span>
      <p className="state-title">{title}</p>
      <p className="state-hint">{text}</p>
      {action}
    </div>
  );
}

export function LoadingState({ label, count = 6 }: { label: string; count?: number }) {
  return (
    <div role="status" aria-live="polite">
      <span className="sr-only">{label}</span>
      <div className="cards">
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} className="card skeleton-card" aria-hidden="true">
            <div className="skeleton" style={{ aspectRatio: "16 / 9", borderRadius: 0 }} />
            <div className="body"><div className="skeleton line" /><div className="skeleton line short" /></div>
          </div>
        ))}
      </div>
    </div>
  );
}
