"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import Icon from "@/components/ui/Icon";
import ShowArt from "./ShowArt";
import YtImage from "@/components/media/YtImage";
import "./shows.css";

export type ShowItem = {
  slug: string; title: string; tagline: string; tone: number; image?: string; category: { slug: string; name: string };
  /** Video officielle la plus recente (miniature de la carte + ligne "Derniere video"). */
  youtubeId?: string; latest?: string;
};
type T = { find: string; findLabel: string; all: string; tabsLabel: string; none: string; reset: string; kicker: string; watch: string; latest: string };

// Index des emissions : recherche, onglets par categorie, grille d'affiches portrait.
export default function ShowsExplorer({ lang, shows, t }: { lang: string; shows: ShowItem[]; t: T }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("all");
  const cats = useMemo(() => [...new Map(shows.map((s) => [s.category.slug, s.category])).values()], [shows]);
  const norm = (x: string) => x.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
  const list = shows.filter((s) => (cat === "all" || s.category.slug === cat) && (!q.trim() || norm(`${s.title} ${s.tagline}`).includes(norm(q.trim()))));
  return (
    <div className="shows-explorer">
      <form className="shows-search" role="search" onSubmit={(e) => e.preventDefault()}>
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t.find} aria-label={t.findLabel} maxLength={80} />
        <Icon name="search" size={20} />
      </form>
      <div className="shows-tabs" role="group" aria-label={t.tabsLabel}>
        {[{ slug: "all", name: t.all }, ...cats].map((c) => (
          <button key={c.slug} type="button" aria-pressed={cat === c.slug} onClick={() => setCat(c.slug)}>{c.name}</button>
        ))}
      </div>
      {list.length ? (
        <ul className="show-grid">
          {list.map((s) => (
            <li key={s.slug}>
              <Link href={`/${lang}/shows/${s.slug}`} className={`show-tile tone-${s.tone % 6}`}>
                <span className="st-media" aria-hidden="true">
                  {s.youtubeId ? <span className="thumb"><YtImage id={s.youtubeId} /></span> : <ShowArt title={s.title} kicker={t.kicker} tone={s.tone} />}
                </span>
                <span className="st-top" aria-hidden="true">
                  <span className="st-chip"><i />{t.kicker}<span className="st-cat">{s.category.name}</span></span>
                  <span className="st-go"><Icon name="arrowRight" size={18} /></span>
                </span>
                <span className="st-body">
                  <span className="st-title">{s.title}</span>
                  <span className="st-tagline">{s.tagline}</span>
                  {s.latest && (
                    <span className="st-latest"><Icon name="play" size={11} /><span className="sr-only">{t.latest} : </span><span className="st-latest-t">{s.latest}</span></span>
                  )}
                  <span className="st-cta" aria-hidden="true">{t.watch}<Icon name="arrowRight" size={15} /></span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className="state"><p className="state-title">{t.none}</p><button type="button" className="btn ghost sm" onClick={() => { setQ(""); setCat("all"); }}>{t.reset}</button></div>
      )}
    </div>
  );
}
