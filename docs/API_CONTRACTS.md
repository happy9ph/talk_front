# API et données du site

## Ce qui est branché

`NEXT_PUBLIC_API_BASE_URL` (sans `/api/v1`) active l'API du dépôt privé `talk_back`. Vide : vidéos officielles des émissions seulement.
Les appels partent du serveur Next.js uniquement (`lib/api/content-api.ts`), avec un cache de 15 minutes.

| Route de l'API | Utilisation |
|---|---|
| `GET /api/v1/youtube-latest?max_results=50` | Vidéos de la chaîne (5 minutes et plus : les génériques et annonces sont écartés) |
| `GET /api/v1/youtube-latest?rubrique=…` | Rattache chaque vidéo à son émission |
| `GET /api/v1/site/medias` | Médias publiés dans l'app : prédications, podcasts, vidéos |
| `GET /api/v1/site/feed` | Annonces et exhortations en cours (accueil, page de l'événement lié), vidéos Bible Stories |
| `GET /api/v1/site/stories` | Histoires pour enfants à lire (Bible Stories) |
| `GET /api/v1/events` | Agenda et affiches |

Les fichiers du stockage ont des liens signés de quelques heures : les pages pointent vers `/api/media/{feed,media,event}/{id}/{video,file,image}`,
qui redirige vers un lien encore valable. Une exhortation terminée disparaît de l'accueil et son fichier répond 404.
Les Bible Stories ne s'affichent que dans leur section. Opportunités, commentaires, j'aime, livres et plans de lecture restent dans l'app.

Seuls les contenus publiés s'affichent. Si l'API ne répond pas, la dernière page valide reste en ligne. Les émissions et thèmes
viennent de `lib/catalog/taxonomy.ts`.
L'indexation reste une décision séparée : `NEXT_PUBLIC_ALLOW_INDEXING=true`.

Le reste de ce document décrit les types de l'interface et des routes **proposées**, pas encore présentes dans l'API.

## Types échangés (`lib/types/content.ts`)

| Type | Champs principaux |
|---|---|
| `Content` | `id, slug, type, title, description, thumbnail?, categories[], language, subtitles[], durationSeconds?, publishedAt, speaker?, youtubeId?, audioUrl?, bibleReference?, aiGenerated?, featured?` |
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
- `aiGenerated` doit être renseigné pour tout contenu utilisant des illustrations ou narrations générées par IA.
- Un podcast sans `audioUrl` ni `youtubeId` affiche un message « audio pas encore disponible » (aucun flux simulé).

## Evenements (proposition)

`GET /events?lang&kind&from` : evenements non termines, tries par `startsAt` croissant. `GET /events/:slug?lang`.

```json
{
  "id": "ev-sunday", "slug": "culte-du-dimanche", "kind": "worship | prayer | conference | youth | live",
  "title": "Culte du dimanche", "summary": "…", "description": "…",
  "startsAt": "2026-12-06T10:00:00+02:00", "endsAt": "2026-12-06T12:30:00+02:00",
  "recurrence": "weekly", "venue": { "name": "Viens et Vois Church", "address": null, "city": null },
  "liveUrl": "https://…", "registerUrl": null, "image": null, "tone": 1, "featured": false
}
```

Pour un rendez-vous hebdomadaire, `startsAt`/`endsAt` designent la prochaine occurrence. Fichier .ics servi par le frontend : `/{lang}/events/{slug}/calendar`.
