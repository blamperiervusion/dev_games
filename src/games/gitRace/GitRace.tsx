import { useEffect, useRef } from "react"
import Phaser from "phaser"
import type { ArcadeGameProps } from "../types"

const W = 800
const H = 480
const WORLD_W = 2200
const GOAL_X = 1950
const LANES = [160, 240, 320, 400]

type Player = Phaser.GameObjects.Rectangle & { body: Phaser.Physics.Arcade.Body }

function createSceneClass(onEnd: (score: number) => void) {
  return class GitRaceScene extends Phaser.Scene {
    player!: Player
    cursors?: Phaser.Types.Input.Keyboard.CursorKeys
    speed = 200
    commitCount = 0
    t0 = 0
    slowUntil = 0
    finished = false
    endCalled = false
    commits: Phaser.GameObjects.Arc[] = []
    conflicts: Phaser.GameObjects.Rectangle[] = []

    constructor() {
      super("GitRaceScene")
    }

    create() {
      this.t0 = this.time.now
      this.cursors = this.input.keyboard?.createCursorKeys()
      for (let x = 0; x < WORLD_W; x += 180) {
        for (const y of LANES) {
          this.add.rectangle(x, y, 40, 6, 0x5b21b6, 0.35)
        }
      }
      this.add
        .rectangle(GOAL_X, H / 2, 24, 420, 0x22c55e, 0.35)
        .setOrigin(0.5, 0.5)
      this.add
        .text(GOAL_X, 32, "master", { fontSize: "20px", color: "#86efac" })
        .setOrigin(0.5, 0)

      const taken: { x: number; y: number; r: number }[] = []
      const minD = 52
      const addDot = (x: number, y: number, r: number) => {
        taken.push({ x, y, r })
      }
      const ok = (x: number, y: number, r: number) =>
        !taken.some(
          (p) => Phaser.Math.Distance.Between(x, y, p.x, p.y) < r + p.r + minD,
        )
      for (let i = 0; i < 12; i++) {
        for (let k = 0; k < 20; k++) {
          const x = 180 + (i * 150 + k * 17) % (GOAL_X - 300)
          const y = LANES[i % LANES.length]! + (k % 2 === 0 ? 0 : 22)
          if (ok(x, y, 8)) {
            const c = this.add.circle(x, y, 8, 0xfacc15)
            this.commits.push(c)
            addDot(x, y, 8)
            break
          }
        }
      }
      for (let j = 0; j < 6; j++) {
        for (let k = 0; k < 25; k++) {
          const x = 400 + (j * 260 + k * 11) % (GOAL_X - 500)
          const y = LANES[(j * 2 + 1) % LANES.length]! + 30 * ((k + j) % 2)
          if (ok(x, y, 32)) {
            const r = this.add.rectangle(x, y, 64, 26, 0xb91c1c, 0.7)
            this.add.text(x - 20, y - 6, "merge", { fontSize: "10px", color: "#fff" })
            this.conflicts.push(r)
            addDot(x, y, 32)
            break
          }
        }
      }
      this.player = this.add.rectangle(100, 240, 28, 18, 0x38bdf8) as Player
      this.physics.add.existing(this.player, false)
      this.player.body.setCollideWorldBounds(true)
      this.physics.world.setBounds(0, 0, WORLD_W, H)
      this.cameras.main.setBounds(0, 0, WORLD_W, H)
      this.cameras.main.startFollow(this.player, true, 0.12, 0.12, -W * 0.2, 0)
    }

    end(score: number) {
      if (this.endCalled) return
      this.endCalled = true
      this.finished = true
      onEnd(score)
    }

    update() {
      if (this.finished) return
      const t = this.time.now
      let s = this.speed
      if (t < this.slowUntil) s *= 0.32
      this.player.body.setVelocityX(s)
      if (this.cursors?.up.isDown) this.player.body.setVelocityY(-280)
      else if (this.cursors?.down.isDown) this.player.body.setVelocityY(280)
      else this.player.body.setVelocityY(0)

      this.commits = this.commits.filter((c) => {
        if (!c.active) return false
        const d = Phaser.Math.Distance.Between(
          this.player.x,
          this.player.y,
          c.x,
          c.y,
        )
        if (d < 24) {
          this.commitCount += 1
          c.destroy()
          return false
        }
        return true
      })
      for (const o of this.conflicts) {
        if (!o.active) continue
        const d = Phaser.Math.Distance.Between(
          this.player.x,
          this.player.y,
          o.x,
          o.y,
        )
        if (d < 40) {
          this.slowUntil = t + 600
        }
      }
      if (this.player.x > GOAL_X) {
        const took = (t - this.t0) / 1000
        const score = Math.max(
          0,
          Math.floor(this.commitCount * 95 + 1200 / Math.max(0.4, took)),
        )
        this.end(score)
      }
    }
  }
}

export function GitRace({ onReportScore, highScore }: ArcadeGameProps) {
  const host = useRef<HTMLDivElement>(null)
  const gRef = useRef<Phaser.Game | null>(null)
  const onEndRef = useRef(onReportScore)
  useEffect(() => {
    onEndRef.current = onReportScore
  }, [onReportScore])

  useEffect(() => {
    if (!host.current) return
    let done = false
    const SceneClass = createSceneClass((score) => {
      if (done) return
      done = true
      onEndRef.current(score)
    })
    const g = new Phaser.Game({
      type: Phaser.AUTO,
      width: W,
      height: H,
      parent: host.current!,
      backgroundColor: "#0f172a",
      physics: { default: "arcade", arcade: { gravity: { x: 0, y: 0 } } },
      scene: [SceneClass],
    })
    gRef.current = g
    return () => {
      g.destroy(true)
      gRef.current = null
    }
  }, [])

  return (
    <div className="space-y-2 text-center text-sm text-zinc-400">
      <p>
        Flèches haut / bas. Collecte des commits, évite le rouge. Atteins la
        zone <code>master</code> · record {highScore}
      </p>
      <div
        ref={host}
        className="mx-auto w-full max-w-[800px] overflow-hidden rounded-lg border border-white/10"
      />
    </div>
  )
}
