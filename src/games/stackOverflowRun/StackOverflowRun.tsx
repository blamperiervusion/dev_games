import { useEffect, useRef } from "react"
import Phaser from "phaser"
import type { ArcadeGameProps } from "../types"

const W = 400
const H = 500

type Bird = Phaser.GameObjects.Arc & { body: Phaser.Physics.Arcade.Body }

function createSceneClass(onEnd: (score: number) => void) {
  return class SoScene extends Phaser.Scene {
    bird!: Bird
    cursors?: Phaser.Types.Input.Keyboard.CursorKeys
    space?: Phaser.Input.Keyboard.Key
    spawnAt = 0
    vY = 0
    g = 1050
    upvotes = 0
    survived = 0
    over = false
    walls: Phaser.GameObjects.Rectangle[] = []
    bonuses: Phaser.GameObjects.Arc[] = []
    t0 = 0

    constructor() {
      super("so")
    }

    create() {
      this.t0 = this.time.now
      this.spawnAt = this.time.now + 2200
      this.cursors = this.input.keyboard?.createCursorKeys()
      this.space = this.input.keyboard?.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE)
      this.bird = this.add.circle(100, 250, 12, 0x38bdf8) as Bird
      this.physics.add.existing(this.bird, false)
      this.physics.world.setBounds(0, 0, W, H)
      this.bird.body.setCollideWorldBounds(true)
    }

    spawn() {
      const gap = 148
      const y0 = 88 + Math.random() * (H - gap - 176)
      const w = 48
      const x = W + 80
      const top = this.add.rectangle(x, y0 - gap / 2 - 200, w, 400, 0x475569)
      const bottom = this.add.rectangle(x, y0 + gap / 2 + 200, w, 400, 0x475569)
      this.physics.add.existing(top, true)
      this.physics.add.existing(bottom, true)
      this.walls.push(top, bottom)
      const b = this.add.circle(x, y0, 10, 0xfacc15)
      this.physics.add.existing(b, true)
      b.setName("upvote")
      this.bonuses.push(b)
    }

    die() {
      if (this.over) return
      this.over = true
      const t = (this.time.now - this.t0) / 1000
      const s = Math.floor(
        t * 18 + this.upvotes * 45 + (this.survived / 8) * 2,
      )
      onEnd(Math.max(0, s))
    }

    update(_: number, delta: number) {
      if (this.over) return
      this.survived += delta
      const dt = delta / 1000
      if (this.space?.isDown || this.cursors?.up.isDown) {
        this.vY = -420
      }
      this.vY += this.g * dt
      this.bird.body.setVelocity(0, this.vY)
      this.bird.y = Phaser.Math.Clamp(this.bird.y, 16, H - 16)

      if (this.time.now > this.spawnAt) {
        this.spawnAt = this.time.now + 1750
        this.spawn()
      }
      const scroll = 128 * dt
      for (const w of this.walls) {
        if (!w.active) continue
        w.x -= scroll
        if (
          Phaser.Geom.Intersects.RectangleToRectangle(
            this.bird.getBounds(),
            w.getBounds(),
          )
        ) {
          this.die()
          return
        }
        if (w.x < -60) w.destroy()
      }
      for (const b of this.bonuses) {
        if (!b.active) continue
        b.x -= scroll
        if (b.getBounds().contains(this.bird.x, this.bird.y)) {
          b.destroy()
          this.upvotes += 1
        } else if (b.x < -30) b.destroy()
      }
      this.walls = this.walls.filter((o) => o.active)
      this.bonuses = this.bonuses.filter((o) => o.active)
    }
  }
}

export function StackOverflowRun({ onReportScore, highScore }: ArcadeGameProps) {
  const host = useRef<HTMLDivElement>(null)
  const onRef = useRef(onReportScore)
  useEffect(() => {
    onRef.current = onReportScore
  }, [onReportScore])

  useEffect(() => {
    if (!host.current) return
    let done = false
    const S = createSceneClass((n) => {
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
      scene: [S],
    })
    return () => g.destroy(true)
  }, [])

  return (
    <div className="space-y-2 text-center text-sm text-zinc-400">
      <p>
        Espace ou flèche haut. Ramasse les ronds jaunes (upvotes), évite les
        piliers. Record {highScore}
      </p>
      <div
        ref={host}
        className="mx-auto w-full max-w-[400px] overflow-hidden rounded-lg border border-sky-500/20"
      />
    </div>
  )
}
