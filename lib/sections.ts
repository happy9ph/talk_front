// Sections editoriales : slug d'URL <-> type de contenu cote API <-> cle de dictionnaire.
export const SECTIONS = [
  { slug: "preachings", type: "preaching", navKey: "preachings" },
  { slug: "teachings", type: "teaching", navKey: "teachings" },
  { slug: "podcasts", type: "podcast", navKey: "podcasts" },
  { slug: "bible-stories", type: "bible_story", navKey: "bibleStories" },
] as const;

export type Section = (typeof SECTIONS)[number];
export const sectionBySlug = (slug: string): Section | undefined => SECTIONS.find((s) => s.slug === slug);
export const sectionByType = (type: string): Section | undefined => SECTIONS.find((s) => s.type === type);
