import { Link } from "react-router-dom"
import { GAMES_ORDER } from "../lib/gameIds"
import { GAME_LIST } from "../games/registry"
import { useArcadeStore } from "../store/useArcadeStore"

const byId = Object.fromEntries(GAME_LIST.map((g) => [g.id, g])) as Record<
  (typeof GAMES_ORDER)[number],
  (typeof GAME_LIST)[number]
>

export function Hub() {
  const scores = useArcadeStore((s) => s.scores)

  return (
    <div className="min-h-dvh px-3 pb-12 pt-6 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <div className="text-center">
          <p className="text-xs font-medium uppercase tracking-widest text-violet-300/80">
            Coding Arcade
          </p>
          <h1 className="mt-2 text-3xl font-bold text-zinc-50 sm:text-4xl">
            Neuf mini-jeux pour développeur·se
          </h1>
          <p className="mt-2 text-sm text-zinc-400">
            Tout côté client — scores enregistrés sur cet appareil.
          </p>
        </div>
        <ul className="mt-8 grid list-none grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {GAMES_ORDER.map((id) => {
            const g = byId[id]
            const sc = scores[id] ?? 0
            return (
              <li key={id}>
                <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-zinc-900/50 shadow-lg shadow-black/20 ring-1 ring-inset ring-white/5">
                  <div className="aspect-[3/2] w-full overflow-hidden border-b border-white/5 bg-zinc-950">
                    <img
                      src={g.cover.path}
                      alt={g.cover.alt}
                      className="h-full w-full object-cover"
                      width={512}
                      height={341}
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-4">
                    <p className="text-xs font-medium text-cyan-400/90">{g.genre}</p>
                    <h2 className="mt-1 text-lg font-semibold text-zinc-100">
                      {g.title}
                    </h2>
                    <p className="mt-1 flex-1 text-sm text-zinc-400">{g.pitch}</p>
                    <p className="mt-2 text-xs text-zinc-500">Meilleur score : {sc}</p>
                    <Link
                      to={`/play/${id}`}
                      className="mt-3 inline-flex w-full items-center justify-center rounded-xl border border-violet-500/40 bg-violet-500/15 py-2.5 text-sm font-medium text-violet-100 hover:bg-violet-500/25 focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-violet-400/60"
                      aria-label={`Jouer à ${g.title}`}
                    >
                      Jouer
                    </Link>
                  </div>
                </article>
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}
