import { useCallback, useEffect, useRef, useState } from "react"
import type { ArcadeGameProps } from "../types"

type Row = { text: string; bugId: number | null }
type LevelDef = { name: string; seconds: number; rows: Row[] }

const LEVELS: LevelDef[] = [
  {
    name: "Niveau 1 — Brouillon",
    seconds: 45,
    rows: [
      { text: "const x: string = 42  // oops", bugId: 1 },
      { text: "return (user as any).nmae", bugId: 2 },
      { text: "export default App", bugId: null },
    ],
  },
  {
    name: "Niveau 2 — Code review",
    seconds: 40,
    rows: [
      { text: "if (x = 1) { return true }  ", bugId: 1 },
      { text: "  const u = null.toString()", bugId: 2 },
      { text: "  for (i=0;i<10;i++)", bugId: 3 },
      { text: "  return u", bugId: null },
    ],
  },
  {
    name: "Niveau 3 — Avant merge",
    seconds: 38,
    rows: [
      { text: "function getUser( id: number ) {", bugId: null },
      { text: "  const u = null.fetch('/api' + id);", bugId: 1 },
      { text: "  if (u) return u", bugId: 2 },
      { text: "  const x: string = 42", bugId: 3 },
      { text: "  else throw 'NullPointerException'", bugId: 4 },
      { text: "  return (u as any).nmae", bugId: 5 },
      { text: "}", bugId: null },
    ],
  },
]

function bugCount(rows: Row[]) {
  return rows.filter((r) => r.bugId != null).length
}

function keyFor(level: number, bugId: number) {
  return `${level}-${bugId}`
}

export function DebugDuck({ onReportScore, highScore }: ArcadeGameProps) {
  const [phase, setPhase] = useState<"ready" | "play" | "end">("ready")
  const [levelIdx, setLevelIdx] = useState(0)
  const [timeLeft, setTimeLeft] = useState(0)
  const [found, setFound] = useState<Set<string>>(() => new Set())
  const foundRef = useRef(found)
  const tickRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const level = LEVELS[levelIdx]!
  const rows = level.rows
  const nBugs = bugCount(rows)

  useEffect(() => {
    foundRef.current = found
  }, [found])

  const clearTick = useCallback(() => {
    if (tickRef.current) {
      clearInterval(tickRef.current)
      tickRef.current = null
    }
  }, [])

  const endRun = useCallback(
    (score: number) => {
      clearTick()
      setPhase("end")
      onReportScore(Math.max(0, Math.floor(score)))
    },
    [clearTick, onReportScore],
  )

  const startLevelTimer = useCallback(
    (idx: number) => {
      clearTick()
      const sec = LEVELS[idx]!.seconds
      setTimeLeft(sec)
      const endAt = Date.now() + sec * 1000
      tickRef.current = setInterval(() => {
        const left = Math.max(0, Math.ceil((endAt - Date.now()) / 1000))
        setTimeLeft(left)
        if (left <= 0) {
          const f = foundRef.current
          const needed = bugCount(LEVELS[idx]!.rows)
          const got = [...f].filter((k) => k.startsWith(`${idx}-`)).length
          if (idx === LEVELS.length - 1) {
            endRun(got * 100 + 30 * (needed === got ? 1 : 0))
          } else {
            endRun(got * 80 + (idx + 1) * 20)
          }
        }
      }, 250)
    },
    [clearTick, endRun],
  )

  const start = () => {
    setLevelIdx(0)
    setFound(new Set())
    setPhase("play")
    startLevelTimer(0)
  }

  const toggleBug = (bugId: number) => {
    if (phase !== "play") return
    const k = keyFor(levelIdx, bugId)
    if (found.has(k)) return
    const next = new Set(found)
    next.add(k)
    setFound(next)
    const allIn = rows
      .map((r) => r.bugId)
      .filter((x): x is number => x != null)
      .every((id) => next.has(keyFor(levelIdx, id)))
    if (allIn) {
      if (levelIdx + 1 >= LEVELS.length) {
        endRun(
          nBugs * 120 + timeLeft * 5 + 250 + (LEVELS.length - 1) * 40,
        )
      } else {
        clearTick()
        const ni = levelIdx + 1
        setLevelIdx(ni)
        startLevelTimer(ni)
      }
    }
  }

  const foundThis = rows.filter(
    (r) => r.bugId && found.has(keyFor(levelIdx, r.bugId)),
  ).length

  return (
    <div className="mx-auto max-w-2xl space-y-4 p-2">
      <p className="text-center text-sm text-zinc-400">
        {level.name} — palier {levelIdx + 1}/{LEVELS.length}. Clique chaque
        ligne douteuse.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-4 text-sm text-zinc-300">
        <span>
          Temps : <strong className="text-cyan-300">{timeLeft}s</strong>
        </span>
        <span>
          Ce palier : {foundThis}/{nBugs}
        </span>
        <span>Record : {highScore}</span>
      </div>
      {phase === "ready" && (
        <div className="text-center">
          <button
            type="button"
            onClick={start}
            className="rounded-xl border border-violet-500/40 bg-violet-500/20 px-6 py-3 font-semibold text-violet-100 ring-1 ring-inset ring-white/10 hover:bg-violet-500/30"
          >
            Jouer
          </button>
        </div>
      )}
      {(phase === "play" || phase === "end") && (
        <div className="space-y-1 rounded-xl border border-white/10 bg-zinc-900/60 p-4 text-left">
          {rows.map((row, i) => (
            <div
              key={`${levelIdx}-${i}`}
              className="flex flex-wrap items-baseline gap-2 pl-0 font-mono text-sm"
            >
              <span className="w-6 shrink-0 text-zinc-500">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span
                className={
                  row.bugId && found.has(keyFor(levelIdx, row.bugId))
                    ? "text-emerald-300"
                    : "text-zinc-200"
                }
              >
                {row.text}
              </span>
              {row.bugId != null && (
                <button
                  type="button"
                  disabled={
                    phase === "end" || found.has(keyFor(levelIdx, row.bugId))
                  }
                  onClick={() => toggleBug(row.bugId!)}
                  className="rounded border border-amber-400/50 bg-amber-500/20 px-2 py-0.5 text-xs text-amber-100 hover:border-amber-300 disabled:opacity-30"
                >
                  {found.has(keyFor(levelIdx, row.bugId)) ? "OK" : "Bug ?"}
                </button>
              )}
            </div>
          ))}
        </div>
      )}
      {phase === "end" && (
        <p className="text-center text-zinc-300">
          Partie terminée — le meilleur score est enregistré.
        </p>
      )}
    </div>
  )
}
