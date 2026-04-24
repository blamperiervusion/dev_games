import { useCallback, useEffect, useRef, useState } from "react"
import type { ArcadeGameProps } from "../types"

const TICK_MS = 200

export function CrashProd({ onReportScore, highScore }: ArcadeGameProps) {
  const [phase, setPhase] = useState<"ready" | "play" | "end">("ready")
  const [stability, setStability] = useState(100)
  const [time, setTime] = useState(0)
  const [log, setLog] = useState<string[]>([])
  const [cmd, setCmd] = useState("")
  const tickRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const timeRef = useRef(0)

  const logLine = (msg: string) =>
    setLog((l) => [msg, ...l].slice(0, 6))

  const clear = useCallback(() => {
    if (tickRef.current) {
      clearInterval(tickRef.current)
      tickRef.current = null
    }
  }, [])

  const endGame = useCallback(
    (survivedS: number) => {
      clear()
      setPhase("end")
      onReportScore(Math.floor(survivedS * 8 + stability * 2))
    },
    [clear, onReportScore, stability],
  )

  const start = () => {
    setStability(100)
    timeRef.current = 0
    setTime(0)
    setLog(["Serveur : OK. Ne touche à rien."])
    setCmd("")
    setPhase("play")
    clear()
    tickRef.current = setInterval(() => {
      timeRef.current += TICK_MS / 1000
      setTime((t) => t + TICK_MS / 1000)
      setStability((s) => {
        const wave = 1 + Math.min(5, Math.floor(timeRef.current / 22))
        const k = 1 + (wave - 1) * 0.12
        let next = s - (0.44 + Math.random() * 0.28) * k
        if (Math.random() < 0.07) {
          const hit = 4 + Math.floor(Math.random() * 6)
          next -= hit
          logLine(`ALERTE : incident aléatoire -${hit}`)
        }
        if (next <= 0) {
          endGame(timeRef.current)
          return 0
        }
        return Math.max(0, next)
      })
    }, TICK_MS)
  }

  const boost = (amount: number, msg: string) => {
    if (phase !== "play") return
    setStability((s) => Math.min(100, s + amount))
    logLine(msg)
  }

  const runCommand = () => {
    if (phase !== "play") return
    const c = cmd.trim().toLowerCase()
    if (c === "restart" || c === "systemctl restart app") {
      boost(18, "Service redémarré.")
    } else if (c === "rollback" || c === "git revert") {
      boost(12, "Rollback appliqué.")
    } else if (c) {
      logLine(`Commande inconnue: ${c}`)
    }
    setCmd("")
  }

  useEffect(() => () => clear(), [clear])

  return (
    <div className="mx-auto max-w-xl space-y-4 p-2 text-center sm:text-left">
      <p className="text-sm text-zinc-400">
        La stabilité baisse en continu. Utilise les actions et commandes
        <code className="mx-1 rounded bg-zinc-800 px-1">restart</code> ou
        <code className="mx-1 rounded bg-zinc-800 px-1">rollback</code> pour
        tenir le plus longtemps.
      </p>
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-zinc-300">
        <span>
          Tenu : <strong className="text-cyan-300">{time.toFixed(1)}s</strong>
        </span>
        <span>
          Vague {1 + Math.min(5, Math.floor(time / 22))} (la difficulté augmente
          lentement)
        </span>
        <span>Record : {highScore}</span>
      </div>
      {phase === "ready" && (
        <div className="text-center">
          <button
            type="button"
            onClick={start}
            className="rounded-xl border border-rose-500/40 bg-rose-500/20 px-6 py-3 font-semibold text-rose-50 hover:bg-rose-500/30"
          >
            Démarrer la garde
          </button>
        </div>
      )}
      {(phase === "play" || phase === "end") && (
        <div className="space-y-3 rounded-xl border border-rose-500/30 bg-rose-950/20 p-4">
          <div>
            <div className="mb-1 flex justify-between text-xs text-zinc-400">
              <span>Stabilité serveur</span>
              <span>{stability.toFixed(0)}%</span>
            </div>
            <div className="h-3 w-full overflow-hidden rounded-full bg-zinc-800">
              <div
                className="h-full bg-gradient-to-r from-emerald-500 to-amber-400 transition-[width]"
                style={{ width: `${stability}%` }}
              />
            </div>
          </div>
          {phase === "play" && (
            <>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                <button
                  type="button"
                  onClick={() => boost(5, "Cache vidée.")}
                  className="rounded-lg border border-white/10 bg-zinc-800/80 py-2 text-sm hover:bg-zinc-700"
                >
                  Purger le cache
                </button>
                <button
                  type="button"
                  onClick={() => boost(6, "Feature flag off.")}
                  className="rounded-lg border border-white/10 bg-zinc-800/80 py-2 text-sm hover:bg-zinc-700"
                >
                  Désactiver le flag
                </button>
                <button
                  type="button"
                  onClick={() => boost(4, "Pare-feu: règle temporaire.")}
                  className="rounded-lg border border-white/10 bg-zinc-800/80 py-2 text-sm hover:bg-zinc-700"
                >
                  Pare-feu
                </button>
                <button
                  type="button"
                  onClick={() => boost(7, "Instance doublée.")}
                  className="rounded-lg border border-white/10 bg-zinc-800/80 py-2 text-sm hover:bg-zinc-700"
                >
                  +1 instance
                </button>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  className="flex-1 rounded-lg border border-white/10 bg-zinc-900 px-3 py-2 font-mono text-sm text-zinc-100"
                  value={cmd}
                  onChange={(e) => setCmd(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && runCommand()}
                  placeholder="restart"
                  aria-label="Commande de sauvetage"
                />
                <button
                  type="button"
                  onClick={runCommand}
                  className="rounded-lg border border-cyan-500/30 bg-cyan-500/20 px-4 py-2 text-sm text-cyan-100"
                >
                  Exécuter
                </button>
              </div>
            </>
          )}
          {phase === "end" && (
            <p className="text-rose-200">Crash en prod. La messe est dite.</p>
          )}
          <ul className="list-none space-y-1 text-left text-xs text-zinc-500">
            {log.map((line, i) => (
              <li key={i}>• {line}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
