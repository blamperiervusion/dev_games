import { useEffect, useRef } from "react"
import Phaser from "phaser"
import type { ArcadeGameProps } from "../types"

const W = 700
const H = 400
const GOAL = 56
const SLOT_X = 220

function createSceneClass(onEnd: (score: number) => void) {
  return class TdScene extends Phaser.Scene {
    gold = 60
    kills = 0
    leaked = 0
    spawnAcc = 0
    wave = 1
    enemies: Phaser.GameObjects.Container[] = []
    towers: Phaser.GameObjects.Arc[] = []
    cycle = 0
    over = false
    t0 = 0

    constructor() {
      super("td")
    }

    create() {
      this.t0 = this.time.now
      this.add
        .rectangle(GOAL, H / 2, 10, H, 0x22c55e, 0.5)
        .setOrigin(0.5, 0.5)
      this.add.text(12, 10, "Clic : place tour près du slot. [Q] change le type.", {
        fontSize: "12px",
        color: "#a1a1aa",
      })
      this.add
        .circle(SLOT_X, H * 0.35, 28, 0x1e293b, 0.5)
        .setStrokeStyle(2, 0x64748b)
      this.add
        .circle(SLOT_X, H * 0.65, 28, 0x1e293b, 0.5)
        .setStrokeStyle(2, 0x64748b)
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
      const t = this.add.text(0, 0, "POST /drop", { fontSize: "12px", color: "#fecaca" })
      t.setOrigin(0.5)
      c.add(t)
      c.setSize(88, 18)
      this.physics.add.existing(c, false)
      const b = c.body as Phaser.Physics.Arcade.Body
      b.setVelocityX(-28 - this.wave * 2)
      c.setData("hp", 36 + this.wave * 4)
      this.enemies.push(c)
    }

    tryPlace(px: number, py: number) {
      if (this.over) return
      const costs = [14, 18, 16]
      const k = this.cycle
      if (this.gold < costs[k]) return
      const slotY = py < H / 2 ? H * 0.35 : H * 0.65
      if (Math.abs(px - SLOT_X) > 90) return
      this.gold -= costs[k]
      const col = k === 0 ? 0xa855f7 : k === 1 ? 0xf59e0b : 0x14b8a6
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
      this.spawnAcc += delta
      if (this.spawnAcc > Math.max(900, 2200 - this.wave * 40)) {
        this.spawnAcc = 0
        this.spawn()
        if (this.enemies.length > 5) this.wave += 1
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
          tw.setData("cd", cd)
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

export function ApiFortress({ onReportScore, highScore }: ArcadeGameProps) {
  const host = useRef<HTMLDivElement>(null)
  const onRef = useRef(onReportScore)
  useEffect(() => {
    onRef.current = onReportScore
  }, [onReportScore])

  useEffect(() => {
    if (!host.current) return
    let done = false
    const SceneClass = createSceneClass((n) => {
      if (done) return
      done = true
      onRef.current(n)
    })
    const g = new Phaser.Game({
      type: Phaser.AUTO,
      width: W,
      height: H,
      parent: host.current!,
      backgroundColor: "#020617",
      physics: { default: "arcade", arcade: { gravity: { x: 0, y: 0 } } },
      scene: [SceneClass],
    })
    return () => g.destroy(true)
  }, [])

  return (
    <div className="space-y-2 text-center text-sm text-zinc-400">
      <p>
        [Q] change le type (violet = auth, orange = rate limit, teal =
        validation). Clic près du slot pour placer. 8 requêtes au mur = fin.
        Record {highScore}
      </p>
      <div
        ref={host}
        className="mx-auto w-full max-w-[700px] overflow-hidden rounded-lg border border-amber-500/20"
      />
    </div>
  )
}
