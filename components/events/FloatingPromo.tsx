"use client";
import "./events.css";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import Icon from "@/components/ui/Icon";
import type { Locale } from "@/lib/types/content";
import { dateParts, daysUntil, timeOf } from "@/lib/utils/events";

export type PromoItem = { slug: string; title: string; kind: string; startsAt: string; endsAt: string; place: string; tone: number; isDemo: boolean };
export type PromoLabels = { label: string; dismiss: string; today: string; tomorrow: string; inDays: string; live: string; demo: string };

const KEY = "ttt_promo_closed";

// Carte flottante discrete annonçant le prochain rendez-vous. Apparait apres quelques secondes, se referme
// (memorise pour la session), absente de l'agenda lui-meme. Choisit cote client le premier evenement pas encore termine,
// pour rester juste meme si la page a ete generee plus tot.
export default function FloatingPromo({ lang, items, labels }: { lang: Locale; items: PromoItem[]; labels: PromoLabels }) {
  const pathname = usePathname() ?? "";
  const [item, setItem] = useState<PromoItem | null>(null);
  const [shown, setShown] = useState(false);
  const [now, setNow] = useState<Date | null>(null);

  const onAgenda = /^\/[a-z]{2}\/events(\/|$)/.test(pathname);

  useEffect(() => {
    let closed = false;
    try { closed = sessionStorage.getItem(KEY) === "1"; } catch { /* stockage indisponible */ }
    if (closed || onAgenda) { setShown(false); return; }
    const t0 = new Date();
    const next = items.find((i) => new Date(i.endsAt) > t0) ?? null;
    if (!next) return;
    setNow(t0);
    setItem(next);
    const id = window.setTimeout(() => setShown(true), 2200);
    return () => window.clearTimeout(id);
  }, [items, onAgenda]);

  const close = useCallback(() => {
    setShown(false);
    try { sessionStorage.setItem(KEY, "1"); } catch { /* stockage indisponible */ }
  }, []);

  useEffect(() => {
    if (!shown) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape" && document.activeElement?.closest(".ev-float")) close(); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [shown, close]);


  if (!item || !now || !shown || onAgenda) return null;
  const started = new Date(item.startsAt) <= now;
  const n = daysUntil(item.startsAt, now);
  const when = started ? labels.live : n <= 0 ? labels.today : n === 1 ? labels.tomorrow : labels.inDays.replace("{n}", String(n));
  const p = dateParts(item.startsAt, lang);

  return (
    <aside className="ev-float" aria-label={labels.label}>
      <Link href={`/${lang}/events/${item.slug}`} className="ev-float-link" onClick={close}>
        <span className={`ev-date sm ev-tone-${item.tone % 6}`} aria-hidden="true"><small>{p.weekday}</small><b>{p.day}</b><small>{p.month}</small></span>
        <span className="ev-float-body">
          <span className="ev-float-k">
            <span className={started ? "ev-dot is-live" : "ev-dot"} aria-hidden="true" />
            <span className="ev-float-lab">{labels.label} ·</span> <strong>{when}</strong>
            <span className="ev-float-time">· {timeOf(item.startsAt, lang)}</span>
            {item.isDemo && <span className="badge demo">{labels.demo}</span>}
          </span>
          <span className="ev-float-title">{item.title}</span>
          <span className="ev-float-info">{item.kind} · {timeOf(item.startsAt, lang)}{item.place ? ` · ${item.place}` : ""}</span>
        </span>
        <span className="ev-float-go" aria-hidden="true"><Icon name="arrowRight" size={18} /></span>
      </Link>
      <button type="button" className="ev-float-close" onClick={close} aria-label={labels.dismiss}>
        <Icon name="close" size={16} strokeWidth={2} />
      </button>
    </aside>
  );
}
