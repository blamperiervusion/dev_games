import { Link } from "react-router-dom"

export function NotFound() {
  return (
    <div className="mx-auto max-w-md px-4 py-20 text-center">
      <h1 className="text-2xl font-semibold text-zinc-200">Introuvable</h1>
      <p className="mt-2 text-zinc-500">Cette salle d’arcade n’existe pas.</p>
      <Link
        to="/"
        className="mt-6 inline-block rounded-lg border border-violet-500/30 bg-violet-500/10 px-4 py-2 text-violet-100"
      >
        Retour au hub
      </Link>
    </div>
  )
}
