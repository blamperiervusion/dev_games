import { useEffect, useRef, useState } from "react"
import Phaser from "phaser"
import { GAME_THEME, phaserColorHex } from "../gameThemes"
import type { GameTheme } from "../gameThemes"
import type { ArcadeGameProps } from "../types"

const W = 700
const H = 400
const GOAL = 56
const SLOT_X = 220

const WAVE_TITLES = [
  "Onde 1 — Script kiddies",
  "Onde 2 — Récursivité d’abuse",
  "Onde 3 — DDoS du voisin",
  "Onde 4 — 429 et malentendus",
] as const

const REQ_LABELS = [
  "POST /drop",
  "GET /leak?all=1",
  "PUT /forbidden",
  "DELETE *",
] as const

function createSceneClass(onEnd: (score: number) => void, ph: GameTheme["phaser"]) {
  return class TdScene extends Phaser.Scene {
    gold = 90
    kills = 0
    leaked = 0
    spawnAcc = 0
    wave = 1
    enemies: Phaser.GameObjects.Container[] = []
    towers: Phaser.GameObjects.Arc[] = []
    cycle = 0
    over = false
    t0 = 0
    label?: Phaser.GameObjects.Text

    constructor() {
      super("td")
    }

    create() {
      this.t0 = this.time.now
      this.add
        .rectangle(GOAL, H / 2, 10, H, ph.ok, 0.45)
        .setOrigin(0.5, 0.5)
      this.label = this.add
        .text(12, 8, "Clic : tour près du slot. [Q] type d’enforcement.", {
          fontSize: "12px",
          color: phaserColorHex(ph.accent2),
        })
        .setScrollFactor(0)
        .setDepth(5)
      this.add
        .circle(SLOT_X, H * 0.35, 28, ph.accent, 0.2)
        .setStrokeStyle(2, ph.accent2)
      this.add
        .circle(SLOT_X, H * 0.65, 28, ph.accent, 0.2)
        .setStrokeStyle(2, ph.accent2)
      this.input.keyboard
        ?.addKey(Phaser.Input.Keyboard.KeyCodes.Q)
        ?.on("down", () => {
          this.cycle = (this.cycle + 1) % 3
        })
      this.input.on("pointerdown", (p: Phaser.Input.Pointer) => {
        this.tryPlace(p.x, p.y)
      })
    }

    spawn() {
      const y = 50 + Math.random() * (H - 100)
      const c = this.add.container(W - 40, y)
      const label = REQ_LABELS[Math.min(this.wave - 1, REQ_LABELS.length - 1)]!
      const t = this.add.text(0, 0, label, {
        fontSize: "12px",
        color: phaserColorHex(ph.danger),
      })
      t.setOrigin(0.5)
      c.add(t)
      c.setSize(88, 18)
      this.physics.add.existing(c, false)
      const b = c.body as Phaser.Physics.Arcade.Body
      b.setVelocityX(-28 - this.wave * 2)
      c.setData("hp", 22 + this.wave * 3)
      this.enemies.push(c)
    }

    tryPlace(px: number, py: number) {
      if (this.over) return
      const costs = [8, 12, 10]
      const k = this.cycle
      if (this.gold < costs[k]!) return
      const slotY = py < H / 2 ? H * 0.35 : H * 0.65
      if (Math.abs(px - SLOT_X) > 140) return
      this.gold -= costs[k]!
      const col = k === 0 ? ph.accent2 : k === 1 ? 0xf59e0b : ph.accent
      const g = this.add.circle(SLOT_X, slotY, 12, col)
      g.setData("kind", k)
      g.setData("cd", 0)
      this.towers.push(g)
    }

    end(s: number) {
      if (this.over) return
      this.over = true
      onEnd(Math.max(0, Math.floor(s)))
    }

    update(_: number, delta: number) {
      if (this.over) return
      const wti = WAVE_TITLES[Math.min(this.wave - 1, WAVE_TITLES.length - 1)]!
      this.label?.setText(
        `${wti} · or ${this.gold} — fuites ${this.leaked}/8 · [Q] type`,
      )

      this.spawnAcc += delta
      if (this.spawnAcc > Math.max(1600, 2400 - this.wave * 40)) {
        this.spawnAcc = 0
        this.spawn()
        if (this.enemies.length > 4) this.wave += 1
      }
      for (const tw of this.towers) {
        let cd = tw.getData("cd") as number
        cd -= delta
        const kind = tw.getData("kind") as number
        const reload = 420 + kind * 120
        if (cd > 0) {
          tw.setData("cd", cd)
          continue
        }
        let best: Phaser.GameObjects.Container | null = null
        let bd = 1e9
        for (const e of this.enemies) {
          if (!e.active) continue
          const d = Phaser.Math.Distance.Between(e.x, e.y, tw.x, tw.y)
          if (d < 220 && d < bd) {
            bd = d
            best = e
          }
        }
        if (best) {
          tw.setData("cd", reload)
          const dmg = 10 + kind * 6
          const hp = (best.getData("hp") as number) - dmg
          best.setData("hp", hp)
          if (hp <= 0) {
            best.destroy()
            this.gold += 8
            this.kills += 1
          }
        } else {
          tw.setData("cd", 0)
        }
      }
      for (const e of this.enemies) {
        if (!e.active) continue
        if (e.x < GOAL) {
          e.destroy()
          this.leaked += 1
          if (this.leaked >= 8) {
            const t = (this.time.now - this.t0) / 1000
            this.end(this.gold * 4 + this.kills * 55 + t * 5)
          }
        }
      }
      this.enemies = this.enemies.filter((x) => x.active)
    }
  }
}

export function ApiFortress({ onReportScore, highScore, gameId }: ArcadeGameProps) {
  const host = useRef<HTMLDivElement>(null)
  const onRef = useRef(onReportScore)
  const [endScore, setEndScore] = useState<number | null>(null)
  const ph = GAME_THEME[gameId].phaser
  useEffect(() => {
    onRef.current = onReportScore
  }, [onReportScore])

  useEffect(() => {
    if (!host.current) return
    setEndScore(null)
    let done = false
    const SceneClass = createSceneClass((n) => {
      if (done) return
      done = true
      setEndScore(n)
      onRef.current(n)
    }, ph)
    const g = new Phaser.Game({
      type: Phaser.AUTO,
      width: W,
      height: H,
      parent: host.current!,
      backgroundColor: phaserColorHex(ph.bg),
      physics: { default: "arcade", arcade: { gravity: { x: 0, y: 0 } } },
      scene: [SceneClass],
    })
    return () => g.destroy(true)
  }, [gameId, ph])

  return (
    <div className="space-y-3 text-sm" style={{ color: "var(--arcade-accent-muted)" }}>
      <div className="arcade-panel p-4 text-left text-center sm:text-left">
        <p>
          [Q] changement de règle (auth, rate, validation). Clic près des slots.{" "}
          <strong>8 requêtes</strong> au gateway = run terminée. Record {highScore}
        </p>
      </div>
      <div
        className="relative mx-auto w-full max-w-[700px] overflow-hidden rounded-lg border"
        style={{ borderColor: "var(--arcade-border)" }}
      >
        {endScore !== null && (
          <div
            className="absolute inset-0 z-10 flex items-center justify-center p-3"
            style={{ background: "color-mix(in srgb, var(--arcade-header-bg) 88%, black)" }}
          >
            <div className="arcade-panel p-4 text-center">
              <p className="font-medium" style={{ color: "var(--arcade-accent)" }}>
                Trop de paquets toxiques atteignent l’API
              </p>
              <p className="text-2xl font-bold text-zinc-100">{endScore}</p>
            </div>
          </div>
        )}
        <div ref={host} className="min-h-[400px] w-full" />
      </div>
    </div>
  )
}
