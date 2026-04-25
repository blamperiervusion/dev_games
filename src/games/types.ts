import type { GameId } from "../lib/gameIds"

export type ArcadeGameProps = {
  onReportScore: (score: number) => void
  highScore: number
  gameId: GameId
}
