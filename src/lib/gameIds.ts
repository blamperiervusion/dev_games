export const GAMES_ORDER = [
  "debug-duck",
  "git-race",
  "stack-overflow-run",
  "indentation-defender",
  "crash-prod",
  "code-the-cat",
  "semicolon-quest",
  "regex-rumble",
  "api-fortress",
] as const

export type GameId = (typeof GAMES_ORDER)[number]

export function isGameId(s: string): s is GameId {
  return (GAMES_ORDER as readonly string[]).includes(s)
}
