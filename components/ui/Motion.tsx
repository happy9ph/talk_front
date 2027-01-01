"use client";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

// Mouvement du site, en un seul endroit et sans dependance :
// 1. apparitions au defilement (blocs de contenu qui montent doucement quand ils entrent a l'ecran, en cascade) ;
// 2. barre de progression fine en haut de page pendant une navigation interne.
// Le script MOTION_SCRIPT (lib/boot-scripts.ts) place `motion` sur <html> avant le premier rendu, hors mouvement reduit.

// Garder synchronise avec le selecteur de globals.css (section "Mouvement").
export const REVEAL_SELECTOR = [
  ".section-heading", ".rail > *", ".cards > *", ".rows > *", ".mag-lead", ".mag-item", ".mini-series",
  ".mission-grid > *", ".poster-grid > *", ".story-grid > *", ".series-grid > *", ".ep-list > *", ".values > *", ".mv-grid > *",
  ".faq-grid > *", ".theme-grid > *", ".featured-grid > *", ".speaker-list > *", ".give-block", ".founder-card", ".cta-inner",
].map((s) => `main ${s}`).join(",");

export default function Motion() {
  const pathname = usePathname();
  const bar = useRef<HTMLDivElement>(null);

  // Apparitions au defilement. Les elements deja dans l'ecran apparaissent tout de suite (en cascade),
  // les autres au moment ou ils entrent. Les contenus ajoutes ensuite (filtres, onglets) sont pris en charge aussi.
  useEffect(() => {
    const root = document.documentElement;
    if (!root.classList.contains("motion")) return;
    const io = new IntersectionObserver((entries) => {
      let n = 0;
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const el = e.target as HTMLElement;
        // Cascade : les elements qui entrent ensemble partent l'un apres l'autre (6 au plus, pour rester vif).
        el.style.setProperty("--rv-d", `${Math.min(n++, 6) * 70}ms`);
        el.classList.add("is-in");
        io.unobserve(el);
      }
    }, { rootMargin: "0px", threshold: 0.01 });
    // Au premier passage, ce qui est deja a l'ecran reste tel quel (affiche des le rendu serveur, sans attendre ce script :
    // pas de clignotement ni de retard d'affichage). Seuls les blocs plus bas sont masques puis reveles au defilement.
    // Les blocs ajoutes ensuite (filtres, onglets) sont tous animes. observe() est idempotent : on peut rebalayer sans risque.
    let first = true;
    const scan = () => {
      const vh = window.innerHeight;
      document.querySelectorAll<HTMLElement>(REVEAL_SELECTOR).forEach((el) => {
        if (el.classList.contains("is-in") || el.classList.contains("rv-skip")) return;
        // Navigation interne : l'observateur de la page precedente a pu deja masquer ce bloc (rv-wait) avant que cet effet
        // ne demarre. Il faut alors le reveler, jamais le « laisser tel quel » : il resterait invisible pour toujours.
        if (first && !el.classList.contains("rv-wait") && el.getBoundingClientRect().top < vh) { el.classList.add("rv-skip"); return; }
        el.classList.add("rv-wait");
        io.observe(el);
      });
      first = false;
    };
    scan();
    root.classList.add("motion-ready");
    let raf = 0;
    const mo = new MutationObserver(() => { cancelAnimationFrame(raf); raf = requestAnimationFrame(scan); });
    const main = document.getElementById("main");
    if (main) mo.observe(main, { childList: true, subtree: true });
    return () => { io.disconnect(); mo.disconnect(); cancelAnimationFrame(raf); };
  }, [pathname]);

  // Barre de progression : demarre au clic sur un lien interne vers une autre page, se termine quand la page a change.
  useEffect(() => {
    const el = bar.current;
    if (!el) return;
    let safety = 0;
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname === location.pathname) return;
      el.classList.remove("done");
      el.classList.add("run");
      clearTimeout(safety);
      safety = window.setTimeout(() => el.classList.remove("run"), 12000);
    };
    document.addEventListener("click", onClick);
    return () => { document.removeEventListener("click", onClick); clearTimeout(safety); };
  }, []);

  useEffect(() => {
    const el = bar.current;
    if (!el || !el.classList.contains("run")) return;
    el.classList.add("done");
    const t = setTimeout(() => el.classList.remove("run", "done"), 450);
    return () => clearTimeout(t);
  }, [pathname]);

  return <div ref={bar} className="route-bar" aria-hidden="true" />;
}
