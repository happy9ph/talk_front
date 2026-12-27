// Point d'entree unique des services frontend. Les pages importent `contentService` d'ici et jamais lib/mock directement.
// NEXT_PUBLIC_API_BASE_URL renseigne : contenus reels de l'API Talk The Talk. Vide : donnees de demonstration.
import { apiSource } from "@/lib/api/content-api";
import { API_BASE_URL } from "@/lib/config";
import { buildContentService } from "./build-content-service";
import type { ContentService } from "./content-service";
import { mockContentService } from "./mock-content-service";

export const DATA_SOURCE: "mock" | "api" = API_BASE_URL ? "api" : "mock";
export const contentService: ContentService = API_BASE_URL ? buildContentService(apiSource) : mockContentService;
export type { ContentService, HomeData } from "./content-service";
