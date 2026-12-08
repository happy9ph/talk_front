"use client";
import { useEffect, useState } from "react";
import Icon from "@/components/ui/Icon";
import { THEME_COLORS, THEME_KEY } from "@/lib/boot-scripts";

type Theme = "light" | "dark";

// Bascule clair/sombre de l'en-tete.
// Le theme est deja pose sur <html data-theme> par THEME_SCRIPT avant le premier rendu (aucun flash) ;
// ce bouton ne fait que le changer et memoriser le choix. Tant que l'utilisateur n'a rien choisi,
// le site suit la preference du systeme, y compris si elle change pendant la visite.
// Les deux icones sont rendues et le CSS affiche la bonne : le rendu serveur reste identique quel que soit le theme.
const current = (): Theme => (document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light");

function apply(theme: Theme) {
  const root = document.documentElement;
  root.setAttribute("data-theme", theme);
  root.style.colorScheme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", THEME_COLORS[theme]);
}

// Changement net : les transitions de couleur des composants sont coupees le temps d'une image,
// et un fondu enchaine global est joue la ou le navigateur sait le faire (View Transitions), hors mouvement reduit.
function switchTo(theme: Theme) {
  const root = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
  root.classList.add("theme-switching");
  const done = () => requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove("theme-switching")));
  if (doc.startViewTransition && !reduce) { doc.startViewTransition(() => apply(theme)); done(); }
  else { apply(theme); done(); }
}

export default function ThemeToggle({ label }: { label: string }) {
  const [theme, setTheme] = useState<Theme | null>(null);

  useEffect(() => {
    const media = matchMedia("(prefers-color-scheme: dark)");
    const stored = (): Theme | null => { try { const v = localStorage.getItem(THEME_KEY); return v === "dark" || v === "light" ? v : null; } catch { return null; } };
    // Normalement deja pose par THEME_SCRIPT ; recalcule ici pour les pages rendues cote client (ex. 404 hors flux).
    const initial: Theme = stored() ?? (media.matches ? "dark" : "light");
    apply(initial);
    setTheme(initial);
    // Preference systeme : suivie seulement tant qu'aucun choix n'est memorise.
    const onSystem = () => { if (stored()) return; const t: Theme = media.matches ? "dark" : "light"; switchTo(t); setTheme(t); };
    // Autres onglets : le choix fait ailleurs s'applique ici aussi.
    const onStorage = (e: StorageEvent) => {
      if (e.key !== THEME_KEY) return;
      const t: Theme = e.newValue === "dark" || e.newValue === "light" ? e.newValue : media.matches ? "dark" : "light";
      switchTo(t); setTheme(t);
    };
    media.addEventListener("change", onSystem);
    window.addEventListener("storage", onStorage);
    return () => { media.removeEventListener("change", onSystem); window.removeEventListener("storage", onStorage); };
  }, []);

  const toggle = () => {
    const next: Theme = current() === "dark" ? "light" : "dark";
    try { localStorage.setItem(THEME_KEY, next); } catch { /* navigation privee : le choix vaut pour la page */ }
    switchTo(next);
    setTheme(next);
  };

  return (
    <button type="button" className="icon-btn theme-toggle" aria-label={label} aria-pressed={theme === null ? undefined : theme === "dark"} onClick={toggle}>
      <span className="tt-icon tt-moon"><Icon name="moon" size={19} strokeWidth={2} /></span>
      <span className="tt-icon tt-sun"><Icon name="sun" size={19} strokeWidth={2} /></span>
    </button>
  );
}
