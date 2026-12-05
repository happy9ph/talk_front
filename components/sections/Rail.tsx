"use client";
import { useRef, type ReactNode } from "react";
import Icon from "@/components/ui/Icon";

// Rangee horizontale (scroll-snap) avec fleches a la souris ; au doigt et au clavier, le defilement natif suffit.
export default function Rail({ children, prev, next }: { children: ReactNode; prev: string; next: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const by = (dir: number) => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: dir * Math.max(260, el.clientWidth * 0.85), behavior: reduce ? "auto" : "smooth" });
  };
  return (
    <div className="rail-wrap">
      <button type="button" className="rail-btn l" aria-label={prev} onClick={() => by(-1)}><Icon name="chevronLeft" size={20} strokeWidth={2.4} /></button>
      <div className="rail" ref={ref}>{children}</div>
      <button type="button" className="rail-btn r" aria-label={next} onClick={() => by(1)}><Icon name="chevronRight" size={20} strokeWidth={2.4} /></button>
    </div>
  );
}
