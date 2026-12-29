// Point d'entree unique des services frontend : les pages importent `contentService` d'ici.
// NEXT_PUBLIC_API_BASE_URL renseigne : contenus publies sur l'API Talk The Talk. Vide : seules les videos officielles des emissions.
import { apiSource, officialSource } from "@/lib/api/content-api";
import { API_BASE_URL } from "@/lib/config";
import { buildContentService } from "./build-content-service";

export const contentService = buildContentService(API_BASE_URL ? apiSource : officialSource);
export type { ContentService } from "./content-service";
