"use client";
import "@/components/clips/clips.css";
import "./news.css";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import ClipRail from "@/components/clips/ClipRail";
import ClipPlayer, { ratioOf, type ClipPlayerLabels } from "@/components/media/ClipPlayer";
import YtImage from "@/components/media/YtImage";
import Icon from "@/components/ui/Icon";
import SectionHeading from "@/components/ui/SectionHeading";
import type { Dict } from "@/lib/i18n";
import type { NewsItem } from "@/lib/types/content";

export type NewsCard = NewsItem & { eventHref?: string };
type Labels = { news: Dict["news"]; player: ClipPlayerLabels; close: string; prev: string; next: string };

// Accueil : annonces et exhortations publiees dans l'app. Une exhortation a une duree de vie : le navigateur la retire
// a l'heure dite, meme si la page a ete generee plus tot.
export default function NewsShelf({ items, labels }: { items: NewsCard[]; labels: Labels }) {
  const t = labels.news;
  const [now, setNow] = useState<number | null>(null);
  const [open, setOpen] = useState<NewsCard | null>(null);
  const last = useRef<HTMLElement | null>(null);
  const dialog = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!open) return;
    const back = last.current;
    dialog.current?.querySelector<HTMLElement>("button")?.focus();
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(null); };
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; back?.focus(); };
  }, [open]);

  const shown = items.filter((n) => !now || !n.expiresAt || Date.parse(n.expiresAt) > now);
  const left = (n: NewsCard) => {
    if (!now || !n.expiresAt || n.kind !== "exhortation") return null;
    const hours = Math.floor((Date.parse(n.expiresAt) - now) / 3600_000);
    return hours >= 1 ? t.hoursLeft.replace("{n}", String(hours)) : t.endingSoon;
  };
  if (!shown.length && !open) return null;

  return (
    <section className="block clip-shelf news-shelf">
      <div className="container">
        <SectionHeading title={t.title} text={t.text} />
        <ClipRail prev={labels.prev} next={labels.next} label={t.title}>
          {shown.map((n) => (
            <div key={n.id} role="listitem" className="news-item">
              <button type="button" className={`clip-card is-${n.kind}`} aria-label={`${labels.player.play} : ${n.title}`}
                onClick={(e) => { last.current = e.currentTarget; setOpen(n); }}>
                <span className="cc-media">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {n.thumbnail && !n.thumbnail.includes("ytimg.com") ? <img src={n.thumbnail} alt="" loading="lazy" decoding="async" /> : n.youtubeId ? <YtImage id={n.youtubeId} /> : null}
                </span>
                {left(n) && <span className="cc-new">{left(n)}</span>}
                <span className="cc-play" aria-hidden="true"><Icon name="play" size={18} /></span>
                <span className="cc-text" aria-hidden="true">
                  <span className="cc-k"><i />{t[n.kind]}</span>
                  <span className="cc-t">{n.title}</span>
                  {n.author && <small>{n.author}</small>}
                </span>
              </button>
            </div>
          ))}
        </ClipRail>
      </div>

      {open && (
        <div className="stream-modal" role="dialog" aria-modal="true" aria-label={open.title} ref={dialog} onClick={(e) => { if (e.target === e.currentTarget) setOpen(null); }}>
          <div className="sm-box" style={{ width: `min(1200px, 100%, calc((100svh - 190px) * ${ratioOf(open)}))` }}>
            <button type="button" className="sm-close" aria-label={labels.close} onClick={() => setOpen(null)}><Icon name="close" size={22} /></button>
            <ClipPlayer autoStart video={open} labels={labels.player} unavailable={t.unavailable} />
            <div className="sm-cap">
              <p>{open.title}{open.author && <small>{open.author}</small>}</p>
              {open.eventHref && <Link href={open.eventHref} className="btn sm light">{t.eventLink}</Link>}
              {open.description && <p className="news-desc">{open.description}</p>}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
