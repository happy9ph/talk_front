# talk_front — site Talk The Talk

Next.js 16 (App Router) + TypeScript. Routes localisées `/fr`, `/en`, `/sw`.
Le site consomme l'API `talk_back` (FastAPI) ; il ne contient aucun secret.

## Démarrer
```bash
npm ci
cp .env.example .env.local
npm run dev        # http://localhost:3000
```

## Contrôles
```bash
npm run lint       # typecheck (tsc) + scripts/check-repo.mjs
npm run build
```
`scripts/check-repo.mjs` vérifie que les dictionnaires FR/EN/SW ont les mêmes clés et qu'aucun secret
n'est exposé (`NEXT_PUBLIC_*` suspect, clé Google, fichier `.env` versionné).
ESLint n'est pas encore configuré (voir « Points ouverts »).

## Variables d'environnement
| Variable | Rôle |
|---|---|
| `NEXT_PUBLIC_API_URL` | URL de l'API `talk_back` (publique, jamais de secret) |
| `NEXT_PUBLIC_SITE_URL` | URL publique du site (canonical, sitemap, Open Graph) |
| `NEXT_PUBLIC_YOUTUBE_URL`, `NEXT_PUBLIC_IOS_URL`, `NEXT_PUBLIC_ANDROID_URL` | Optionnels : liens de la bande « disponible sur » (masquée si aucun n'est renseigné) |

La clé YouTube vit **uniquement** côté `talk_back` (variable serveur sur Render).

## Structure
- `app/[lang]/` : pages (accueil en portail, `videos`, `shows` et `shows/[slug]` (émissions), sections `preachings|teachings|podcasts|bible-stories`, `search`, `about`, `support`, `privacy`, `terms`).
- `components/` : Header (menu mobile), Footer, ContentList, ContentCard, etc.
- `dictionaries/` : textes d'interface FR/EN/SW.
- `lib/` : client API, i18n, sections éditoriales, SEO.
- `proxy.ts` : redirection vers la langue (cookie `ttt_lang` > `Accept-Language` > `fr`).

## Décisions en attente
- Langue par défaut (`fr` provisoire).
- Palette (noir / blanc / gris du logo + vert d'accent, `app/globals.css`) : à confirmer.
- Pages légales provisoires : à faire valider avant publication.
- Textes en kiswahili : à faire relire.
- Aucun Live TV, programme ou grille : hors périmètre du lancement.
