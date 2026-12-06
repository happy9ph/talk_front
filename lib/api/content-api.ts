// PREPARATION de la future integration FastAPI. Ce fichier n'est importe par aucune page dans cette version :
// aucun endpoint n'est appele. Les routes ci-dessous sont des PROPOSITIONS de contrat, pas des endpoints confirmes.
// Voir docs/API_CONTRACTS.md pour les formats attendus.
import { API_BASE_URL } from "@/lib/config";

export const PROPOSED_ENDPOINTS = {
  contents: "GET /contents?lang&type&category&language&speaker&series&q&sort&page&pageSize",
  content: "GET /contents/:slug?lang",
  categories: "GET /categories?lang",
  speakers: "GET /speakers?lang",
  preachings: "GET /preachings?lang (equivalent a /contents?type=preaching)",
  teachings: "GET /teachings?lang",
  podcasts: "GET /podcasts?lang (series + episodes)",
  bibleStories: "GET /bible-stories?lang",
  search: "GET /search?lang&q&category&language&page",
  events: "GET /events?lang&kind&from (evenements non termines, tries par date)",
  event: "GET /events/:slug?lang",
} as const;

/** Client HTTP minimal, pret pour la future implementation de ContentService. Non utilise aujourd'hui. */
export async function apiGet<T>(path: string, params: Record<string, string | number | undefined> = {}): Promise<T> {
  if (!API_BASE_URL) throw new Error("NEXT_PUBLIC_API_BASE_URL n'est pas configure : le site utilise les donnees de demonstration.");
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== "") qs.set(k, String(v));
  const res = await fetch(`${API_BASE_URL}${path}${qs.size ? `?${qs}` : ""}`, { next: { revalidate: 60 } });
  if (!res.ok) throw new Error(`API ${res.status} sur ${path}`);
  return (await res.json()) as T;
}
