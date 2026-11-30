# talk_front — site Talk The Talk

Next.js 15 (App Router) + TypeScript. Routes localisees `/fr`, `/en`, `/sw`.
Consomme l'API `talk_back` via `NEXT_PUBLIC_API_URL` (jamais d'URL ni de cle codee en dur).

```bash
npm install
cp .env.example .env.local
npm run dev        # http://localhost:3000
npm run build && npm start
```

- Textes d'interface : `dictionaries/{fr,en,sw}.json` (le kiswahili est a faire relire).
- Palette provisoire verte dans `app/globals.css` : a confirmer avec le logo.
- Langue par defaut (`fr`) et regle de detection (cookie > Accept-Language > defaut) : a valider.
- Pas d'emissions TV, de Live ni de grille : hors perimetre du lancement.
- Pas de pages legales ni de moyens de paiement tant qu'ils ne sont pas valides.

Deploiement : Vercel, variables `NEXT_PUBLIC_API_URL` (URL Render de talk_back) et `NEXT_PUBLIC_SITE_URL`.
# talk_front
