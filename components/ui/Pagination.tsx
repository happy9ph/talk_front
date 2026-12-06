"use client";
import Icon from "./Icon";
import { fmt } from "@/lib/utils/text";

type Labels = { previous: string; next: string; page: string; nav: string };

// Pagination accessible : boutons precedent/suivant + pages numerotees (compactees au-dela de 7 pages).
export default function Pagination({ page, totalPages, onChange, labels }: { page: number; totalPages: number; onChange: (p: number) => void; labels: Labels }) {
  if (totalPages <= 1) return null;
  const pages: (number | "…")[] = [];
  for (let p = 1; p <= totalPages; p++) {
    if (totalPages <= 7 || p === 1 || p === totalPages || Math.abs(p - page) <= 1) pages.push(p);
    else if (pages[pages.length - 1] !== "…") pages.push("…");
  }
  return (
    <nav className="pagination" aria-label={labels.nav}>
      <button type="button" className="pg-btn" aria-label={labels.previous} onClick={() => onChange(page - 1)} disabled={page <= 1}>
        <Icon name="chevronLeft" size={18} /> <span>{labels.previous}</span>
      </button>
      <ul>
        {pages.map((p, i) => (
          <li key={i}>
            {p === "…" ? <span className="pg-gap" aria-hidden="true">…</span> : (
              <button type="button" className="pg-num" aria-current={p === page ? "page" : undefined}
                aria-label={fmt(labels.page, { page: p, total: totalPages })} onClick={() => onChange(p)}>{p}</button>
            )}
          </li>
        ))}
      </ul>
      <button type="button" className="pg-btn" aria-label={labels.next} onClick={() => onChange(page + 1)} disabled={page >= totalPages}>
        <span>{labels.next}</span> <Icon name="chevronRight" size={18} />
      </button>
    </nav>
  );
}
