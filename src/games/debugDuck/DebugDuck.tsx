import { useCallback, useEffect, useRef, useState } from "react"
import type { ArcadeGameProps } from "../types"

const DURATION = 30

type Row = { text: string; bugId: number | null }

const ROWS: Row[] = [
  { text: "function getUser( id: number ) {", bugId: null },
  { text: "  const u = null.fetch('/api' + id);", bugId: 1 },
  { text: "  if (u) return u", bugId: 2 },
  { text: "  const x: string = 42", bugId: 3 },
  { text: "  else throw 'NullPointerException'", bugId: 4 },
  { text: "  return (u as any).nmae", bugId: 5 },
  { text: "}", bugId: null },
]

const BUG_COUNT = ROWS.filter((r) => r.bugId != null).length

function scoreFor(found: number, timeLeft: number) {
  return found * 120 + timeLeft * 3
}

export function DebugDuck({ onReportScore, highScore }: ArcadeGameProps) {
  const [phase, setPhase] = useState<"ready" | "play" | "end">("ready")
  const [timeLeft, setTimeLeft] = useState(DURATION)
  const [found, setFound] = useState<Set<number>>(() => new Set())
  const foundRef = useRef(found)
  const tickRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    foundRef.current = found
  }, [found])

  const clearTick = useCallback(() => {
    if (tickRef.current) {
      clearInterval(tickRef.current)
      tickRef.current = null
    }
  }, [])

  const finish = useCallback(
    (finalFound: number, left: number) => {
      clearTick()
      setPhase("end")
      onReportScore(scoreFor(finalFound, left))
    },
    [clearTick, onReportScore],
  )

  const start = () => {
    setFound(new Set())
    setTimeLeft(DURATION)
    setPhase("play")
    clearTick()
    const endAt = Date.now() + DURATION * 1000
    tickRef.current = setInterval(() => {
      const left = Math.max(0, Math.ceil((endAt - Date.now()) / 1000))
      setTimeLeft(left)
      if (left <= 0) {
        const f = foundRef.current
        finish(f.size, 0)
      }
    }, 200)
  }

  const toggleBug = (id: number) => {
    if (phase !== "play") return
    if (found.has(id)) return
    const next = new Set(found)
    next.add(id)
    setFound(next)
    if (next.size >= BUG_COUNT) {
      setTimeLeft((t) => {
        finish(BUG_COUNT, t)
        return t
      })
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-4 p-2">
      <p className="text-center text-sm text-zinc-400">
        Clique sur chaque incohérence (fetch sur null, logique, types, faute
        d’orthographe, etc.). Trouve {BUG_COUNT} bugs.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-4 text-sm text-zinc-300">
        <span>
          Temps : <strong className="text-cyan-300">{timeLeft}s</strong>
        </span>
        <span>
          Trouvés : {found.size}/{BUG_COUNT}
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
          {ROWS.map((row, i) => (
            <div
              key={i}
              className="flex flex-wrap items-baseline gap-2 pl-0 font-mono text-sm"
            >
              <span className="w-6 shrink-0 text-zinc-500">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span
                className={
                  row.bugId && found.has(row.bugId) ? "text-emerald-300" : "text-zinc-200"
                }
              >
                {row.text}
              </span>
              {row.bugId != null && (
                <button
                  type="button"
                  disabled={phase === "end" || found.has(row.bugId)}
                  onClick={() => toggleBug(row.bugId!)}
                  className="rounded border border-amber-400/50 bg-amber-500/20 px-2 py-0.5 text-xs text-amber-100 hover:border-amber-300 disabled:opacity-30"
                >
                  {found.has(row.bugId) ? "OK" : "Bug ici ?"}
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
