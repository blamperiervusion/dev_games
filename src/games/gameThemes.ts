import type { CSSProperties } from "react"
import type { GameId } from "../lib/gameIds"

/** Thème d’écran (variables CSS) — couleurs hex pour style inline + hooks Phaser. */
export type GameTheme = {
  /** --arcade-page-bg (dégradé / fond page) */
  pageBg: string
  /** --arcade-main-bg (zone de jeu) */
  mainBg: string
  /** --arcade-header-bg */
  headerBg: string
  /** --arcade-accent */
  accent: string
  /** --arcade-accent-muted (texte secondaire teinté) */
  accentMuted: string
  /** --arcade-border */
  border: string
  /** --arcade-panel (cartes, panneaux) */
  panel: string
  /** Couleurs brutes pour canvas Phaser (0xRRGGBB) */
  phaser: { bg: number; accent: number; accent2: number; danger: number; ok: number }
}

export const GAME_COVER: Record<
  GameId,
  { path: string; alt: string }
> = {
  "debug-duck": {
    path: "/arcade-covers/debug-duck.png",
    alt: "Illustration : canard débogueur, ambiance étang et écran d’erreur",
  },
  "git-race": {
    path: "/arcade-covers/git-race.png",
    alt: "Illustration : course de branches Git vers main",
  },
  "stack-overflow-run": {
    path: "/arcade-covers/stack-overflow-run.png",
    alt: "Illustration : ascension style forum Stack Overflow",
  },
  "indentation-defender": {
    path: "/arcade-covers/indentation-defender.png",
    alt: "Illustration : bouclier contre le mauvais alignement de code",
  },
  "crash-prod": {
    path: "/arcade-covers/crash-prod.png",
    alt: "Illustration : serveur en feu, urgence production",
  },
  "code-the-cat": {
    path: "/arcade-covers/code-the-cat.png",
    alt: "Illustration : chat et blocs de code colorés",
  },
  "semicolon-quest": {
    path: "/arcade-covers/semicolon-quest.png",
    alt: "Illustration : bataille de RPG contre le point-virgule",
  },
  "regex-rumble": {
    path: "/arcade-covers/regex-rumble.png",
    alt: "Illustration : duel d’expressions régulières",
  },
  "api-fortress": {
    path: "/arcade-covers/api-fortress.png",
    alt: "Illustration : fortifications défendant une API",
  },
}

export const GAME_THEME: Record<GameId, GameTheme> = {
  "debug-duck": {
    pageBg: "linear-gradient(180deg, #0c1220 0%, #0a0910 50%)",
    mainBg: "rgba(6, 78, 59, 0.12)",
    headerBg: "rgba(4, 47, 46, 0.92)",
    accent: "#5eead4",
    accentMuted: "rgba(94, 234, 212, 0.75)",
    border: "rgba(45, 212, 191, 0.35)",
    panel: "rgba(15, 50, 45, 0.55)",
    phaser: { bg: 0x041f1c, accent: 0x2dd4bf, accent2: 0x14b8a6, danger: 0xf87171, ok: 0x34d399 },
  },
  "git-race": {
    pageBg: "linear-gradient(180deg, #1a0f2e 0%, #0a0910 55%)",
    mainBg: "rgba(88, 28, 135, 0.12)",
    headerBg: "rgba(45, 21, 75, 0.92)",
    accent: "#c4b5fd",
    accentMuted: "rgba(196, 181, 253, 0.8)",
    border: "rgba(139, 92, 246, 0.4)",
    panel: "rgba(46, 16, 75, 0.5)",
    phaser: { bg: 0x120a1a, accent: 0x8b5cf6, accent2: 0x38bdf8, danger: 0xf43f5e, ok: 0x22c55e },
  },
  "stack-overflow-run": {
    pageBg: "linear-gradient(180deg, #132339 0%, #0a0910 50%)",
    mainBg: "rgba(30, 58, 95, 0.15)",
    headerBg: "rgba(20, 40, 70, 0.92)",
    accent: "#7dd3fc",
    accentMuted: "rgba(125, 211, 252, 0.75)",
    border: "rgba(56, 189, 248, 0.35)",
    panel: "rgba(25, 45, 75, 0.5)",
    phaser: { bg: 0x0c1829, accent: 0x38bdf8, accent2: 0xfacc15, danger: 0x64748b, ok: 0x38bdf8 },
  },
  "indentation-defender": {
    pageBg: "linear-gradient(180deg, #0f2918 0%, #0a0910 50%)",
    mainBg: "rgba(6, 78, 59, 0.12)",
    headerBg: "rgba(6, 48, 32, 0.92)",
    accent: "#86efac",
    accentMuted: "rgba(134, 239, 172, 0.75)",
    border: "rgba(52, 211, 153, 0.4)",
    panel: "rgba(6, 40, 28, 0.5)",
    phaser: { bg: 0x0a1f14, accent: 0x22c55e, accent2: 0x60a5fa, danger: 0xef4444, ok: 0x22c55e },
  },
  "crash-prod": {
    pageBg: "linear-gradient(180deg, #2a1212 0%, #0a0908 50%)",
    mainBg: "rgba(60, 20, 20, 0.15)",
    headerBg: "rgba(55, 15, 15, 0.92)",
    accent: "#fca5a5",
    accentMuted: "rgba(252, 165, 165, 0.8)",
    border: "rgba(248, 113, 113, 0.4)",
    panel: "rgba(45, 12, 12, 0.55)",
    phaser: { bg: 0x1a0a0a, accent: 0xf87171, accent2: 0xfbbf24, danger: 0xef4444, ok: 0x22c55e },
  },
  "code-the-cat": {
    pageBg: "linear-gradient(180deg, #1e1a3a 0%, #0a0910 50%)",
    mainBg: "rgba(60, 40, 100, 0.12)",
    headerBg: "rgba(40, 30, 80, 0.92)",
    accent: "#f0abfc",
    accentMuted: "rgba(240, 171, 252, 0.8)",
    border: "rgba(192, 132, 252, 0.4)",
    panel: "rgba(50, 30, 70, 0.5)",
    phaser: { bg: 0x14101f, accent: 0xc084fc, accent2: 0xf472b6, danger: 0xfb7185, ok: 0xa78bfa },
  },
  "semicolon-quest": {
    pageBg: "linear-gradient(180deg, #1a1530 0%, #0a0910 50%)",
    mainBg: "rgba(49, 46, 90, 0.14)",
    headerBg: "rgba(35, 30, 65, 0.92)",
    accent: "#fcd34d",
    accentMuted: "rgba(252, 211, 77, 0.85)",
    border: "rgba(250, 204, 21, 0.35)",
    panel: "rgba(40, 35, 70, 0.5)",
    phaser: { bg: 0x120f24, accent: 0xfbbf24, accent2: 0x818cf8, danger: 0xf87171, ok: 0x34d399 },
  },
  "regex-rumble": {
    pageBg: "linear-gradient(180deg, #1c1428 0%, #0a0910 50%)",
    mainBg: "rgba(67, 30, 80, 0.12)",
    headerBg: "rgba(50, 25, 65, 0.92)",
    accent: "#f9a8d4",
    accentMuted: "rgba(249, 168, 212, 0.8)",
    border: "rgba(244, 114, 182, 0.4)",
    panel: "rgba(55, 25, 70, 0.5)",
    phaser: { bg: 0x1a0f20, accent: 0xec4899, accent2: 0xa78bfa, danger: 0xfb7185, ok: 0xf472b6 },
  },
  "api-fortress": {
    pageBg: "linear-gradient(180deg, #0f2438 0%, #0a0910 50%)",
    mainBg: "rgba(15, 60, 80, 0.14)",
    headerBg: "rgba(10, 45, 60, 0.92)",
    accent: "#67e8f9",
    accentMuted: "rgba(103, 232, 249, 0.75)",
    border: "rgba(34, 211, 238, 0.35)",
    panel: "rgba(10, 45, 58, 0.5)",
    phaser: { bg: 0x0a1824, accent: 0x22d3ee, accent2: 0xa855f7, danger: 0xfca5a5, ok: 0x22c55e },
  },
}

/** Couleur 0xRRGGBB → `#rrggbb` pour Phaser `backgroundColor` */
export function phaserColorHex(rgb: number): string {
  return `#${rgb.toString(16).padStart(6, "0")}`
}

export function themeCssVars(id: GameId): CSSProperties {
  const t = GAME_THEME[id]
  return {
    ["--arcade-page-bg" as string]: t.pageBg,
    ["--arcade-main-bg" as string]: t.mainBg,
    ["--arcade-header-bg" as string]: t.headerBg,
    ["--arcade-accent" as string]: t.accent,
    ["--arcade-accent-muted" as string]: t.accentMuted,
    ["--arcade-border" as string]: t.border,
    ["--arcade-panel" as string]: t.panel,
  } as CSSProperties
}
