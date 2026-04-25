import { useEffect, useRef, useState } from "react"
import Phaser from "phaser"
import { GAME_THEME, phaserColorHex } from "../gameThemes"
import type { GameTheme } from "../gameThemes"
import type { ArcadeGameProps } from "../types"

const W = 700
const H = 420
const EDGE = 72

const WAVE_NAMES = [
  "1 · Espaces absolus",
  "2 · Tabs infiltrés",
  "3 · Dette d’alignement",
  "4 · PR bloqué",
] as const

type Pl = Phaser.GameObjects.Rectangle & { body: Phaser.Physics.Arcade.Body }

function createSceneClass(onEnd: (score: number) => void, ph: GameTheme["phaser"]) {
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
    waveTxt?: Phaser.GameObjects.Text

    constructor() {
      super("id")
    }

    create() {
      this.t0 = this.time.now
      this.cursors = this.input.keyboard?.createCursorKeys()
      this.add.rectangle(EDGE / 2, H / 2, 6, H, ph.ok, 0.3)
      this.shield = this.add.rectangle(EDGE, H / 2, 18, 64, ph.accent2) as Pl
      this.physics.add.existing(this.shield, false)
      this.shield.body.setImmovable(true)
      this.shield.body.setCollideWorldBounds(true)
      this.waveTxt = this.add
        .text(12, 8, WAVE_NAMES[0]!, { fontSize: "13px", color: phaserColorHex(ph.accent) })
        .setScrollFactor(0)
        .setDepth(10)
    }

    spawnBug() {
      const y = 40 + Math.random() * (H - 80)
      const b = this.add.circle(W - 20, y, 12, ph.danger)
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
      const wname = WAVE_NAMES[Math.min(this.wave - 1, WAVE_NAMES.length - 1)]!
      this.waveTxt?.setText(`${wname} — vies ${this.lives} · zapped ${this.killed}`)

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

export function IndentationDefender({ onReportScore, highScore, gameId }: ArcadeGameProps) {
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
    const S = createSceneClass((n) => {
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
      scene: [S],
    })
    return () => g.destroy(true)
  }, [gameId, ph])

  return (
    <div className="space-y-3 text-sm" style={{ color: "var(--arcade-accent-muted)" }}>
      <div className="arcade-panel p-4 text-left text-center sm:text-left">
        <p>
          Flèches haut / bas. La marge <strong className="text-emerald-400/90">verticale saine</strong> tient
          à gauche — bloque les taches d’<strong className="text-rose-300">indent hérétique</strong> avant
          le bord. Record {highScore}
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
                La marge a lâché
              </p>
              <p className="text-2xl font-bold text-zinc-100">{endScore}</p>
            </div>
          </div>
        )}
        <div ref={host} className="min-h-[420px] w-full" />
      </div>
    </div>
  )
}
