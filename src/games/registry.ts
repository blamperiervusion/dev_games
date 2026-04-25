import { lazy, type ComponentType, type LazyExoticComponent } from "react"
import type { GameId } from "../lib/gameIds"
import { GAME_COVER, GAME_THEME, type GameTheme } from "./gameThemes"
import type { ArcadeGameProps } from "./types"

export type GameLoader = LazyExoticComponent<ComponentType<ArcadeGameProps>>

export const GAME_LOADERS: Record<GameId, () => Promise<{ default: ComponentType<ArcadeGameProps> }>> = {
  "debug-duck": () =>
    import("./debugDuck/DebugDuck").then((m) => ({ default: m.DebugDuck })),
  "git-race": () => import("./gitRace/GitRace").then((m) => ({ default: m.GitRace })),
  "stack-overflow-run": () =>
    import("./stackOverflowRun/StackOverflowRun").then((m) => ({
      default: m.StackOverflowRun,
    })),
  "indentation-defender": () =>
    import("./indentationDefender/IndentationDefender").then((m) => ({
      default: m.IndentationDefender,
    })),
  "crash-prod": () =>
    import("./crashProd/CrashProd").then((m) => ({ default: m.CrashProd })),
  "code-the-cat": () =>
    import("./codeTheCat/CodeTheCat").then((m) => ({ default: m.CodeTheCat })),
  "semicolon-quest": () =>
    import("./semicolonQuest/SemicolonQuest").then((m) => ({
      default: m.SemicolonQuest,
    })),
  "regex-rumble": () =>
    import("./regexRumble/RegexRumble").then((m) => ({ default: m.RegexRumble })),
  "api-fortress": () =>
    import("./apiFortress/ApiFortress").then((m) => ({ default: m.ApiFortress })),
}

export type GameListEntry = {
  id: GameId
  title: string
  pitch: string
  genre: string
  cover: (typeof GAME_COVER)[GameId]
  theme: GameTheme
}

const GAME_BASE: Omit<GameListEntry, "cover" | "theme">[] = [
  {
    id: "debug-duck",
    title: "Debug Duck",
    pitch: "QCM : 50 situations d’erreurs classiques, explication et 3 choix.",
    genre: "Quiz",
  },
  { id: "git-race", title: "Git: course vers master", pitch: "Commits, évite les merge conflicts.", genre: "Course" },
  { id: "stack-overflow-run", title: "Stack Overflow: The Game", pitch: "Upvotes, évite les piliers (duplicate).", genre: "Action" },
  { id: "indentation-defender", title: "Indentation Defender", pitch: "Bouclier : bloque l’indentation hérétique.", genre: "Défense" },
  { id: "crash-prod", title: "Crash Prod Simulator", pitch: "Garde la stabilité le plus longtemps possible.", genre: "Survie" },
  { id: "code-the-cat", title: "Code the Cat", pitch: "Enchaîne les bons blocs logiques pour le chat.", genre: "Logique" },
  { id: "semicolon-quest", title: "Semicolon Quest", pitch: "RPG : syntaxe propre blesse le boss `;` géant.", genre: "RPG" },
  { id: "regex-rumble", title: "Regex Rumble", pitch: "Une chaîne pour deux expressions régulières.", genre: "Combat" },
  { id: "api-fortress", title: "API Fortress", pitch: "Tours pour stopper le trafic malveillant.", genre: "Tower defense" },
]

export const GAME_LIST: GameListEntry[] = GAME_BASE.map((g) => ({
  ...g,
  cover: GAME_COVER[g.id],
  theme: GAME_THEME[g.id],
}))

export const lazyById: Record<GameId, GameLoader> = {
  "debug-duck": lazy(GAME_LOADERS["debug-duck"]),
  "git-race": lazy(GAME_LOADERS["git-race"]),
  "stack-overflow-run": lazy(GAME_LOADERS["stack-overflow-run"]),
  "indentation-defender": lazy(GAME_LOADERS["indentation-defender"]),
  "crash-prod": lazy(GAME_LOADERS["crash-prod"]),
  "code-the-cat": lazy(GAME_LOADERS["code-the-cat"]),
  "semicolon-quest": lazy(GAME_LOADERS["semicolon-quest"]),
  "regex-rumble": lazy(GAME_LOADERS["regex-rumble"]),
  "api-fortress": lazy(GAME_LOADERS["api-fortress"]),
}
