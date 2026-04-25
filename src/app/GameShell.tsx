import { type CSSProperties, type ReactNode } from "react"
import { Link } from "react-router-dom"

export type GameShellProps = {
  title: string
  pitch?: string
  coverSrc?: string
  coverAlt?: string
  /** Variables CSS thème (ex. themeCssVars(gameId)) */
  themeStyle?: CSSProperties
  children: ReactNode
  onRestart?: () => void
}

export function GameShell({
  title,
  pitch,
  coverSrc,
  coverAlt,
  themeStyle,
  children,
  onRestart,
}: GameShellProps) {
  return (
    <div
      className="min-h-dvh"
      style={{ ...themeStyle, background: "var(--arcade-page-bg, #0c0b12)" } as CSSProperties}
    >
      <header
        className="sticky top-0 z-20 border-b backdrop-blur"
        style={{
          borderColor: "var(--arcade-border, rgba(255,255,255,0.1))",
          background: "var(--arcade-header-bg, rgba(10, 9, 16, 0.9))",
        }}
      >
        <div className="mx-auto flex max-w-5xl flex-col gap-0.5 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
          <div className="min-w-0 text-left">
            <h1
              className="text-base font-semibold sm:text-lg"
              style={{ color: "var(--arcade-accent, #fafafa)" }}
            >
              {title}
            </h1>
            {pitch ? (
              <p
                className="mt-0.5 line-clamp-2 text-xs sm:text-sm"
                style={{ color: "var(--arcade-accent-muted, #a1a1aa)" }}
              >
                {pitch}
              </p>
            ) : null}
          </div>
          <div className="mt-1 flex shrink-0 items-center gap-2 sm:mt-0">
            {onRestart && (
              <button
                type="button"
                onClick={onRestart}
                className="arcade-cta rounded-lg border px-3 py-2 text-sm"
                style={{
                  color: "var(--arcade-accent, #e0e7ff)",
                }}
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
      {coverSrc ? (
        <div
          className="border-b"
          style={{ borderColor: "var(--arcade-border, rgba(255,255,255,0.1))" }}
        >
          <div className="mx-auto max-h-40 max-w-5xl overflow-hidden sm:max-h-48">
            <img
              src={coverSrc}
              alt={coverAlt ?? `Visuel de ${title}`}
              className="h-40 w-full object-cover sm:h-48"
              width={800}
              height={320}
              loading="eager"
              decoding="async"
            />
          </div>
        </div>
      ) : null}
      <main
        className="mx-auto max-w-5xl px-3 py-6"
        style={{ background: "var(--arcade-main-bg, transparent)" }}
      >
        {children}
      </main>
    </div>
  )
}
