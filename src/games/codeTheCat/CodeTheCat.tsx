import { useState } from "react"
import { CODE_THE_CAT_PUZZLES } from "./codeTheCatPuzzles"
import type { ArcadeGameProps } from "../types"

const PUZZLES = CODE_THE_CAT_PUZZLES
const totalBonus = () => PUZZLES.reduce((a, p) => a + p.bonus, 0)

export function CodeTheCat({ onReportScore, highScore, gameId }: ArcadeGameProps) {
  void gameId
  const [round, setRound] = useState(0)
  const [sequence, setSequence] = useState<string[]>([])
  const [msg, setMsg] = useState("")

  const puzzle = PUZZLES[round]
  const done = round >= PUZZLES.length

  const push = (id: string) => {
    if (done) return
    if (!puzzle) return
    if (sequence.length >= puzzle.order.length) return
    setSequence((s) => [...s, id])
  }

  const check = () => {
    if (done) return
    if (!puzzle) return
    const ok = puzzle.order.every((id, i) => sequence[i] === id)
    if (!ok) {
      setMsg("Mauvais ordre — clique « Effacer » et réessaie. Les pièges comptent aussi.")
      return
    }
    setMsg("Parfait. Le chat ronronne en UTF-8.")
    const newRound = round + 1
    if (newRound >= PUZZLES.length) {
      onReportScore(totalBonus() + 200)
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
    <div className="mx-auto max-w-2xl space-y-4 p-2 text-center">
      <div className="arcade-panel p-4 text-left text-sm" style={{ color: "var(--arcade-accent-muted)" }}>
        <p>
          <strong style={{ color: "var(--arcade-accent)" }}>{PUZZLES.length} ateliers</strong> logiques. Clique
          les blocs dans l’ordre, puis valide. Les cartes en trop sont des <em>leurres</em> — clique-les
          seulement si la consigne le demande. Record {highScore}
        </p>
      </div>
      {!done && puzzle && (
        <>
          <p
            className="text-sm font-medium"
            style={{ color: "var(--arcade-accent)" }}
          >
            {puzzle.name} — {round + 1}/{PUZZLES.length}
          </p>
          <p className="font-medium" style={{ color: "var(--arcade-accent-muted)" }}>
            {puzzle.goal}
          </p>
          <p className="text-xs text-zinc-500">
            Chaîne :{" "}
            {sequence.length ? sequence.join(" → ") : "(clique des blocs)"} · cible {puzzle.order.length} bloc
            {puzzle.order.length > 1 ? "s" : ""}
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {puzzle.steps.map((s, si) => (
              <button
                key={`${round}-${si}-${s.id}`}
                type="button"
                onClick={() => {
                  setMsg("")
                  push(s.id)
                }}
                className="arcade-cta rounded-lg border px-3 py-2 font-mono text-sm"
              >
                {s.label}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={check}
              className="arcade-cta rounded-xl border px-5 py-2 text-sm font-medium"
            >
              Valider la séquence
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
        <p className="text-lg font-medium" style={{ color: "var(--arcade-accent)" }}>
          Tous les ateliers complétés — miaou de victoire.
        </p>
      )}
      {msg && <p className="text-sm text-zinc-300">{msg}</p>}
    </div>
  )
}
