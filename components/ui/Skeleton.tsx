// Squelettes de chargement : la structure de la page apparait tout de suite (titre, filtres, cartes),
// avec un leger reflet anime (desactive si l'utilisateur reduit les animations).
export function SkeletonCards({ count = 8, poster = false }: { count?: number; poster?: boolean }) {
  return (
    <div className={poster ? "poster-grid sk-posters" : "cards"}>
      {Array.from({ length: count }, (_, k) => (
        <div key={k} className="sk-card">
          <span className={`sk sk-media${poster ? " sk-poster" : ""}`} />
          <span className="sk sk-line w40" />
          <span className="sk sk-line w80" />
          {!poster && <span className="sk sk-line w60" />}
        </div>
      ))}
    </div>
  );
}

export default function PageSkeleton({ label, variant = "catalog" }: { label: string; variant?: "catalog" | "shows" }) {
  return (
    <div className="skeleton-page" role="status" aria-live="polite" aria-busy="true">
      <span className="sr-only">{label}</span>
      <div className="sk-hero">
        <div className="container">
          <span className="sk sk-dark sk-line w20" />
          <span className="sk sk-dark sk-title" />
          <span className="sk sk-dark sk-line w50" />
        </div>
      </div>
      <div className="container sk-body">
        {variant === "catalog" && (
          <div className="sk-filters">
            <span className="sk sk-input" /><span className="sk sk-pill" /><span className="sk sk-pill" /><span className="sk sk-pill" />
          </div>
        )}
        <SkeletonCards count={variant === "shows" ? 4 : 8} poster={variant === "shows"} />
      </div>
    </div>
  );
}
