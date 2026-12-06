"use client";
import { useEffect } from "react";
import Logo from "./Logo";
import { SLOGAN } from "@/lib/config";

// Ecran d'accueil de marque, une seule fois par session de navigation.
// Un court script place `splash` sur <html> avant le premier rendu si la session ne l'a pas encore vu :
// sans JavaScript, ou lors des visites suivantes, l'ecran n'apparait jamais (aucun flash).
export const SPLASH_SCRIPT = `try{if(!sessionStorage.getItem("ttt_splash")){document.documentElement.classList.add("splash");sessionStorage.setItem("ttt_splash","1")}}catch(e){}`;

export default function Splash() {
  useEffect(() => {
    const root = document.documentElement;
    if (!root.classList.contains("splash")) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const out = setTimeout(() => root.classList.add("splash-out"), reduce ? 350 : 1300);
    const done = setTimeout(() => root.classList.remove("splash", "splash-out"), reduce ? 500 : 1900);
    return () => { clearTimeout(out); clearTimeout(done); };
  }, []);
  return (
    <div className="splash-screen" aria-hidden="true">
      <div className="splash-mark">
        <Logo size={72} />
        <span className="splash-name">Talk The Talk</span>
        <span className="splash-slogan" lang="en">{SLOGAN}</span>
        <span className="splash-bar"><span /></span>
      </div>
    </div>
  );
}
