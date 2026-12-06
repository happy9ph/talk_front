// Scripts en ligne executes avant le premier rendu (dans <body>, avant tout contenu).
// Module serveur ordinaire : une constante exportee d'un fichier "use client" arrive cote serveur
// sous forme de reference client, pas de texte, et ne peut pas etre injectee telle quelle.

// Ecran d'accueil de marque, une seule fois par session de navigation (voir components/ui/Splash.tsx).
export const SPLASH_SCRIPT = `try{if(!sessionStorage.getItem("ttt_splash")){document.documentElement.classList.add("splash");sessionStorage.setItem("ttt_splash","1")}}catch(e){}`;

// `js` sur <html> (les miniatures attendent leur chargement derriere un squelette ; sans JS elles s'affichent directement).
// Mouvement : `motion` sur <html> seulement si l'utilisateur n'a pas demande de reduire les animations
// (voir components/ui/Motion.tsx). Sans JavaScript ou en mouvement reduit, le contenu reste visible et immobile.
export const MOTION_SCRIPT = `document.documentElement.classList.add("js");try{if("IntersectionObserver"in window&&!matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.classList.add("motion")}catch(e){}`;
