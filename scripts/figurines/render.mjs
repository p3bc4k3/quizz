// Rend toutes les figurines en images dans src/assets/figurines. Voir README.md.
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { build } from 'esbuild'
import { chromium } from 'playwright'

const here = dirname(fileURLToPath(import.meta.url))
const out = join(here, '../../src/assets/figurines')

const IDS = [
  // Une figurine par thème, avec ses trois humeurs
  ...[
    'samourai-black', 'judoka-white', 'judoka-black', 'sensei-black', 'calligraphe-yellow',
    'arbitre-white', 'ronin-orange', 'moine-blue', 'champion-black',
  ].flatMap(look => ['calm', 'happy', 'sad'].map(mood => `${look}-${mood}`)),
  // Ceintures du programme des grades
  ...['yellow', 'orange', 'green', 'blue', 'brown'].map(belt => `judoka-${belt}-calm`),
  // Écran de résultat, selon le score
  'samourai-orange-happy', 'samourai-yellow-happy', 'samourai-white-calm',
  'torii',
]

const bundle = await build({
  entryPoints: [join(here, 'scene.js')], bundle: true, write: false, format: 'iife', globalName: 'Figurines',
})
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH,
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox'],
})
const page = await browser.newPage()
await page.addScriptTag({ content: bundle.outputFiles[0].text })
mkdirSync(out, { recursive: true })
let total = 0
for (const id of IDS) {
  const url = await page.evaluate(name => Figurines.render(name), id)
  const image = Buffer.from(url.split(',')[1], 'base64')
  total += image.length
  writeFileSync(join(out, `${id}.webp`), image)
}
await browser.close()
console.log(`${IDS.length} images, ${Math.round(total / 1024)} Ko`)
