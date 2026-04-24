import { useEffect, useMemo, useRef, useState } from "react"
import type { ArcadeGameProps } from "../types"

type Challenge = { a: string; b: string; hint: string }

function verify(c: Challenge): boolean {
  try {
    const r1 = new RegExp(c.a, "i")
    const r2 = new RegExp(c.b, "i")
    return r1.test(c.hint) && r2.test(c.hint)
  } catch {
    return false
  }
}

const EASY: Challenge[] = [
  { a: "^3$", b: "^3$", hint: "3" },
  { a: "^a$", b: "^a$", hint: "a" },
  { a: "hello", b: "ello", hint: "hello" },
  { a: "^ok$", b: "ok", hint: "ok" },
  { a: "^42$", b: "42", hint: "42" },
  { a: "test", b: "es", hint: "test" },
].filter(verify)

const MEDIUM: Challenge[] = [
  { a: "^[a-z]+$", b: "^cat$", hint: "cat" },
  { a: "^\\d\\d$", b: "^99$", hint: "99" },
  { a: "foo|bar", b: "bar", hint: "bar" },
  { a: "^hi$", b: "h", hint: "hi" },
  { a: "^[A-Z]+$", b: "OK", hint: "OK" },
  { a: "^.{3}$", b: "z{3}", hint: "zzz" },
].filter(verify)

const HARD: Challenge[] = [
  { a: "^[a-c]+$", b: "b+", hint: "abc" },
  { a: "^3|7$", b: "^7$", hint: "7" },
  { a: "^\\w{4}$", b: "code", hint: "code" },
  { a: "(ab)+", b: "^abab$", hint: "abab" },
  { a: "^a.*z$", b: "catz", hint: "acatz" },
].filter(verify)

const LEVELS = [
  { name: "Niveau 1 — Débutant", pool: EASY, seconds: 14, count: 2 },
  { name: "Niveau 2 — Confirmé", pool: MEDIUM, seconds: 11, count: 2 },
  { name: "Niveau 3 — Expert", pool: HARD, seconds: 9, count: 2 },
] as const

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
  const [levelIdx, setLevelIdx] = useState(0)
  const [roundInLevel, setRoundInLevel] = useState(0)
  const [input, setInput] = useState("")
  const [tLeft, setTLeft] = useState<number>(LEVELS[0].seconds)
  const [score, setScore] = useState(0)
  const [lastMsg, setLastMsg] = useState("")
  const scoreRef = useRef(0)
  const deadlineRef = useRef(0)
  const level = LEVELS[levelIdx] ?? LEVELS[0]
  const pool = level.pool
  const challengeIndex =
    (roundInLevel + levelIdx * 7) % Math.max(1, pool.length)
  const pair = useMemo(
    () => pool[challengeIndex] ?? pool[0],
    [pool, challengeIndex],
  )

  useEffect(() => {
    scoreRef.current = score
  }, [score])

  useEffect(() => {
    if (phase !== "round") return
    const sec = level.seconds
    deadlineRef.current = Date.now() + sec * 1000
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
  }, [phase, levelIdx, roundInLevel, level.seconds, onReportScore])

  const start = () => {
    setScore(0)
    scoreRef.current = 0
    setLevelIdx(0)
    setRoundInLevel(0)
    setInput("")
    setLastMsg("")
    setTLeft(LEVELS[0].seconds)
    setPhase("round")
  }

  const attack = () => {
    if (phase !== "round") return
    const s = input.trim()
    const ok1 = safeTest(pair.a, s)
    const ok2 = safeTest(pair.b, s)
    let add = 0
    if (ok1 && ok2) {
      add = 100 + levelIdx * 25
      setLastMsg(`Combo ! +${add}`)
    } else if (ok1 || ok2) {
      add = 35
      setLastMsg("Touché partiel +35")
    } else {
      setLastMsg(`Indice : « ${pair.hint} » marche. Réessaie.`)
    }
    const next = score + add
    setScore(next)
    scoreRef.current = next
    const maxR = level.count
    if (roundInLevel + 1 >= maxR) {
      if (levelIdx + 1 >= LEVELS.length) {
        setPhase("end")
        onReportScore(next)
        setLastMsg("Tous les niveaux terminés !")
      } else {
        const ni = levelIdx + 1
        setLevelIdx(ni)
        setRoundInLevel(0)
        setInput("")
        setTLeft(LEVELS[ni]?.seconds ?? 12)
        setLastMsg(`${LEVELS[ni]?.name ?? ""} — prêt ?`)
      }
    } else {
      setRoundInLevel((r) => r + 1)
      setInput("")
      setTLeft(level.seconds)
    }
  }

  const totalRounds = LEVELS.reduce((a, l) => a + l.count, 0)
  const doneRounds =
    LEVELS.slice(0, levelIdx).reduce((a, l) => a + l.count, 0) + roundInLevel

  return (
    <div className="mx-auto max-w-xl space-y-4 p-2 text-center">
      <p className="text-sm text-zinc-400">
        Chaque motif doit matcher ta chaîne.{" "}
        <span className="text-cyan-400/90">{level.name}</span> — manche{" "}
        {roundInLevel + 1}/{level.count} · Record {highScore}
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
                Progression {doneRounds + 1}/{totalRounds} — Temps:{" "}
                {tLeft.toFixed(1)}s
              </p>
              <p className="mt-1 text-xs text-emerald-400/80">
                Astuce (solution possible) : {pair.hint}
              </p>
              <p className="mt-2 break-all font-mono text-sm text-amber-200">
                Motif 1: /{pair.a}/
              </p>
              <p className="break-all font-mono text-sm text-amber-200/90">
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
