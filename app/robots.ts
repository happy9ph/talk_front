import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/config";
import { DATA_SOURCE } from "@/lib/services";

// En mode demonstration, chaque page porte <meta name="robots" content="noindex"> (voir app/[lang]/layout.tsx) :
// l'exploration reste autorisee pour que les moteurs lisent ce noindex, mais aucun sitemap n'est annonce.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/*/search"] },
    ...(DATA_SOURCE === "mock" ? {} : { sitemap: `${SITE_URL}/sitemap.xml` }),
  };
}
