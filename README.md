# Coding Arcade

Hub web (Vite + React + TypeScript) regroupant neuf mini-jeux thématiques “développeur”. Les scores sont stockés en **localStorage** sur l’appareil (préfixe `ca_v1_`).

## Démarrage

```bash
npm install
npm run dev
```

Ouvre l’URL affichée (souvent `http://localhost:5173`).

## Build production

```bash
npm run build
npm run preview
```

## Structure

- `src/pages/Hub.tsx` — grille 3×3, liens vers `/play/<id-jeu>`
- `src/pages/GamePlayPage.tsx` — chargement paresseux d’un mini-jeu
- `src/games/` — un dossier par jeu (React ou Phaser 3)
- `src/store/useArcadeStore.ts` — Zustand + persistance
- `public/arcade-poster.png` — source 3×3 ; `npm run generate-arcade-covers` régénère `public/arcade-covers/<id>.png` (ordre des cases = `GAMES_ORDER` dans `src/lib/gameIds.ts`)

## Liste des jeux (ids d’URL)

| Id | Description courte |
| --- | --- |
| `debug-duck` | Clics sur bugs dans un extrait de code |
| `git-race` | Course : commits, conflits, ligne d’arrivée “master” |
| `stack-overflow-run` | Flap + upvotes, évite les piliers |
| `indentation-defender` | Bloque des “bugs” d’indentation |
| `crash-prod` | Survie d’un serveur (actions + commandes) |
| `code-the-cat` | Ordre de blocs type mini-logique |
| `semicolon-quest` | RPG au tour par tour, ligne valide / oubli de `;` |
| `regex-rumble` | Chaîne testée par deux regex |
| `api-fortress` | Placer des tours (auth / rate / validation) |

## Prérequis

Node **20.19+** ou **22.12+** recommandé pour l’outillage (ESLint / Vite).
# dev_games
