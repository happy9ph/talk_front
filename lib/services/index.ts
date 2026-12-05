// Point d'entree unique des services frontend. Les pages importent `contentService` d'ici et jamais lib/mock directement.
// Raccordement backend (mission ulterieure) : implementer ContentService dans lib/api/content-api.ts puis le selectionner
// ici quand API_BASE_URL est defini. Tant que ce n'est pas fait, le site utilise exclusivement les donnees de demonstration.
import type { ContentService } from "./content-service";
import { mockContentService } from "./mock-content-service";

export const contentService: ContentService = mockContentService;
export const DATA_SOURCE: "mock" | "api" = "mock";
export type { ContentService, HomeData } from "./content-service";
