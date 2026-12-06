import type { ContentType, Locale } from "@/lib/types/content";

// Rubrique de chaque type de contenu. Le detail de tout contenu est servi par /[lang]/videos/[slug].
export const TYPE_SECTION: Record<ContentType, string> = {
  video: "videos", preaching: "preachings", teaching: "teachings", podcast: "podcasts", "bible-story": "bible-stories",
};
export const sectionHref = (lang: Locale, type: ContentType) => `/${lang}/${TYPE_SECTION[type]}`;
export const contentHref = (lang: Locale, slug: string) => `/${lang}/videos/${slug}`;

export const STATIC_PATHS = [
  "", "/shows", "/shows/come-close-to-god", "/shows/do-it-anyway", "/shows/bridging-the-gap", "/videos", "/preachings", "/teachings", "/podcasts", "/bible-stories", "/search",
  "/clips", "/events", "/about", "/support", "/contact", "/privacy", "/terms", "/cookies", "/legal",
];
