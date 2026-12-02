"use client";
import { useCallback, useEffect, useRef, useState } from "react";

/** Piste horizontale avec accroche (snap), defilement tactile natif et fleches sur ecrans a souris. */
export default function RailShell({ children, prevLabel, nextLabel, tone = "dark" }: { children: React.ReactNode; prevLabel: string; nextLabel: string; tone?: "dark" | "light" }) {
  const ref = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false });

  const update = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    setEdges({ start: el.scrollLeft <= 4, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4 });
  }, []);
  useEffect(() => {
    update();
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [update]);

  const scroll = (dir: 1 | -1) => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <div className={`rail ${tone}`}>
      <button type="button" className="rail-btn prev" aria-label={prevLabel} onClick={() => scroll(-1)} disabled={edges.start}>‹</button>
      <div className="rail-track" ref={ref} onScroll={update}>{children}</div>
      <button type="button" className="rail-btn next" aria-label={nextLabel} onClick={() => scroll(1)} disabled={edges.end}>›</button>
    </div>
  );
}
