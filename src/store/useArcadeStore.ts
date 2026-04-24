import { create } from "zustand"
import { persist, createJSONStorage } from "zustand/middleware"
import { STORAGE_PREFIX } from "../lib/storage"
import type { GameId } from "../lib/gameIds"

type Scores = Partial<Record<GameId, number>>

type ArcadeState = {
  scores: Scores
  setHighScore: (id: GameId, value: number) => void
}

export const useArcadeStore = create<ArcadeState>()(
  persist(
    (set) => ({
      scores: {},
      setHighScore: (id, value) =>
        set((s) => {
          const cur = s.scores[id] ?? 0
          if (value <= cur) return s
          return { scores: { ...s.scores, [id]: value } }
        }),
    }),
    {
      name: `${STORAGE_PREFIX}arcade`,
      storage: createJSONStorage(() => localStorage),
    },
  ),
)
