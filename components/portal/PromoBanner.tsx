"use client";
import Link from "next/link";
import { useState } from "react";
import Icon from "@/components/ui/Icon";

export type Promo = { title: string; text: string; cta: string; href: string; icon: "mail" | "globe" };

// Banniere promotionnelle a plusieurs messages (colonne laterale). Navigation manuelle uniquement.
export default function PromoBanner({ items, label, prev, next }: { items: Promo[]; label: string; prev: string; next: string }) {
  const [i, setI] = useState(0);
  const p = items[i];
  if (!p) return null;
  const go = (k: number) => setI((k + items.length) % items.length);
  return (
    <section className="promo" aria-roledescription="carousel" aria-label={label}>
      <div className="promo-body" aria-live="polite">
        <span className="promo-icon"><Icon name={p.icon} size={22} /></span>
        <h2>{p.title}</h2>
        <p>{p.text}</p>
        <Link href={p.href} className="btn sm">{p.cta}</Link>
      </div>
      <div className="promo-foot">
        <span className="promo-label">{label}</span>
        {items.length > 1 && (
          <span className="promo-nav">
            <button type="button" aria-label={prev} onClick={() => go(i - 1)}><Icon name="chevronLeft" size={16} strokeWidth={2.4} /></button>
            <button type="button" aria-label={next} onClick={() => go(i + 1)}><Icon name="chevronRight" size={16} strokeWidth={2.4} /></button>
          </span>
        )}
      </div>
    </section>
  );
}
