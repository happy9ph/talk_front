# Audit des dépendances (npm audit)

Dernière vérification : 5 décembre 2026, `next@15.5.29` (dernière version 15.x publiée), Node 22.

## 1. PostCSS embarqué par Next.js — corrigé

| | |
|---|---|
| Paquet concerné | `postcss` **8.4.31**, copie privée embarquée par `next` (`node_modules/next/node_modules/postcss`) |
| Plage vulnérable | `postcss <= 8.5.22` (sévérité npm : **high**) ; npm signale donc `next` 9.3.4-canary.0 à 16.3.0-preview.10 (**moderate**) |
| Avis | [GHSA-qx2v-qp2m-jg93](https://github.com/advisories/GHSA-qx2v-qp2m-jg93) : XSS, `</style>` non échappé dans la sortie de `stringify` (< 8.5.10)<br>[GHSA-6g55-p6wh-862q](https://github.com/advisories/GHSA-6g55-p6wh-862q), [GHSA-r28c-9q8g-f849](https://github.com/advisories/GHSA-r28c-9q8g-f849), [GHSA-fxqj-rqcc-2cmp](https://github.com/advisories/GHSA-fxqj-rqcc-2cmp) : lecture de fichiers `.map` arbitraires via un commentaire `sourceMappingURL` contrôlé par l'attaquant (≤ 8.5.22) |
| Impact réel ici | Faible. PostCSS ne tourne qu'**au build** et ne traite que nos propres feuilles de style (`app/globals.css`). Aucun CSS fourni par un utilisateur n'est jamais compilé, et PostCSS n'est pas exécuté en production. |
| Correctif de `npm audit fix --force` | Installer `next@16.5.0` : migration **majeure**, non faite (non demandée, compatibilité non vérifiée). Aucune version 15.x de Next n'embarque un PostCSS corrigé. |
| **Correctif appliqué** | `overrides` ciblé dans `package.json` : `"next": { "postcss": "^8.5.34" }`. Même version majeure (8.x), aucune API changée. Vérifié : build, lint, typecheck, 31 tests et parcours navigateur OK. `npm ls postcss` → `8.5.34` partout. |
| À retirer quand | Le projet passera à une version de Next qui embarque `postcss >= 8.5.23` (Next 16.x). |

## 2. Vitest (outil de test, développement uniquement) — signalé, non migré

| | |
|---|---|
| Paquets | `vitest@3.2.7` → `tinypool@1.1.1` (**critical**), `@vitest/mocker` (**moderate**) |
| Avis | [GHSA-5gmw-xhrv-c9v3](https://github.com/advisories/GHSA-5gmw-xhrv-c9v3), [GHSA-85c8-ppgw-ccpr](https://github.com/advisories/GHSA-85c8-ppgw-ccpr) (pollution de prototype dans les options de worker), [GHSA-82fw-gwwq-j7x9](https://github.com/advisories/GHSA-82fw-gwwq-j7x9), [GHSA-qxg6-89mg-rqv8](https://github.com/advisories/GHSA-qxg6-89mg-rqv8) (serveur de mocks du mode navigateur/watch) |
| Impact réel ici | Très faible. `vitest` est une `devDependency` : il n'est ni dans le build Next ni déployé sur Vercel. Les tests tournent en `vitest run` (pas de serveur exposé, pas de mode navigateur) sur notre propre code. |
| Version corrigée | `vitest >= 4.1.12` (npm propose `5.1.2`). Changement majeur : l'installation de `vitest@4.1.12` échoue actuellement avec npm 10.9 (`Cannot read properties of null (reading 'edgesOut')` lors de la résolution des peer dependencies). |
| Recommandation | Migrer Vitest dans une PR dédiée (4.1.12+ ou 5.x), avec vérification des 31 tests. Non bloquant pour la production. |

## Commandes de vérification

```bash
npm ls postcss        # doit afficher 8.5.34 (overridden) sous next
npm audit --omit=dev  # dépendances de production : 0 vulnérabilité attendue
npm audit             # restent uniquement les alertes Vitest (dev)
```
