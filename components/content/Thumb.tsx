import YtImage from "@/components/media/YtImage";
import { ytIdFromThumb, ytThumb } from "@/lib/utils/youtube";
import type { Content } from "@/lib/types/content";
import { formatDuration } from "@/lib/utils/format";

// Vignette d'un contenu. Avec une miniature officielle : image (chargement differe).
// Sans miniature (donnees de demonstration) : carton-titre typographique aux couleurs de la marque,
// comme les vignettes d'une chaine (emission ou format en surtitre, titre en capitales condensees).
export default function Thumb({ c, typeLabel, demoLabel, aiLabel, priority, showDuration = true, variant = "card" }: {
  c: Content; typeLabel: string; demoLabel?: string; aiLabel?: string; priority?: boolean; showDuration?: boolean; variant?: "card" | "hero";
}) {
  // Contenu reel avec une video YouTube et sans miniature fournie : miniature officielle de la video.
  // Les contenus de demonstration gardent leur carton (ils partagent tous la meme video de test).
  const src = c.thumbnail ?? (!c.isDemo && c.youtubeId ? ytThumb(c.youtubeId) : undefined);
  return (
    <div className={`thumb tone-${c.tone % 6} thumb-${variant} type-${c.type}`}>
      {src && ytIdFromThumb(src) ? <YtImage id={ytIdFromThumb(src)!} priority={priority} /> : src ? (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img src={src} alt="" loading={priority ? "eager" : "lazy"} decoding="async" />
      ) : (
        <div className="tc" aria-hidden="true">
          <span className="tc-kicker">{c.showTitle ?? typeLabel}</span>
          <span className="tc-title">{c.title}</span>
          {c.bibleReference && <span className="tc-ref">{c.bibleReference}</span>}
        </div>
      )}
      <div className="thumb-badges">
        {c.isDemo && demoLabel && <span className="badge demo">{demoLabel}</span>}
        {c.aiGenerated && aiLabel && <span className="badge ai">{aiLabel}</span>}
      </div>
      {showDuration && c.durationSeconds ? <span className="dur">{formatDuration(c.durationSeconds)}</span> : null}
    </div>
  );
}
