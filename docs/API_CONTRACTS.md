# Contrats frontend pour la future API (proposition)

> Ces routes sont des **propositions** issues des besoins de l'interface. Elles ne correspondent pas à des endpoints
> backend confirmés et **ne sont appelées nulle part** dans cette version : le site fonctionne avec les services de
> démonstration (`lib/services/mock-content-service.ts`).

## Principe de raccordement

Les pages n'importent que `contentService` (`lib/services/index.ts`), qui implémente l'interface `ContentService`
(`lib/services/content-service.ts`). Pour brancher FastAPI :

1. Implémenter `ContentService` dans `lib/api/content-api.ts` avec `apiGet()` (déjà prêt).
2. Dans `lib/services/index.ts`, choisir cette implémentation quand `NEXT_PUBLIC_API_BASE_URL` est défini et passer `DATA_SOURCE` à `"api"`
   (le `noindex` disparaît alors automatiquement).
3. Aucune page ni composant n'a besoin d'être réécrit. Les catalogues filtrent aujourd'hui côté client avec
   `lib/services/query.ts` ; avec un gros volume, la page pourra appeler `contentService.list()` avec les paramètres d'URL.

## Types échangés (`lib/types/content.ts`)

| Type | Champs principaux |
|---|---|
| `Content` | `id, slug, type, title, description, thumbnail?, categories[], language, subtitles[], durationSeconds?, publishedAt, speaker?, youtubeId?, audioUrl?, series?, episode?, bibleReference?, aiGenerated?, featured?, isDemo` |
| `LocalizedContent` | idem, avec `title` et `description` en `{ fr, en, sw }` (si l'API renvoie toutes les langues) |
| `Category` | `slug, name` (nom dans la langue demandée) |
| `Speaker` | `slug, name, role` |
| `PodcastSeries` | `slug, title, description, episodes: Content[]` |
| `Collection` | `slug, title, description, items: Content[]` |
| `Pagination` | `page, pageSize, total, totalPages` |
| `Paginated<T>` | `items: T[], pagination` |
| `SearchResult` | `Paginated<Content> & { query, countsByType }` |

`type` ∈ `video | preaching | teaching | podcast | bible-story` · `language` ∈ `fr | en | sw` · `sort` ∈ `recent | oldest | title | duration`.

## Endpoints proposés

| Besoin | Route proposée | Paramètres | Réponse |
|---|---|---|---|
| Catalogue | `GET /contents` | `lang, type, category, language, speaker, series, q, sort, page, pageSize` | `Paginated<Content>` |
| Détail | `GET /contents/:slug` | `lang` | `Content` (404 si inconnu) |
| Contenus liés | `GET /contents/:slug/related` | `lang, limit` | `Content[]` |
| Thèmes | `GET /categories` | `lang` | `Category[]` |
| Intervenants | `GET /speakers` | `lang` | `Speaker[]` |
| Prédications / Enseignements / Bible Stories | `GET /preachings`, `/teachings`, `/bible-stories` | comme `/contents` | `Paginated<Content>` |
| Podcasts | `GET /podcasts` | `lang` | `PodcastSeries[]` |
| Accueil éditorial | `GET /home` | `lang` | `{ hero: Content[], featured: Content, collections: Collection[] }` |
| Recherche | `GET /search` | `lang, q, category, language, type, page` | `SearchResult` |
| Sitemap | `GET /contents/slugs` | — | `{ slug, publishedAt }[]` |

## Règles

- Aucune clé YouTube ni secret côté navigateur : seules des variables `NEXT_PUBLIC_*` non sensibles sont lues.
- `isDemo` doit valoir `false` pour les contenus réels ; les données structurées `VideoObject` ne sont émises que dans ce cas.
- `aiGenerated` doit être renseigné pour tout contenu utilisant des illustrations ou narrations générées par IA.
- Un podcast sans `audioUrl` ni `youtubeId` affiche un message « audio pas encore disponible » (aucun flux simulé).

## Evenements (proposition)

`GET /events?lang&kind&from` : evenements non termines, tries par `startsAt` croissant. `GET /events/:slug?lang`.

```json
{
  "id": "ev-sunday", "slug": "culte-du-dimanche", "kind": "worship | prayer | conference | youth | live",
  "title": "Culte du dimanche", "summary": "…", "description": "…",
  "startsAt": "2026-12-06T10:00:00+02:00", "endsAt": "2026-12-06T12:30:00+02:00",
  "recurrence": "weekly", "venue": { "name": "Viens et Viens Church", "address": null, "city": null },
  "liveUrl": "https://…", "registerUrl": null, "image": null, "tone": 1, "featured": false, "isDemo": false
}
```

Pour un rendez-vous hebdomadaire, `startsAt`/`endsAt` designent la prochaine occurrence. Fichier .ics servi par le frontend : `/{lang}/events/{slug}/calendar`.
