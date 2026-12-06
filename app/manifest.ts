import type { MetadataRoute } from "next";
import { APP_NAME, DEFAULT_LOCALE_CONFIG, SLOGAN } from "@/lib/config";

// Manifeste web : nom, couleurs et icone quand le site est ajoute a l'ecran d'accueil d'un telephone.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${APP_NAME} — ${SLOGAN}`, short_name: APP_NAME, start_url: `/${DEFAULT_LOCALE_CONFIG}`, display: "standalone",
    background_color: "#ffffff", theme_color: "#101826",
    icons: [{ src: "/logo.jpg", sizes: "160x160", type: "image/jpeg" }],
  };
}
