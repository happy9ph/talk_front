# talk_front — site Talk The Talk

Next.js 15 (App Router) + TypeScript. Routes localisées `/fr`, `/en`, `/sw`.
Consomme l'API `talk_back` via `NEXT_PUBLIC_API_URL` (jamais d'URL ni de clé codée en dur).

```bash
npm install
cp .env.example .env.local
npm run dev        # http://localhost:3000
npm run build && npm start
```

## Pages
Accueil (carrousel « À la une » alimenté par `/hero`, affiches des formats, rangées de contenus), Vidéos, Prédications,
Enseignements, Podcasts, Bible Stories, détail/lecteur (YouTube nocookie, JSON-LD), À propos, Soutenir, Contact,
Confidentialité, Conditions, Mentions légales, 404/erreur/chargement.

## Design
Mixed (sections claires + sombres) + accent vert, construit autour du logo Talk The Talk (`lib/logoData.ts`, blanc via CSS sur fond sombre).
Palette provisoire dans `app/globals.css` : à confirmer avec la charte finale. L'identité d'EMCI TV n'est pas reprise.

## Configuration (`.env.example`)
- `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_SITE_URL` : API et URL publique (SEO, sitemap, canonical).
- `NEXT_PUBLIC_CONTACT_EMAIL` : vide = « bientôt disponible » sur la page Contact.
- **Dons désactivés par défaut** (Blueprint 4.9 / 12). Le formulaire n'est qu'un aperçu tant que `NEXT_PUBLIC_DONATIONS_ENABLED=true`
  **et** `NEXT_PUBLIC_DONATION_URL` (https) ne sont pas fournis. Le site ne saisit ni ne stocke aucune donnée de paiement :
  il redirige vers la page de paiement hébergée du prestataire. Un vrai checkout (montant imposé, webhooks, reçus) demandera
  le choix du prestataire, une validation juridique/financière et un endpoint côté `talk_back`.

## À valider avant lancement
- Textes juridiques (`dictionaries/*.json`, section `legal`) : provisoires. Kiswahili : à faire relire par un locuteur natif.
- Langue par défaut (`fr`) et règle de détection (cookie > Accept-Language > défaut).
- Moyens de paiement affichés dans l'aperçu (carte, mobile money, virement) : à confirmer.
- Pas d'émissions TV, de Live ni de grille : hors périmètre du lancement.

Déploiement : Vercel, variables `NEXT_PUBLIC_*` ci-dessus.
