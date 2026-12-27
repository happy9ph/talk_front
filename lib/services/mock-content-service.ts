// Implementation de DEMONSTRATION du ContentService : lit les donnees locales de lib/mock, sans reseau ni backend.
import { MOCK_CONTENTS } from "@/lib/mock/contents";
import { mockEvents } from "@/lib/mock/events";
import { buildContentService, type ContentSource } from "./build-content-service";

export const mockSource: ContentSource = {
  contents: async () => MOCK_CONTENTS,
  events: async (now) => mockEvents(now),
};

export const mockContentService = buildContentService(mockSource);
