export default function Loading() {
  return (
    <div className="container catalog" role="status" aria-live="polite">
      <span className="sr-only">Loading…</span>
      <div className="skeleton" style={{ height: 40, width: "40%", marginBottom: 28 }} />
      <div className="cards">
        {Array.from({ length: 8 }).map((_, i) => <div key={i} className="skeleton" style={{ aspectRatio: "16 / 11" }} />)}
      </div>
    </div>
  );
}
