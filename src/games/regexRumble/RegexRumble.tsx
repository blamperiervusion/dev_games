import { useEffect, useMemo, useRef, useState } from "react"
import type { ArcadeGameProps } from "../types"

const ROUNDS = 5
const SECONDS = 12

const POOL: { a: string; b: string }[] = [
  { a: "^\\d$", b: "^3$" },
  { a: "hello", b: "hell" },
  { a: "^[a-c]+$", b: "b" },
  { a: "^\\w+$", b: "ok" },
  { a: "^3|7$", b: "7" },
  { a: "foo|bar", b: "ar" },
]

type Phase = "ready" | "round" | "end"

function safeTest(pattern: string, s: string) {
  try {
    return new RegExp(pattern, "i").test(s)
  } catch {
    return false
  }
}

export function RegexRumble({ onReportScore, highScore }: ArcadeGameProps) {
  const [phase, setPhase] = useState<Phase>("ready")
  const [round, setRound] = useState(0)
  const [input, setInput] = useState("")
  const [tLeft, setTLeft] = useState(SECONDS)
  const [score, setScore] = useState(0)
  const [lastMsg, setLastMsg] = useState("")
  const scoreRef = useRef(0)
  const deadlineRef = useRef(0)

  const pair = useMemo(() => POOL[round % POOL.length], [round])

  useEffect(() => {
    scoreRef.current = score
  }, [score])

  useEffect(() => {
    if (phase !== "round") return
    deadlineRef.current = Date.now() + SECONDS * 1000
    const id = setInterval(() => {
      const left = Math.max(0, (deadlineRef.current - Date.now()) / 1000)
      setTLeft(left)
      if (left <= 0) {
        clearInterval(id)
        setPhase("end")
        setLastMsg("Temps écoulé !")
        onReportScore(scoreRef.current)
      }
    }, 100)
    return () => clearInterval(id)
  }, [phase, round, onReportScore])

  const start = () => {
    setScore(0)
    scoreRef.current = 0
    setRound(0)
    setInput("")
    setLastMsg("")
    setPhase("round")
  }

  const attack = () => {
    if (phase !== "round") return
    const s = input
    const ok1 = safeTest(pair.a, s)
    const ok2 = safeTest(pair.b, s)
    let add = 0
    if (ok1 && ok2) {
      add = 120
      setLastMsg("Combo ! +120")
    } else if (ok1 || ok2) {
      add = 40
      setLastMsg("Touché partiel +40")
    } else {
      setLastMsg("Aucun motif — 0")
    }
    const next = score + add
    setScore(next)
    scoreRef.current = next
    if (round + 1 >= ROUNDS) {
      setPhase("end")
      onReportScore(next)
    } else {
      setRound((r) => r + 1)
      setInput("")
      deadlineRef.current = Date.now() + SECONDS * 1000
      setTLeft(SECONDS)
    }
  }

  return (
    <div className="mx-auto max-w-xl space-y-4 p-2 text-center">
      <p className="text-sm text-zinc-400">
        Saisis une chaîne testée par <strong>les deux</strong> motifs.{" "}
        {ROUNDS} attaques · Record : {highScore}
      </p>
      {phase === "ready" && (
        <button
          type="button"
          onClick={start}
          className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-6 py-3 font-semibold text-amber-100"
        >
          Entrer sur le ring
        </button>
      )}
      {(phase === "round" || (phase === "end" && lastMsg)) && (
        <div className="rounded-xl border border-amber-500/20 bg-amber-950/20 p-4">
          {phase === "round" && (
            <>
              <p className="text-xs text-zinc-500">
                Round {round + 1}/{ROUNDS} — Temps: {tLeft.toFixed(1)}s
              </p>
              <p className="mt-2 font-mono text-sm break-all text-amber-200">
                Motif 1: /{pair.a}/
              </p>
              <p className="font-mono text-sm break-all text-amber-200/90">
                Motif 2: /{pair.b}/
              </p>
              <input
                className="mt-3 w-full rounded-lg border border-white/10 bg-zinc-900 px-3 py-2 font-mono text-sm"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && attack()}
                placeholder="ta chaîne"
                aria-label="Chaîne à tester"
              />
              <button
                type="button"
                onClick={attack}
                className="mt-2 rounded-lg border border-amber-400/40 px-4 py-2 text-sm"
              >
                Frapper
              </button>
              <p className="mt-2 text-sm text-zinc-400">Score : {score}</p>
            </>
          )}
          {phase === "end" && lastMsg && (
            <p className="text-sm text-zinc-300">{lastMsg}</p>
          )}
        </div>
      )}
    </div>
  )
}
