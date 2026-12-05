import Icon from "./Icon";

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
