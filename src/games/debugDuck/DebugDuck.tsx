import { useCallback, useRef, useState } from "react"
import type { ArcadeGameProps } from "../types"
import { DEBUG_QUIZ_QUESTIONS, type DebugQuizQuestion } from "./debugDuckQuestions"

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i]!, a[j]!] = [a[j]!, a[i]!]
  }
  return a
}

type Shuffled = { text: string; isCorrect: boolean }[]

function shuffledFor(q: DebugQuizQuestion): Shuffled {
  return shuffle(
    q.options.map((text, i) => ({
      text,
      isCorrect: i === q.correctIndex,
    })),
  )
}

type Phase = "ready" | "play" | "end"

export function DebugDuck({ onReportScore, highScore, gameId }: ArcadeGameProps) {
  void gameId
  const [phase, setPhase] = useState<Phase>("ready")
  const [index, setIndex] = useState(0)
  const [good, setGood] = useState(0)
  const [shuffled, setShuffled] = useState<Shuffled>(() =>
    shuffledFor(DEBUG_QUIZ_QUESTIONS[0]!),
  )
  const [lastWrong, setLastWrong] = useState(false)
  const [showExplain, setShowExplain] = useState(false)
  const goodRef = useRef(0)
  const total = DEBUG_QUIZ_QUESTIONS.length
  const q = DEBUG_QUIZ_QUESTIONS[index]!

  const start = useCallback(() => {
    setPhase("play")
    setIndex(0)
    setGood(0)
    goodRef.current = 0
    setShowExplain(false)
    setLastWrong(false)
    setShuffled(shuffledFor(DEBUG_QUIZ_QUESTIONS[0]!))
  }, [])

  const pick = (i: number) => {
    if (phase !== "play" || showExplain) return
    const opt = shuffled[i]
    if (!opt) return
    if (opt.isCorrect) {
      setGood((g) => g + 1)
      goodRef.current += 1
    } else {
      setLastWrong(true)
    }
    setShowExplain(true)
  }

  const onContinue = useCallback(() => {
    if (index + 1 >= total) {
      const g = goodRef.current
      setPhase("end")
      onReportScore(g * 6 + (g === total ? 200 : 0))
      return
    }
    setShowExplain(false)
    setLastWrong(false)
    const ni = index + 1
    setIndex(ni)
    setShuffled(shuffledFor(DEBUG_QUIZ_QUESTIONS[ni]!))
  }, [index, onReportScore, total])

  return (
    <div className="mx-auto max-w-2xl space-y-4 p-2 text-left">
      <div
        className="text-center text-sm"
        style={{ color: "var(--arcade-accent-muted)" }}
      >
        <p>
          <strong className="text-zinc-200">Étang QCM :</strong> JS/TS, web, SQL, sécurité, devops, git.{" "}
          {total} questions · record {highScore}
        </p>
      </div>
      {phase === "ready" && (
        <div className="text-center">
          <button
            type="button"
            onClick={start}
            className="arcade-cta rounded-xl border px-6 py-3 font-semibold"
          >
            Démarrer le quiz
          </button>
        </div>
      )}
      {phase === "play" && (
        <>
          <p
            className="text-center text-xs"
            style={{ color: "var(--arcade-accent)" }}
          >
            Question {index + 1} / {total} · Bonnes réponses {good}
          </p>
          {q.code && (
            <pre
              className="arcade-panel overflow-x-auto p-3 text-sm text-zinc-200"
            >
              <code>{q.code}</code>
            </pre>
          )}
          <p className="text-sm text-zinc-300">
            <span style={{ color: "var(--arcade-accent)" }}>Contexte : </span>
            {q.lead}
          </p>
          <p className="text-xs text-zinc-500">Quelle piste de résolution / bonne pratique choisir ?</p>
          {!showExplain && (
            <ul className="space-y-2">
              {shuffled.map((o, i) => (
                <li key={i}>
                  <button
                    type="button"
                    onClick={() => pick(i)}
                    className="arcade-cta w-full rounded-lg border px-3 py-2 text-left text-sm text-zinc-100"
                  >
                    {String.fromCharCode(65 + i)}. {o.text}
                  </button>
                </li>
              ))}
            </ul>
          )}
          {showExplain && (
            <div
              className={
                "arcade-panel p-3 text-sm " +
                (lastWrong
                  ? "border-amber-500/50 text-amber-100"
                  : "border-emerald-500/50 text-emerald-100")
              }
            >
              <p className="font-medium">
                {lastWrong ? "Mauvaise réponse. " : "Bonne réponse. "}
                Rappel :
              </p>
              <p className="mt-2 text-zinc-200">{q.explanation}</p>
              <button
                type="button"
                onClick={onContinue}
                className="arcade-cta mt-4 w-full rounded-lg border py-2"
              >
                {index + 1 < total ? "Question suivante" : "Terminer le quiz"}
              </button>
            </div>
          )}
        </>
      )}
      {phase === "end" && (
        <p className="text-center text-zinc-300">
          Fin : {good} / {total} bonnes réponses. Le score a été enregistré.
        </p>
      )}
    </div>
  )
}
