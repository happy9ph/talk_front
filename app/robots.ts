import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/config";
import { INDEXABLE } from "@/lib/seo";

// Tant que le site n'est pas indexable (choix de l'equipe, apercus), chaque page porte <meta name="robots" content="noindex"> :
// l'exploration reste autorisee pour que les moteurs lisent ce noindex, mais aucun sitemap n'est annonce.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/*/search"] },
    ...(!INDEXABLE ? {} : { sitemap: `${SITE_URL}/sitemap.xml` }),
  };
}
