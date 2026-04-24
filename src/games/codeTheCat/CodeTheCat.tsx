import { useState } from "react"
import type { ArcadeGameProps } from "../types"

type Step = { label: string; id: string }

const PUZZLES: {
  name: string
  goal: string
  order: string[]
  steps: Step[]
  bonus: number
}[] = [
  {
    name: "Niv. 1",
    goal: "Le chat doit d’abord manger, puis coder.",
    order: ["eat", "code"],
    steps: [
      { id: "code", label: "coder();" },
      { id: "eat", label: "manger();" },
    ],
    bonus: 100,
  },
  {
    name: "Niv. 2",
    goal: "Matin : réveil, manger, puis code.",
    order: ["wake", "eat", "code"],
    steps: [
      { id: "eat", label: "manger();" },
      { id: "code", label: "coder();" },
      { id: "wake", label: "réveil();" },
    ],
    bonus: 200,
  },
  {
    name: "Niv. 3",
    goal: "Si faim : manger, puis toujours finir en codant (ignore « dormir » ici).",
    order: ["ifhungry", "eat", "code"],
    steps: [
      { id: "ifhungry", label: "if (faim)" },
      { id: "dormir", label: "dormir();" },
      { id: "eat", label: "manger();" },
      { id: "code", label: "coder();" },
    ],
    bonus: 350,
  },
  {
    name: "Niv. 4",
    goal: "Refactor, tests, commit.",
    order: ["refactor", "test", "commit"],
    steps: [
      { id: "commit", label: "commit();" },
      { id: "refactor", label: "refactor();" },
      { id: "test", label: "tests();" },
    ],
    bonus: 500,
  },
]

export function CodeTheCat({ onReportScore, highScore }: ArcadeGameProps) {
  const [round, setRound] = useState(0)
  const [sequence, setSequence] = useState<string[]>([])
  const [msg, setMsg] = useState("")

  const puzzle = PUZZLES[round]
  const done = round >= PUZZLES.length

  const push = (id: string) => {
    if (done) return
    if (sequence.length >= puzzle.order.length) return
    setSequence((s) => [...s, id])
  }

  const check = () => {
    if (done) return
    const ok = puzzle.order.every((id, i) => sequence[i] === id)
    if (!ok) {
      setMsg("Mauvais ordre — clique « Effacer » et réessaie.")
      return
    }
    setMsg("Parfait ! Le chat miaule de joie.")
    const newRound = round + 1
    if (newRound >= PUZZLES.length) {
      onReportScore(PUZZLES.reduce((a, p) => a + p.bonus, 0) + 100)
    } else {
      onReportScore(
        PUZZLES.slice(0, newRound).reduce((a, p) => a + p.bonus, 0) + 50,
      )
    }
    setSequence([])
    setRound(newRound)
  }

  const resetPuzzle = () => {
    setSequence([])
    setMsg("")
  }

  return (
    <div className="mx-auto max-w-lg space-y-4 p-2 text-center">
      <p className="text-sm text-zinc-400">
        {round + 1}/{PUZZLES.length} ateliers. Clique les blocs dans l’ordre, puis
        valide. Record {highScore}
      </p>
      {!done && puzzle && (
        <>
          <p className="text-sm font-medium text-cyan-300/90">{puzzle.name}</p>
          <p className="font-medium text-violet-200">{puzzle.goal}</p>
          <p className="text-xs text-zinc-500">
            Chaîne :{" "}
            {sequence.length ? sequence.join(" → ") : "(clique des blocs)"}
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {puzzle.steps.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  setMsg("")
                  push(s.id)
                }}
                className="rounded-lg border border-fuchsia-500/30 bg-fuchsia-500/10 px-3 py-2 font-mono text-sm text-fuchsia-100 hover:bg-fuchsia-500/20"
              >
                {s.label}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={check}
              className="rounded-xl border border-white/20 bg-zinc-800 px-5 py-2 text-sm"
            >
              Valider
            </button>
            <button
              type="button"
              onClick={resetPuzzle}
              className="rounded-xl border border-zinc-600 px-5 py-2 text-sm text-zinc-300"
            >
              Effacer
            </button>
          </div>
        </>
      )}
      {done && (
        <p className="text-emerald-300">Tous les ateliers complétés ! Miaou.</p>
      )}
      {msg && <p className="text-sm text-zinc-300">{msg}</p>}
    </div>
  )
}
