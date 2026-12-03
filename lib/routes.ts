// Type de contenu (API) -> rubrique dediee du site. Les types sans rubrique retombent sur /videos.
export const TYPE_PATH: Record<string, string> = {
  preaching: "preachings",
  teaching: "teachings",
  podcast: "podcasts",
  bible_story: "bible-stories",
};
export const typeHref = (lang: string, type: string) => `/${lang}/${TYPE_PATH[type] ?? "videos"}`;
