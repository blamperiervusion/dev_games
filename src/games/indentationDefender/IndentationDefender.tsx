import { useEffect, useRef } from "react"
import Phaser from "phaser"
import type { ArcadeGameProps } from "../types"

const W = 700
const H = 420
const EDGE = 72

type Pl = Phaser.GameObjects.Rectangle & { body: Phaser.Physics.Arcade.Body }

function createSceneClass(onEnd: (score: number) => void) {
  return class IdScene extends Phaser.Scene {
    shield!: Pl
    cursors?: Phaser.Types.Input.Keyboard.CursorKeys
    bugs: Phaser.GameObjects.Arc[] = []
    spawnT = 0
    wave = 1
    killed = 0
    lives = 3
    over = false
    t0 = 0

    constructor() {
      super("id")
    }

    create() {
      this.t0 = this.time.now
      this.cursors = this.input.keyboard?.createCursorKeys()
      this.add.rectangle(EDGE / 2, H / 2, 6, H, 0x22c55e, 0.25)
      this.shield = this.add.rectangle(EDGE, H / 2, 18, 64, 0x60a5fa) as Pl
      this.physics.add.existing(this.shield, false)
      this.shield.body.setImmovable(true)
      this.shield.body.setCollideWorldBounds(true)
    }

    spawnBug() {
      const y = 40 + Math.random() * (H - 80)
      const b = this.add.circle(W - 20, y, 12, 0xef4444)
      b.setName("bug")
      this.physics.add.existing(b, false)
      const spd = Math.min(110, 48 + this.wave * 5)
      ;(b.body as Phaser.Physics.Arcade.Body).setVelocityX(-spd)
      this.bugs.push(b)
    }

    die() {
      if (this.over) return
      this.over = true
      const t = (this.time.now - this.t0) / 1000
      const s = this.killed * 55 + this.wave * 20 + t * 3
      onEnd(Math.max(0, Math.floor(s)))
    }

    update() {
      if (this.over) return
      if (this.cursors?.up.isDown) this.shield.y -= 6
      if (this.cursors?.down.isDown) this.shield.y += 6
      this.shield.y = Phaser.Math.Clamp(this.shield.y, 40, H - 40)

      if (this.time.now > this.spawnT) {
        this.spawnT = this.time.now + Math.max(650, 1200 - this.wave * 35)
        this.spawnBug()
      }
      this.wave = Math.min(12, 1 + Math.floor(this.killed / 6))

      for (const b of this.bugs) {
        if (!b.active) continue
        if (b.x < EDGE + 6) {
          b.destroy()
          this.lives -= 1
          if (this.lives <= 0) this.die()
          continue
        }
        if (
          Phaser.Geom.Intersects.RectangleToRectangle(
            b.getBounds(),
            this.shield.getBounds(),
          )
        ) {
          b.destroy()
          this.killed += 1
        }
      }
      this.bugs = this.bugs.filter((x) => x.active)
    }
  }
}

export function IndentationDefender({ onReportScore, highScore }: ArcadeGameProps) {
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
      backgroundColor: "#0b1220",
      physics: { default: "arcade", arcade: { gravity: { x: 0, y: 0 } } },
      scene: [S],
    })
    return () => g.destroy(true)
  }, [])

  return (
    <div className="space-y-2 text-center text-sm text-zinc-400">
      <p>
        Flèches haut / bas. Bloque les <strong>indentations</strong> (rouge)
        avant la marge. Record {highScore}
      </p>
      <div
        ref={host}
        className="mx-auto w-full max-w-[700px] overflow-hidden rounded-lg border border-emerald-500/20"
      />
    </div>
  )
}
