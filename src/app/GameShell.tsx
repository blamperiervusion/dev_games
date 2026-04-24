import { type ReactNode } from "react"
import { Link } from "react-router-dom"

type GameShellProps = {
  title: string
  children: ReactNode
  onRestart?: () => void
}

export function GameShell({ title, children, onRestart }: GameShellProps) {
  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-20 border-b border-white/10 bg-[#0a0910]/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
          <h1 className="min-w-0 text-left text-base font-semibold text-zinc-100 sm:text-lg">
            {title}
          </h1>
          <div className="flex shrink-0 items-center gap-2">
            {onRestart && (
              <button
                type="button"
                onClick={onRestart}
                className="rounded-lg border border-cyan-500/35 bg-cyan-500/15 px-3 py-2 text-sm text-cyan-100 hover:bg-cyan-500/25"
                aria-label="Recommencer la partie"
              >
                Rejouer
              </button>
            )}
            <Link
              to="/"
              className="rounded-lg border border-white/15 bg-zinc-800/80 px-3 py-2 text-sm text-zinc-200 hover:bg-zinc-700"
              aria-label="Retour à l'accueil"
            >
              Accueil
            </Link>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-3 py-6">{children}</main>
    </div>
  )
}
