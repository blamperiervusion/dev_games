import { useEffect, useRef, useState } from "react"
import type { ArcadeGameProps } from "../types"

const LEVELS = [
  { name: "Niv. 1", playerMax: 45, bossMax: 36, selfDmg: 6, badScale: 1 },
  { name: "Niv. 2", playerMax: 40, bossMax: 44, selfDmg: 7, badScale: 1 },
  { name: "Niv. 3", playerMax: 38, bossMax: 50, selfDmg: 8, badScale: 1.1 },
] as const

const MOVES_BASE: {
  id: string
  line: string
  good: boolean
  bossDmg: number
  selfDmg: number
  label: string
}[] = [
  { id: "1", line: "const x = 1;", good: true, bossDmg: 11, selfDmg: 0, label: "Attaque sûre" },
  { id: "2", line: "const x = 1", good: false, bossDmg: 0, selfDmg: 7, label: "Oubli de ;" },
  { id: "3", line: "return 0;", good: true, bossDmg: 12, selfDmg: 0, label: "Return clean" },
  { id: "4", line: "if (a) a++", good: false, bossDmg: 0, selfDmg: 6, label: "if sans ;" },
  { id: "5", line: "void run() {}", good: true, bossDmg: 10, selfDmg: 0, label: "Signature propre" },
  { id: "6", line: "await fetch('/');", good: true, bossDmg: 9, selfDmg: 0, label: "Async propre" },
  { id: "7", line: "await x()", good: false, bossDmg: 0, selfDmg: 8, label: "await sans paren" },
  { id: "8", line: "type T = { x: 1 }", good: false, bossDmg: 0, selfDmg: 7, label: "Type bancal" },
  { id: "9", line: "export const k = 1;", good: true, bossDmg: 11, selfDmg: 0, label: "Export clean" },
  { id: "10", line: "debugger", good: false, bossDmg: 0, selfDmg: 5, label: "Debug oublié" },
  { id: "11", line: "function ok() { return 1; }", good: true, bossDmg: 13, selfDmg: 0, label: "Fonction nette" },
  { id: "12", line: "while (true) break", good: false, bossDmg: 0, selfDmg: 7, label: "while moche" },
  { id: "13", line: "throw new Error('nope');", good: true, bossDmg: 9, selfDmg: 0, label: "Erreur assumée" },
  { id: "14", line: ";;", good: false, bossDmg: 0, selfDmg: 9, label: "Double rituel" },
  { id: "15", line: "import x from 'y';", good: true, bossDmg: 10, selfDmg: 0, label: "Import sûr" },
]

type Phase = "play" | "win" | "lose"

export function SemicolonQuest({ onReportScore, highScore, gameId }: ArcadeGameProps) {
  void gameId
  const [levelIdx, setLevelIdx] = useState(0)
  const cfg = LEVELS[levelIdx] ?? LEVELS[0]
  const [pHp, setPHp] = useState<number>(LEVELS[0].playerMax)
  const [bHp, setBHp] = useState<number>(LEVELS[0].bossMax)
  const pHpRef = useRef(pHp)
  useEffect(() => {
    pHpRef.current = pHp
  }, [pHp])
  const [turn, setTurn] = useState(1)
  const [log, setLog] = useState<string[]>([cfg.name + " — le boss est là."])
  const [phase, setPhase] = useState<Phase>("play")

  const reset = () => {
    setLevelIdx(0)
    const c = LEVELS[0]
    setPHp(c.playerMax)
    setBHp(c.bossMax)
    setTurn(1)
    setLog([c.name + " — le boss est là."])
    setPhase("play")
  }

  const play = (m: (typeof MOVES_BASE)[number]) => {
    if (phase !== "play") return
    const self = m.good ? 0 : Math.ceil(m.selfDmg * cfg.badScale)
    setLog((l) =>
      [
        `T${turn}: ${m.line} — ${m.good ? "valide" : "syntaxe bancale"}`,
        ...l,
      ].slice(0, 5),
    )
    if (m.good) {
      setBHp((h) => {
        const n = h - m.bossDmg
        if (n <= 0) {
          setPhase("win")
          if (levelIdx >= LEVELS.length - 1) {
            onReportScore(
              Math.max(
                0,
                Math.floor(
                  pHpRef.current * 22 + 380 - turn * 2 + levelIdx * 50,
                ),
              ),
            )
          }
        }
        return n
      })
    } else {
      setPHp((h) => {
        const n = h - self
        if (n <= 0) {
          setPhase("lose")
          onReportScore(0)
        }
        return n
      })
    }
    setTurn((t) => t + 1)
  }

  const nextLevel = () => {
    if (levelIdx + 1 >= LEVELS.length) return
    const n = levelIdx + 1
    const c = LEVELS[n]
    setLevelIdx(n)
    setPHp(c.playerMax)
    setBHp(c.bossMax)
    setTurn(1)
    setPhase("play")
    setLog([`→ ${c.name} : le boss se renforce.`])
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4 p-2">
      <div className="arcade-panel p-3 text-center text-sm" style={{ color: "var(--arcade-accent-muted)" }}>
        <p>
          {cfg.name} — les formes <strong>sans `;`</strong> (quand le boss l’exige) te rongent. {LEVELS.length}{" "}
          actes. Record {highScore}
        </p>
      </div>
      <div className="space-y-2">
        <div>
          <div className="mb-1 flex justify-between text-xs text-zinc-500">
            <span>Toi (dev héroïque)</span>
            <span>
              {pHp} / {cfg.playerMax} HP
            </span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-zinc-800">
            <div
              className="h-full bg-emerald-500 transition-[width]"
              style={{ width: `${(pHp / cfg.playerMax) * 100}%` }}
            />
          </div>
        </div>
        <div>
          <div className="mb-1 flex justify-between text-xs text-zinc-500">
            <span>Boss point-virgule</span>
            <span>
              {bHp} / {cfg.bossMax} HP
            </span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-zinc-800">
            <div
              className="h-full bg-violet-500 transition-[width]"
              style={{ width: `${(bHp / cfg.bossMax) * 100}%` }}
            />
          </div>
        </div>
      </div>
      {phase === "play" && (
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {MOVES_BASE.map((m) => {
            const self = m.good ? 0 : Math.ceil(m.selfDmg * cfg.badScale)
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => play(m)}
                className="arcade-cta rounded-lg border p-2 text-left text-sm"
              >
                <div className="text-xs text-zinc-500">{m.label}</div>
                <code className="font-mono text-violet-100">{m.line}</code>
                {!m.good && (
                  <div className="text-xs text-rose-300/80">Self : -{self}</div>
                )}
              </button>
            )
          })}
        </div>
      )}
      {phase === "win" && (
        <div className="space-y-2 text-center">
          <p className="text-emerald-300">Palier éliminé.</p>
          {levelIdx + 1 < LEVELS.length ? (
            <button
              type="button"
              onClick={nextLevel}
              className="rounded-xl border border-violet-500/40 bg-violet-500/20 px-4 py-2 text-sm"
            >
              Niveau suivant ({LEVELS[levelIdx + 1]?.name})
            </button>
          ) : (
            <p className="text-amber-200">Tu as fini les trois paliers !</p>
          )}
        </div>
      )}
      {phase === "lose" && (
        <p className="text-center text-rose-300">
          Oubli d’un <code>;</code> fatidique.
        </p>
      )}
      {phase !== "play" && (
        <div className="text-center">
          <button
            type="button"
            onClick={reset}
            className="rounded-xl border border-zinc-600 px-4 py-2 text-sm"
          >
            Rejouer
          </button>
        </div>
      )}
      <ul className="list-none space-y-1 text-xs text-zinc-500">
        {log.map((x, i) => (
          <li key={i}>• {x}</li>
        ))}
      </ul>
    </div>
  )
}
