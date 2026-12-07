import "./clips.css";
import Link from "next/link";
import SectionHeading from "@/components/ui/SectionHeading";
import Icon from "@/components/ui/Icon";
import YtImage from "@/components/media/YtImage";
import ClipRail from "./ClipRail";
import type { Dict, Locale } from "@/lib/i18n";
import type { Clip } from "@/lib/types/content";

const NEW_DAYS = 21;

// Accueil : rangee de vignettes verticales qui ouvrent le fil d'extraits sur l'extrait choisi.
export default function ClipShelf({ clips, lang, d }: { clips: Clip[]; lang: Locale; d: Dict }) {
  if (!clips.length) return null;
  const t = d.clips;
  const href = (c?: Clip) => `/${lang}/clips${c ? `?c=${encodeURIComponent(c.id)}` : ""}`;
  const now = Date.now();
  const isNew = (c: Clip) => !!c.publishedAt && now - Date.parse(c.publishedAt) < NEW_DAYS * 864e5;
  const shown = clips.slice(0, 10);
  return (
    <section className="block clip-shelf">
      <div className="container">
        <SectionHeading title={t.homeTitle} text={t.homeText} href={href()} linkLabel={t.homeCta} />
        <ClipRail prev={d.a11y.scrollLeft} next={d.a11y.scrollRight} label={t.feedLabel}>
          {shown.map((c) => (
            <Link key={c.id} href={href(c)} className="clip-card" role="listitem" aria-label={`${t.play} : ${c.title}${c.show ? ` — ${c.show.title}` : ""}`}>
              <span className="cc-media"><YtImage id={c.youtubeId} /></span>
              {isNew(c) && <span className="cc-new">{t.newBadge}</span>}
              <span className="cc-play" aria-hidden="true"><Icon name="play" size={18} /></span>
              <span className="cc-text" aria-hidden="true">
                {c.show && <span className={`cc-k tone-${c.show.tone % 6}`}><i />{c.show.title}</span>}
                <span className="cc-t">{c.title}</span>
              </span>
            </Link>
          ))}
          <Link href={href()} className="clip-card cc-open" role="listitem">
            <span className="cc-stack" aria-hidden="true">
              {shown.slice(0, 3).map((c) => <span key={c.id}><YtImage id={c.youtubeId} /></span>)}
            </span>
            <span className="cc-open-icon" aria-hidden="true"><Icon name="clips" size={26} /></span>
            <strong>{t.homeCta}</strong>
            <small>{t.homeOpenText}</small>
            <span className="cc-open-go" aria-hidden="true"><Icon name="chevronRight" size={18} strokeWidth={2.4} /></span>
          </Link>
        </ClipRail>
      </div>
    </section>
  );
}
