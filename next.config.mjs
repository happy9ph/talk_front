// URL publique du site (canonical, hreflang, sitemap, apercus de partage).
// Priorite : NEXT_PUBLIC_SITE_URL (domaine definitif) > domaine de production Vercel > URL du deploiement d'apercu > localhost.
// Calculee au build et injectee partout, pour qu'aucune metadonnee ne pointe vers localhost en production.
const vercelHost = process.env.VERCEL_ENV === "production" ? process.env.VERCEL_PROJECT_PRODUCTION_URL : process.env.VERCEL_URL;
const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || (vercelHost ? `https://${vercelHost}` : "http://localhost:3000")).replace(/\/$/, "");
// Indexation : seulement en production. Les apercus Vercel restent toujours en noindex.
const isProductionBuild = !process.env.VERCEL_ENV || process.env.VERCEL_ENV === "production";

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  // Au-dela du delai laisse a l'API pour redemarrer (lib/api/content-api.ts), sinon le build abandonne la page.
  staticPageGenerationTimeout: 180,
  env: { NEXT_PUBLIC_SITE_URL: siteUrl, NEXT_PUBLIC_IS_PRODUCTION: isProductionBuild ? "true" : "false" },
  images: { remotePatterns: [{ protocol: "https", hostname: "i.ytimg.com" }] },
  async headers() {
    return [{
      source: "/:path*",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "X-Frame-Options", value: "SAMEORIGIN" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
      ],
    }];
  },
};

export default nextConfig;
