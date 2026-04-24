import { useState } from "react"
import type { ArcadeGameProps } from "../types"

const PLAYER_MAX = 40
const BOSS_MAX = 45

const MOVES: { id: string; line: string; good: boolean; bossDmg: number; selfDmg: number; label: string }[] = [
  { id: "1", line: "const x = 1;", good: true, bossDmg: 9, selfDmg: 0, label: "Attaque sûre" },
  { id: "2", line: "const x = 1", good: false, bossDmg: 0, selfDmg: 8, label: "Oubli de ;" },
  { id: "3", line: "return 0;", good: true, bossDmg: 11, selfDmg: 0, label: "Return clean" },
  { id: "4", line: "if (a) a++", good: false, bossDmg: 0, selfDmg: 7, label: "if sans point-virgule" },
  { id: "5", line: "void main() {}", good: true, bossDmg: 10, selfDmg: 0, label: "Signature valide" },
]

type Phase = "play" | "win" | "lose"

export function SemicolonQuest({ onReportScore, highScore }: ArcadeGameProps) {
  const [pHp, setPHp] = useState(PLAYER_MAX)
  const [bHp, setBHp] = useState(BOSS_MAX)
  const [turn, setTurn] = useState(1)
  const [log, setLog] = useState<string[]>(["Le point-virgule boss arrive."])
  const [phase, setPhase] = useState<Phase>("play")

  const reset = () => {
    setPHp(PLAYER_MAX)
    setBHp(BOSS_MAX)
    setTurn(1)
    setLog(["Nouveau duel."])
    setPhase("play")
  }

  const play = (m: (typeof MOVES)[number]) => {
    if (phase !== "play") return
    setLog((l) => [
      `T${turn}: ${m.line} — ${m.good ? "valide" : "syntaxe bancale"}`,
      ...l,
    ].slice(0, 5))
    if (m.good) {
      setBHp((h) => {
        const n = h - m.bossDmg
        if (n <= 0) {
          setPhase("win")
          onReportScore(pHp * 20 + 200 - turn * 2)
        }
        return n
      })
    } else {
      setPHp((h) => {
        const n = h - m.selfDmg
        if (n <= 0) {
          setPhase("lose")
          onReportScore(0)
        }
        return n
      })
    }
    setTurn((t) => t + 1)
  }

  return (
    <div className="mx-auto max-w-lg space-y-4 p-2">
      <p className="text-center text-sm text-zinc-400">
        Vaincs le point-virgule géant. Les lignes <strong>invalides</strong> te
        blessent. Record : {highScore}
      </p>
      <div className="space-y-2">
        <div>
          <div className="mb-1 flex justify-between text-xs text-zinc-500">
            <span>Toi (dev héroïque)</span>
            <span>{pHp} HP</span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-zinc-800">
            <div
              className="h-full bg-emerald-500 transition-[width]"
              style={{ width: `${(pHp / PLAYER_MAX) * 100}%` }}
            />
          </div>
        </div>
        <div>
          <div className="mb-1 flex justify-between text-xs text-zinc-500">
            <span>Boss <code>;</code></span>
            <span>{bHp} HP</span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-zinc-800">
            <div
              className="h-full bg-violet-500 transition-[width]"
              style={{ width: `${(bHp / BOSS_MAX) * 100}%` }}
            />
          </div>
        </div>
      </div>
      {phase === "play" && (
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {MOVES.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => play(m)}
              className="rounded-lg border border-violet-500/30 bg-violet-950/30 p-2 text-left text-sm hover:bg-violet-900/40"
            >
              <div className="text-xs text-zinc-500">{m.label}</div>
              <code className="font-mono text-violet-100">{m.line}</code>
            </button>
          ))}
        </div>
      )}
      {phase === "win" && (
        <p className="text-center text-emerald-300">Le boss a rendu l’âme. GG.</p>
      )}
      {phase === "lose" && (
        <p className="text-center text-rose-300">Oubli d’un <code>;</code> fatidique.</p>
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
