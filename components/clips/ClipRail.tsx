"use client";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import Icon from "@/components/ui/Icon";

// Rangee d'extraits de l'accueil : defilement magnetique, fleches a la souris (masquees en bout de course),
// fondu sur les bords qui ont encore du contenu, et fine barre de progression a la place de la barre de defilement native.
export default function ClipRail({ children, prev, next, label }: { children: ReactNode; prev: string; next: string; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false, fits: false });

  const update = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    const x = Math.abs(el.scrollLeft);
    const next = { start: x <= 4, end: x >= max - 4, fits: max <= 4 };
    setEdge((e) => (e.start === next.start && e.end === next.end && e.fits === next.fits ? e : next));
    if (bar.current) {
      const vis = el.clientWidth / el.scrollWidth;
      bar.current.style.setProperty("--w", `${vis * 100}%`);
      bar.current.style.setProperty("--x", `${max > 0 ? (x / max) * ((1 - vis) / vis) * 100 : 0}%`);
    }
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    update();
    el.addEventListener("scroll", update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => { el.removeEventListener("scroll", update); ro.disconnect(); };
  }, [update]);

  const by = (dir: number) => {
    const el = ref.current;
    if (!el) return;
    const card = el.firstElementChild as HTMLElement | null;
    const step = card ? card.offsetWidth + parseFloat(getComputedStyle(el).columnGap || "0") : 200;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // On avance d'autant de cartes entieres que l'ecran en montre (au moins une).
    const n = Math.max(1, Math.floor(el.clientWidth / step) - 1);
    el.scrollBy({ left: dir * n * step, behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <div className={`cr${edge.start ? " at-start" : ""}${edge.end ? " at-end" : ""}${edge.fits ? " fits" : ""}`}>
      <div className="cr-view">
        <button type="button" className="cr-btn l" aria-label={prev} onClick={() => by(-1)} disabled={edge.start} tabIndex={edge.start ? -1 : 0}>
          <Icon name="chevronLeft" size={22} strokeWidth={2.4} />
        </button>
        <div className="cr-track" ref={ref} role="list" aria-label={label}>{children}</div>
        <button type="button" className="cr-btn r" aria-label={next} onClick={() => by(1)} disabled={edge.end} tabIndex={edge.end ? -1 : 0}>
          <Icon name="chevronRight" size={22} strokeWidth={2.4} />
        </button>
      </div>
      <span className="cr-progress" aria-hidden="true"><span ref={bar} /></span>
    </div>
  );
}
