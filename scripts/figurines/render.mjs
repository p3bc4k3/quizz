// Rend toutes les figurines en images dans src/assets/figurines. Voir README.md.
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { build } from 'esbuild'
import { chromium } from 'playwright'

const here = dirname(fileURLToPath(import.meta.url))
const out = join(here, '../../src/assets/figurines')

const badges = join(here, '../../src/assets/badges')
const fiches = join(here, '../../src/assets/fiches')

const CHARACTERS = ['samourai', 'judoka', 'sensei', 'calligraphe', 'arbitre', 'ronin', 'moine', 'champion']
/** Tenues utilisées par le site. */
const LOOKS = [
  'samourai-black', 'judoka-white', 'judoka-black', 'sensei-black', 'calligraphe-yellow',
  'arbitre-white', 'ronin-orange', 'moine-blue', 'champion-black',
]
const IDS = [
  ...LOOKS.map(look => `${look}-calm`),
  ...CHARACTERS,
  ...LOOKS.map(look => `${look}-body`),
  // Ceintures du programme des grades et des niveaux
  ...['yellow', 'orange', 'green', 'blue', 'brown'].map(belt => `judoka-${belt}-body`),
  // Écran de résultat, selon le score
  ...['orange', 'yellow', 'white'].map(belt => `samourai-${belt}-body`),
  'torii',
]

const bundle = await build({
  stdin: { contents: "export * from './scene.js'; export * from './badges.js'; export * from './fiches.js'", resolveDir: here }, bundle: true, write: false, format: 'iife', globalName: 'Figurines',
})
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH,
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox'],
})
const page = await browser.newPage()
await page.addScriptTag({ content: bundle.outputFiles[0].text })
for (const folder of [out, badges, fiches]) mkdirSync(folder, { recursive: true })
let total = 0
function save(folder, id, url) {
  const image = Buffer.from(url.split(',')[1], 'base64')
  total += image.length
  writeFileSync(join(folder, `${id}.webp`), image)
}
for (const id of IDS) save(out, id, await page.evaluate(name => Figurines.render(name), id))
save(out, 'medal', await page.evaluate(() => Figurines.renderMedal()))
const badgeIds = await page.evaluate(() => Figurines.BADGE_IDS)
for (const id of badgeIds) save(badges, id, await page.evaluate(name => Figurines.renderBadge(name), id))
const tierIds = await page.evaluate(() => Figurines.TIER_IDS)
for (const tier of tierIds) save(badges, `revers-${tier}`, await page.evaluate(name => Figurines.renderReverse(name), tier))
const artIds = await page.evaluate(() => Figurines.ART_IDS)
for (const id of artIds) save(fiches, id, await page.evaluate(name => Figurines.renderArt(name), id))
console.log('Repères CSS (%) :', JSON.stringify(await page.evaluate(() => Figurines.anchors())))
await browser.close()
console.log(`${IDS.length + badgeIds.length + tierIds.length + artIds.length + 1} images, ${Math.round(total / 1024)} Ko`)
