import Icon from "@/components/ui/Icon";
import type { Content } from "@/lib/types/content";
import { formatDuration } from "@/lib/utils/format";

// Vignette d'un contenu. Avec une miniature officielle : image (chargement differe). Sans miniature (donnees de demonstration) :
// composition graphique sobre aux couleurs du site, avec l'icone du format et, s'il y en a une, la reference biblique.
export default function Thumb({ c, typeLabel, demoLabel, aiLabel, priority, showDuration = true }: {
  c: Content; typeLabel: string; demoLabel?: string; aiLabel?: string; priority?: boolean; showDuration?: boolean;
}) {
  return (
    <div className={`thumb tone-${c.tone % 6}`}>
      {c.thumbnail ? (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img src={c.thumbnail} alt="" loading={priority ? "eager" : "lazy"} decoding="async" />
      ) : (
        <div className="art" aria-hidden="true">
          <Icon name={c.type} size={120} strokeWidth={1.1} className="art-icon" />
          <span className="art-label">{c.bibleReference ?? typeLabel}</span>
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
