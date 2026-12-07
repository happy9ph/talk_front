// Scripts en ligne executes avant le premier rendu (dans <body>, avant tout contenu).
// Module serveur ordinaire : une constante exportee d'un fichier "use client" arrive cote serveur
// sous forme de reference client, pas de texte, et ne peut pas etre injectee telle quelle.

// Ecran d'accueil de marque, une seule fois par session de navigation (voir components/ui/Splash.tsx).
export const SPLASH_SCRIPT = `try{if(!sessionStorage.getItem("ttt_splash")){document.documentElement.classList.add("splash");sessionStorage.setItem("ttt_splash","1")}}catch(e){}`;

// `js` sur <html> (les miniatures attendent leur chargement derriere un squelette ; sans JS elles s'affichent directement).
// Mouvement : `motion` sur <html> seulement si l'utilisateur n'a pas demande de reduire les animations
// (voir components/ui/Motion.tsx). Sans JavaScript ou en mouvement reduit, le contenu reste visible et immobile.
export const MOTION_SCRIPT = `document.documentElement.classList.add("js");try{if("IntersectionObserver"in window&&!matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.classList.add("motion")}catch(e){}`;

// Theme clair/sombre, pose avant le premier rendu (aucun flash) : choix memorise (localStorage "ttt_theme"),
// sinon preference du systeme. Sans JavaScript, le site reste en theme clair.
// Voir components/ui/ThemeToggle.tsx (bascule) et app/theme-dark.css (palette sombre).
export const THEME_KEY = "ttt_theme";
export const THEME_COLORS = { light: "#101826", dark: "#0b111b" } as const;
export const THEME_SCRIPT = `try{var t=localStorage.getItem("${THEME_KEY}");if(t!=="dark"&&t!=="light")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";var r=document.documentElement;r.setAttribute("data-theme",t);r.style.colorScheme=t}catch(e){}`;
