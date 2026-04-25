import { useEffect, useRef, useState } from "react"
import Phaser from "phaser"
import { type GameTheme, GAME_THEME, phaserColorHex } from "../gameThemes"
import type { ArcadeGameProps } from "../types"

const W = 800
const H = 480
const WORLD_W = 2200
const GOAL_X = 1950
const LANES = [160, 240, 320, 400]

const WAVE_NAMES = [
  "feature/chaos",
  "feature/rebase-hell",
  "feature/ci-green",
  "release/close",
] as const

type Player = Phaser.GameObjects.Rectangle & { body: Phaser.Physics.Arcade.Body }

function createSceneClass(onEnd: (score: number) => void, ph: GameTheme["phaser"]) {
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
    waveLabel?: Phaser.GameObjects.Text

    constructor() {
      super("GitRaceScene")
    }

    create() {
      this.t0 = this.time.now
      this.cursors = this.input.keyboard?.createCursorKeys()
      for (let x = 0; x < WORLD_W; x += 180) {
        for (const y of LANES) {
          this.add.rectangle(x, y, 40, 6, ph.accent, 0.25)
        }
      }
      this.add
        .rectangle(GOAL_X, H / 2, 24, 420, ph.ok, 0.4)
        .setOrigin(0.5, 0.5)
      this.add
        .text(GOAL_X, 32, "main", { fontSize: "20px", color: phaserColorHex(ph.accent) })
        .setOrigin(0.5, 0)

      this.waveLabel = this.add
        .text(24, 10, "Sprint : " + WAVE_NAMES[0], {
          fontSize: "13px",
          color: phaserColorHex(ph.accent2),
        })
        .setScrollFactor(0)
        .setDepth(20)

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
            const c = this.add.circle(x, y, 8, ph.accent2)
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
            const r = this.add.rectangle(x, y, 64, 26, ph.danger, 0.7)
            this.add.text(x - 20, y - 6, "merge", { fontSize: "10px", color: "#fff" })
            this.conflicts.push(r)
            addDot(x, y, 32)
            break
          }
        }
      }
      this.player = this.add.rectangle(100, 240, 28, 18, ph.accent2) as Player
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
      const seg = Phaser.Math.Clamp(Math.floor((this.player.x - 200) / 500), 0, WAVE_NAMES.length - 1)
      this.waveLabel?.setText("Sprint : " + WAVE_NAMES[seg]!)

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

export function GitRace({ onReportScore, highScore, gameId }: ArcadeGameProps) {
  const host = useRef<HTMLDivElement>(null)
  const gRef = useRef<Phaser.Game | null>(null)
  const onEndRef = useRef(onReportScore)
  const [endScore, setEndScore] = useState<number | null>(null)
  const ph = GAME_THEME[gameId].phaser
  useEffect(() => {
    onEndRef.current = onReportScore
  }, [onReportScore])

  useEffect(() => {
    if (!host.current) return
    setEndScore(null)
    let done = false
    const SceneClass = createSceneClass((score) => {
      if (done) return
      done = true
      setEndScore(score)
      onEndRef.current(score)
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
    gRef.current = g
    return () => {
      g.destroy(true)
      gRef.current = null
    }
  }, [gameId, ph])

  return (
    <div
      className="space-y-3 text-sm"
      style={{ color: "var(--arcade-accent-muted, #a1a1aa)" }}
    >
      <div className="arcade-panel p-4 text-left">
        <p>
          Piste d’intégration : collecte des <span style={{ color: "var(--arcade-accent)" }}>commits</span>{" "}
          (cercles), évite le <span className="text-rose-300">merge conflict</span>. Atteins
          <code
            className="mx-1 rounded px-1"
            style={{ background: "var(--arcade-panel)" }}
          >
            main
          </code>
          . Flèches haut / bas. Record <strong className="text-zinc-200">{highScore}</strong>
        </p>
      </div>
      <div
        className="relative mx-auto w-full max-w-[800px] overflow-hidden rounded-lg border"
        style={{ borderColor: "var(--arcade-border)" }}
      >
        {endScore !== null && (
          <div
            className="absolute inset-0 z-10 flex items-center justify-center p-4"
            style={{ background: "color-mix(in srgb, var(--arcade-header-bg) 90%, black)" }}
          >
            <div className="arcade-panel max-w-sm p-4 text-center">
              <p className="text-base font-semibold" style={{ color: "var(--arcade-accent)" }}>
                Arrivée sur main
              </p>
              <p className="mt-1 text-2xl font-bold text-zinc-100">{endScore}</p>
              <p className="text-xs text-zinc-500">Rejouer depuis la barre pour relancer le sprint.</p>
            </div>
          </div>
        )}
        <div ref={host} className="min-h-[480px] w-full" />
      </div>
    </div>
  )
}
