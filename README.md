# talk_front — Talk The Talk Web

Frontend du média chrétien **Talk The Talk** (fondé par Viens et Vois Church).
Next.js 15 (App Router) · React 19 · TypeScript · CSS natif (design system centralisé). Trois langues : `fr`, `en`, `sw`.

> Les contenus réels viennent de l'API Talk The Talk (`NEXT_PUBLIC_API_BASE_URL`). Sans elle, ou pour les rubriques encore vides,
> le site affiche des données fictives clairement signalées (badges « Démo »).

## Démarrer

```bash
npm ci
cp .env.example .env.local   # facultatif
npm run dev                  # http://localhost:3000 -> redirige vers /fr, /en ou /sw
```

| Script | Rôle |
|---|---|
| `npm run lint` | ESLint (next/core-web-vitals + TypeScript) puis `tsc --noEmit` |
| `npm test` | Tests unitaires Vitest (recherche/filtres/tri/pagination, données, dictionnaires, validation) |
| `npm run check` | Parité des dictionnaires et absence de secrets exposés |
| `npm run build` | Build de production (toutes les pages pré-générées : 132 pages) |

## Architecture

```
app/[lang]/            routes localisées (accueil, videos, videos/[slug], preachings, teachings, podcasts,
                       bible-stories, search, about, support, contact, privacy, terms, cookies, legal, 404, error)
components/
  layout/              Header, Footer
  navigation/          LanguageSwitcher, SearchBar
  content/             ContentCard (3 variantes), Thumb, ContentExplorer, CatalogSection, PageHero, LegalPage
  media/               VideoPlayer (façade YouTube), HeroCarousel, ShareButton
  sections/            ContentRail, Rail, FeaturedContent, SupportBanner
  search/              SearchView
  forms/               ContactForm
  ui/                  Icon, SectionHeading, Breadcrumbs, Pagination, States (Empty/Loading/Error), Logo
lib/
  types/content.ts     contrats de données (Content, Category, Speaker, PodcastSeries, Collection, Pagination...)
  mock/                DONNÉES DE DÉMONSTRATION (contenus, thèmes, intervenants, séries, config éditoriale de l'accueil)
  services/            interface ContentService, construction à partir d'une source (démo ou API), query.ts, point d'entrée index.ts
  api/                 contenus réels lus sur l'API Talk The Talk (dépôt talk_back) — voir docs/API_CONTRACTS.md
  i18n.ts, seo.ts, config.ts, routes.ts, utils/
dictionaries/          fr.json, en.json, sw.json (mêmes clés, vérifiées par les tests)
```

- **Pages → services → données** : les pages n'importent jamais `lib/mock` ; elles passent par `contentService`.
  Remplacer la source de données ne demande pas de réécrire les pages (voir `docs/API_CONTRACTS.md`).
- **État d'interface dans l'URL** : recherche, filtres, tri et page (`?q=&category=&page=`) sont partageables
  et conservés par le sélecteur de langue.
- **i18n** : routes `/fr`, `/en`, `/sw` ; le middleware choisit la langue (cookie `ttt_lang` > Accept-Language > défaut configurable).
  Toutes les chaînes d'interface sont dans `dictionaries/`.

## Design

Système **« Bleu ardoise »** : une seule couleur de marque (bleu ardoise) déclinée en nuances, des neutres froids et un
neutre chaud (papier/sable) réservé aux espaces éditoriaux. Typographie (3 polices au maximum, comme WhatsApp/Facebook) : **police système** (texte et
titres : SF Pro, Segoe UI, Roboto selon l’appareil, rien à télécharger), **Roboto Condensed** (surtitres, badges et visuels), **Georgia** (citations). Tokens en tête de
`app/globals.css`.

- En-tête court : Émissions, Vidéos, Podcasts, À propos (+ recherche, langue, Soutenir). Prédications, enseignements
  et Bible Stories sont regroupés sous Vidéos (sous-navigation `components/navigation/FormatNav.tsx`).
- Chaque rubrique a son ambiance (`PageHero variant`) : Vidéos clair, Prédications nuit, Enseignements papier et serif,
  Podcasts bleu profond, Bible Stories sable, À propos éditorial.
- Chaque émission a sa couleur, reprise par ses épisodes. Les vignettes de démonstration sont des cartons typographiques
  locaux (aucune image tierce), à remplacer par les miniatures et affiches officielles.
- Pas de rotation automatique ni d'animation décorative ; `prefers-reduced-motion` respecté.

## Configuration (`.env.example`)

`NEXT_PUBLIC_APP_NAME`, `NEXT_PUBLIC_DEFAULT_LOCALE`, `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_API_BASE_URL` (adresse de l'API ; vide = démonstration),
`NEXT_PUBLIC_DEMO_YOUTUBE_ID`, `NEXT_PUBLIC_CONTACT_EMAIL`. **Jamais de secret dans une variable `NEXT_PUBLIC_*`.**

## Sécurité des dépendances

`npm audit --omit=dev` : 0 vulnérabilité. L'alerte PostCSS embarquée par Next.js est corrigée par un `overrides` ciblé (`postcss ^8.5.34`, même version majeure) ; les alertes restantes concernent Vitest, outil de test non déployé. Détail, impact et versions corrigées : [docs/SECURITY_AUDIT.md](docs/SECURITY_AUDIT.md).

## Mode démonstration

Tant que `DATA_SOURCE` vaut `mock` : chaque page porte `<meta name="robots" content="noindex, follow">`, `robots.txt` n'annonce aucun sitemap, aucun JSON-LD n'est émis pour les contenus fictifs et chaque contenu fictif porte un badge « Démo » (le bandeau global a été retiré à la demande du propriétaire). Si la vidéo YouTube de test ne se charge pas (erreur ou délai de 12 s), le lecteur affiche un état explicatif avec « Réessayer » et « Ouvrir sur YouTube ».

## Hors périmètre de cette version

Backend, authentification, paiements et dons en ligne, administration, publication par des partenaires,
Live TV / émissions / grille de programmation.

## À valider

- Palette exacte, langue par défaut, textes juridiques (provisoires), relecture du kiswahili et du nyanja (chinyanja, ajouté en 4e langue ; contenus de démonstration en anglais pour cette langue) par des locuteurs natifs.
- Moyens de soutien autorisés, coordonnées de contact officielles, présentation de l'équipe.
- Vidéo YouTube de démonstration (`NEXT_PUBLIC_DEMO_YOUTUBE_ID`).
