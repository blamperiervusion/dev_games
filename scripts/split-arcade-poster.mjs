/**
 * Découpe public/arcade-poster.png en 9 images (grille 3×3, ordre ligne par ligne).
 * Doit rester aligné avec GAMES_ORDER dans src/lib/gameIds.ts
 */
import { mkdir } from "fs/promises"
import { dirname, join } from "path"
import { fileURLToPath } from "url"
import sharp from "sharp"

const __dirname = dirname(fileURLToPath(import.meta.url))
const root = join(__dirname, "..")

const GAMES_ORDER = [
  "debug-duck",
  "git-race",
  "stack-overflow-run",
  "indentation-defender",
  "crash-prod",
  "code-the-cat",
  "semicolon-quest",
  "regex-rumble",
  "api-fortress",
]

function thirds(n) {
  const a = Math.floor(n / 3)
  return [a, a, n - 2 * a]
}

const posterPath = join(root, "public/arcade-poster.png")
const outDir = join(root, "public/arcade-covers")

const img = sharp(posterPath)
const { width, height } = await img.metadata()
if (!width || !height) throw new Error("Impossible de lire les dimensions de l’affiche")

const colWidths = thirds(width)
const rowHeights = thirds(height)

let y = 0
let idx = 0
for (let r = 0; r < 3; r++) {
  const rh = rowHeights[r]
  let x = 0
  for (let c = 0; c < 3; c++) {
    const cw = colWidths[c]
    const id = GAMES_ORDER[idx]
    const dest = join(outDir, `${id}.png`)
    await mkdir(outDir, { recursive: true })
    await sharp(posterPath)
      .extract({ left: x, top: y, width: cw, height: rh })
      .png()
      .toFile(dest)
    console.log("écrit", dest)
    x += cw
    idx += 1
  }
  y += rh
}
