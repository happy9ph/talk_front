"use client";
import { useRef, type ReactNode } from "react";

// Rangee horizontale (scroll-snap) avec fleches pour la souris ; au doigt ou au clavier le defilement natif suffit.
export default function Rail({ children, prev, next }: { children: ReactNode; prev: string; next: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const by = (dir: number) => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: dir * Math.max(260, el.clientWidth * 0.85), behavior: reduce ? "auto" : "smooth" });
  };
  const chev = (d: string) => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;
  return (
    <div className="rail-wrap">
      <button type="button" className="rail-btn l" aria-label={prev} onClick={() => by(-1)}>{chev("m15 6-6 6 6 6")}</button>
      <div className="rail" ref={ref}>{children}</div>
      <button type="button" className="rail-btn r" aria-label={next} onClick={() => by(1)}>{chev("m9 6 6 6-6 6")}</button>
    </div>
  );
}
