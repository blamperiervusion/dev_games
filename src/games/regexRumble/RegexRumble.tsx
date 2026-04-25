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
  { a: "^x$", b: "x", hint: "x" },
  { a: "ab", b: "^ab$", hint: "ab" },
  { a: "^1$", b: "1", hint: "1" },
  { a: "foo", b: "oo", hint: "foo" },
].filter(verify)

const MEDIUM: Challenge[] = [
  { a: "^[a-z]+$", b: "^cat$", hint: "cat" },
  { a: "^\\d\\d$", b: "^99$", hint: "99" },
  { a: "foo|bar", b: "bar", hint: "bar" },
  { a: "^hi$", b: "h", hint: "hi" },
  { a: "^[A-Z]+$", b: "OK", hint: "OK" },
  { a: "^.{3}$", b: "z{3}", hint: "zzz" },
  { a: "^[0-9]+$", b: "^24$", hint: "24" },
  { a: "start|end", b: "end", hint: "end" },
  { a: "^y$", b: "y+", hint: "yyy" },
  { a: "\\bword\\b", b: "word", hint: "word" },
].filter(verify)

const HARD: Challenge[] = [
  { a: "^[a-c]+$", b: "b+", hint: "abc" },
  { a: "^3|7$", b: "^7$", hint: "7" },
  { a: "^\\w{4}$", b: "code", hint: "code" },
  { a: "(ab)+", b: "^abab$", hint: "abab" },
  { a: "^a.*z$", b: "catz", hint: "acatz" },
  { a: "^[aeiou]+$", b: "ou+", hint: "iou" },
  { a: "^(a|b)c$", b: "^ac$|bc$", hint: "ac" },
  { a: "\\d{2,}", b: "99", hint: "x99" },
  { a: "^(ab|cd)$", b: "cd", hint: "cd" },
  { a: "x.y", b: "xay", hint: "xay" },
].filter(verify)

const EXPERT: Challenge[] = [
  { a: "^(a|b)*$", b: "aabb", hint: "aabb" },
  { a: "^(0|1){4}$", b: "1010", hint: "1010" },
  { a: "^(a.){2}$", b: "aXaY", hint: "aXaY" },
  { a: "^[a-f0-9]{4}$", b: "cafe", hint: "cafe" },
  { a: "(?=.*b)^a+b+$", b: "aab", hint: "aab" },
  { a: "^(?:(ab)\\1)+$", b: "abab", hint: "abab" },
  { a: "^[\\w-]+@[\\w-]+\\.[a-z]{2,}$", b: "a@b.co", hint: "a@b.co" },
  { a: "^[01]+$", b: "1100", hint: "1100" },
].filter(verify)

const LEVELS = [
  { name: "Palier 1 — Coup d’essai", pool: EASY, seconds: 16, count: 4 },
  { name: "Palier 2 — Pression", pool: MEDIUM, seconds: 13, count: 4 },
  { name: "Palier 3 — Gants attachés", pool: HARD, seconds: 11, count: 4 },
  { name: "Palier 4 — Main event", pool: EXPERT, seconds: 9, count: 4 },
] as const

type Phase = "ready" | "round" | "end"

function safeTest(pattern: string, s: string) {
  try {
    return new RegExp(pattern, "i").test(s)
  } catch {
    return false
  }
}

export function RegexRumble({ onReportScore, highScore, gameId }: ArcadeGameProps) {
  void gameId
  const [phase, setPhase] = useState<Phase>("ready")
  const [levelIdx, setLevelIdx] = useState(0)
  const [roundInLevel, setRoundInLevel] = useState(0)
  const [input, setInput] = useState("")
  const [tLeft, setTLeft] = useState<number>(LEVELS[0].seconds)
  const [score, setScore] = useState(0)
  const [streak, setStreak] = useState(0)
  const [lastMsg, setLastMsg] = useState("")
  const scoreRef = useRef(0)
  const deadlineRef = useRef(0)
  const level = LEVELS[levelIdx] ?? LEVELS[0]
  const pool = level.pool
  const challengeIndex =
    (roundInLevel + levelIdx * 11) % Math.max(1, pool.length)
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
        setStreak(0)
        setLastMsg("Temps écoulé !")
        onReportScore(scoreRef.current)
      }
    }, 100)
    return () => clearInterval(id)
  }, [phase, levelIdx, roundInLevel, level.seconds, onReportScore])

  const start = () => {
    setScore(0)
    scoreRef.current = 0
    setStreak(0)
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
      const st = streak + 1
      setStreak(st)
      const heat = Math.min(st, 8) * 8
      add = 100 + levelIdx * 30 + heat
      setLastMsg(`Combo ! +${add} (série ×${st})`)
    } else if (ok1 || ok2) {
      setStreak(0)
      add = 32
      setLastMsg("Touché partiel +32 — la série repart à zéro")
    } else {
      setStreak(0)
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
        setLastMsg("Tous les paliers terminés — le titre est à toi !")
        setStreak(0)
      } else {
        const ni = levelIdx + 1
        setLevelIdx(ni)
        setRoundInLevel(0)
        setInput("")
        setTLeft(LEVELS[ni]?.seconds ?? 12)
        setStreak(0)
        setLastMsg(`${LEVELS[ni]?.name ?? ""} — prochaine salve.`)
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
      <div
        className="text-sm text-left"
        style={{ color: "var(--arcade-accent-muted)" }}
      >
        <p>
          Frappe une <strong>chaîne unique</strong> qui satisfait <em>les deux</em> motifs. Série
          de combos = bonus. <span className="text-zinc-500">16 rounds · Record {highScore}</span>
        </p>
      </div>
      {phase === "ready" && (
        <button
          type="button"
          onClick={start}
          className="arcade-cta rounded-xl border px-6 py-3 font-semibold"
        >
          Entrer sur le ring
        </button>
      )}
      {(phase === "round" || (phase === "end" && lastMsg)) && (
        <div className="arcade-panel p-4 text-left sm:text-center">
          {phase === "round" && (
            <>
              <p className="text-xs text-zinc-500">
                {level.name} — manche {roundInLevel + 1}/{level.count} · total{" "}
                {doneRounds + 1}/{totalRounds} — Temps {tLeft.toFixed(1)}s — série {streak}
              </p>
              <p className="mt-1 text-xs" style={{ color: "var(--arcade-accent)" }}>
                Suggestion (une solution parmi d’autres) : {pair.hint}
              </p>
              <p
                className="mt-2 break-all font-mono text-sm"
                style={{ color: "var(--arcade-accent)" }}
              >
                Motif 1: /{pair.a}/
              </p>
              <p className="break-all font-mono text-sm" style={{ color: "var(--arcade-accent-muted)" }}>
                Motif 2: /{pair.b}/
              </p>
              <input
                className="mt-3 w-full rounded-lg border px-3 py-2 font-mono text-sm"
                style={{ borderColor: "var(--arcade-border)", background: "rgba(0,0,0,0.25)" }}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && attack()}
                placeholder="ta chaîne"
                aria-label="Chaîne à tester"
              />
              <div className="mt-2 flex flex-wrap justify-center gap-2">
                <button type="button" onClick={attack} className="arcade-cta rounded-lg border px-4 py-2 text-sm">
                  Frapper
                </button>
              </div>
              <p className="mt-2 text-sm text-zinc-400">Score : {score}</p>
            </>
          )}
          {phase === "end" && lastMsg && <p className="text-sm text-zinc-300">{lastMsg}</p>}
        </div>
      )}
    </div>
  )
}
