/**
 * Icon generation script for DevForge.
 * Run: node scripts/generate-icons.mjs
 *
 * Converts resources/icon.svg to platform-specific formats:
 *   - Windows: resources/icon.ico (256x256)
 *   - macOS:   resources/icon.icns
 *   - Linux:   resources/icon.png (512x512)
 *
 * Requires: sharp (npm install --save-dev sharp)
 */
import { readFileSync, existsSync } from 'fs'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(__dirname, '..')
const SVG_PATH = resolve(ROOT, 'resources', 'icon.svg')

async function generate() {
  if (!existsSync(SVG_PATH)) {
    console.error('SVG icon not found at', SVG_PATH)
    process.exit(1)
  }

  let sharp
  try {
    sharp = (await import('sharp')).default
  } catch {
    console.log('sharp not installed. Skipping icon generation.')
    console.log('Run: npm install --save-dev sharp')
    console.log('Then: node scripts/generate-icons.mjs')
    process.exit(0)
  }

  const svgBuffer = readFileSync(SVG_PATH)

  // 512x512 PNG
  const pngPath = resolve(ROOT, 'resources', 'icon.png')
  await sharp(svgBuffer).resize(512, 512).png().toFile(pngPath)
  console.log('Generated ' + pngPath)

  // 256x256 PNG (for ICO source)
  const png256Path = resolve(ROOT, 'resources', 'icon-256.png')
  await sharp(svgBuffer).resize(256, 256).png().toFile(png256Path)
  console.log('Generated ' + png256Path)

  console.log()
  console.log('For macOS .icns: iconutil -c icns resources/icon.iconset')
  console.log('For Windows .ico: npx png-to-ico resources/icon-256.png > resources/icon.ico')
}

generate().catch(console.error)
