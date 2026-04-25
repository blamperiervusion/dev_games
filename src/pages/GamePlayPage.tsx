import { Suspense, useCallback, useState } from "react"
import { useParams } from "react-router-dom"
import { GameShell } from "../app/GameShell"
import { GAME_LIST, lazyById, type GameListEntry, type GameLoader } from "../games/registry"
import { themeCssVars } from "../games/gameThemes"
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
      gameId={gameId}
      title={m.title}
      pitch={m.pitch}
      cover={m.cover}
      onReport={onReport}
      highScore={highScore}
    />
  )
}

function GamePlayInner({
  Game,
  gameId,
  title,
  pitch,
  cover,
  onReport,
  highScore,
}: {
  Game: GameLoader
  gameId: GameId
  title: string
  pitch: string
  cover: GameListEntry["cover"]
  onReport: (n: number) => void
  highScore: number
}) {
  const [runId, setRunId] = useState(0)
  const restart = useCallback(() => setRunId((k) => k + 1), [])

  return (
    <GameShell
      title={title}
      pitch={pitch}
      coverSrc={cover.path}
      coverAlt={cover.alt}
      themeStyle={themeCssVars(gameId)}
      onRestart={restart}
    >
      <Suspense
        fallback={
          <p
            className="text-center text-sm"
            style={{ color: "var(--arcade-accent-muted, #a1a1aa)" }}
          >
            Chargement…
          </p>
        }
      >
        <Game key={runId} gameId={gameId} onReportScore={onReport} highScore={highScore} />
      </Suspense>
    </GameShell>
  )
}
