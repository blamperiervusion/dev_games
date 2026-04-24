import { Suspense, useCallback, useState } from "react"
import { useParams } from "react-router-dom"
import { GameShell } from "../app/GameShell"
import { GAME_LIST, lazyById, type GameLoader } from "../games/registry"
import { isGameId, type GameId } from "../lib/gameIds"
import { useArcadeStore } from "../store/useArcadeStore"
import { NotFound } from "./NotFound"

const meta = Object.fromEntries(GAME_LIST.map((g) => [g.id, g])) as Record<
  GameId,
  (typeof GAME_LIST)[number]
>

export function GamePlayPage() {
  const { gameId = "" } = useParams()
  const highScore = useArcadeStore((s) =>
    isGameId(gameId) ? (s.scores[gameId] ?? 0) : 0,
  )
  const setHighScore = useArcadeStore((s) => s.setHighScore)
  const onReport = useCallback(
    (n: number) => {
      if (isGameId(gameId)) setHighScore(gameId, n)
    },
    [gameId, setHighScore],
  )

  if (!isGameId(gameId)) return <NotFound />

  const Game = lazyById[gameId]
  const m = meta[gameId]

  return (
    <GamePlayInner
      key={gameId}
      Game={Game}
      title={m.title}
      onReport={onReport}
      highScore={highScore}
    />
  )
}

function GamePlayInner({
  Game,
  title,
  onReport,
  highScore,
}: {
  Game: GameLoader
  title: string
  onReport: (n: number) => void
  highScore: number
}) {
  const [runId, setRunId] = useState(0)
  const restart = useCallback(() => setRunId((k) => k + 1), [])

  return (
    <GameShell title={title} onRestart={restart}>
      <Suspense
        fallback={
          <p className="text-center text-sm text-zinc-500">Chargement…</p>
        }
      >
        <Game key={runId} onReportScore={onReport} highScore={highScore} />
      </Suspense>
    </GameShell>
  )
}
