// Rend tous les calques des personnages en images dans src/assets/figurines. Voir README.md.
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { build } from 'esbuild'
import { chromium } from 'playwright'

const here = dirname(fileURLToPath(import.meta.url))
const out = join(here, '../../src/assets/figurines')

const FIGURES = ['samourai', 'judoka', 'sensei', 'calligraphe', 'arbitre', 'ronin', 'moine', 'champion']
const LAYERS = ['back', 'front', 'raised', 'calm', 'happy', 'sad', 'blink']
const IDS = [
  // Le corps porte la ceinture : une image par couple personnage et ceinture
  ...['white', 'yellow', 'orange', 'green', 'blue', 'brown', 'black'].map(belt => `judoka-${belt}-body`),
  ...['white', 'yellow', 'orange', 'black'].map(belt => `samourai-${belt}-body`),
  'sensei-black-body', 'calligraphe-yellow-body', 'arbitre-white-body', 'ronin-orange-body', 'moine-blue-body', 'champion-black-body',
  // Bras et têtes, communs à toutes les ceintures
  ...FIGURES.flatMap(figure => LAYERS.map(layer => `${figure}-${layer}`)),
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
rmSync(out, { recursive: true, force: true })
mkdirSync(out, { recursive: true })
let total = 0
for (const id of IDS) {
  const url = await page.evaluate(name => Figurines.render(name), id)
  const image = Buffer.from(url.split(',')[1], 'base64')
  total += image.length
  writeFileSync(join(out, `${id}.webp`), image)
}
console.log(await page.evaluate(() => Figurines.pivots()))
await browser.close()
console.log(`${IDS.length} images, ${Math.round(total / 1024)} Ko`)
