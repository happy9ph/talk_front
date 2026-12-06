import "./clips.css";
import Link from "next/link";
import SectionHeading from "@/components/ui/SectionHeading";
import Icon from "@/components/ui/Icon";
import type { Dict, Locale } from "@/lib/i18n";
import type { Clip } from "@/lib/types/content";
import { ytThumb } from "@/lib/utils/youtube";

// Accueil : rangee de vignettes verticales qui ouvrent le fil d'extraits sur l'extrait choisi.
export default function ClipShelf({ clips, lang, d }: { clips: Clip[]; lang: Locale; d: Dict }) {
  if (!clips.length) return null;
  const t = d.clips;
  const href = (c?: Clip) => `/${lang}/clips${c ? `?c=${encodeURIComponent(c.id)}` : ""}`;
  return (
    <section className="block clip-shelf">
      <div className="container">
        <SectionHeading title={t.homeTitle} text={t.homeText} href={href()} linkLabel={t.homeCta} />
        <div className="clip-rail-home">
          {clips.slice(0, 8).map((c) => (
            <Link key={c.id} href={href(c)} className="clip-card">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={ytThumb(c.youtubeId, "hq")} alt="" loading="lazy" decoding="async" />
              <span className="cc-play" aria-hidden="true"><Icon name="play" size={14} /></span>
              <span className="cc-text">
                {c.show && <span className="cc-k">{c.show.title}</span>}
                <span className="cc-t">{c.title}</span>
              </span>
            </Link>
          ))}
          <Link href={href()} className="clip-card cc-open">
            <Icon name="clips" size={34} />
            <strong>{t.homeCta}</strong>
          </Link>
        </div>
      </div>
    </section>
  );
}
