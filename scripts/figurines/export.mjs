// Prépare le dossier de travail de fiches.py : figurines en .glb et carte du globe. Voir README.md.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { build } from 'esbuild'
import { geoEquirectangular, geoPath } from 'd3-geo'
import { chromium } from 'playwright'
import { feature } from 'topojson-client'

const here = dirname(fileURLToPath(import.meta.url))
const out = resolve(process.argv[2])
mkdirSync(out, { recursive: true })

const bundle = await build({
  stdin: {
    contents: "export * from './badges.js'; export * from './scene.js'; export { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js'",
    resolveDir: here,
  },
  bundle: true, write: false, format: 'iife', globalName: 'Figurines',
})
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH,
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox'],
})
const page = await browser.newPage({ viewport: { width: 2048, height: 1024 } })
await page.addScriptTag({ content: bundle.outputFiles[0].text })

const MODELS = {
  salut: "buildPose('judoka', 'white', 'rei')",
  ippon: "buildPose('arbitre', 'white', 'ippon')",
  'waza-ari': "buildPose('arbitre', 'white', 'wazaari')",
  yuko: "buildPose('arbitre', 'white', 'yuko')",
  osaekomi: "buildPose('arbitre', 'white', 'osaekomi')",
  shido: "buildPose('arbitre', 'white', 'shido')",
  casque: "helmet('#C8241A', '#8A1A14', '#F0AE2E')",
  daruma: "group(Figurines.OBJECTS['revoir-10']())",
}
for (const [id, code] of Object.entries(MODELS)) {
  const base64 = await page.evaluate(`(async () => {
    const file = await new Figurines.GLTFExporter().parseAsync(Figurines.${code}, { binary: true, onlyVisible: true })
    const url = await new Promise(done => Object.assign(new FileReader(), { onload() { done(this.result) } }).readAsDataURL(new Blob([file])))
    return url.split(',')[1]
  })()`)
  writeFileSync(join(out, `${id}.glb`), Buffer.from(base64, 'base64'))
}

const world = JSON.parse(readFileSync(createRequire(import.meta.url).resolve('world-atlas/land-110m.json')))
const path = geoPath(geoEquirectangular().scale(1024 / Math.PI).translate([1024, 512]))
await page.setContent(`<body style="margin:0"><svg width="2048" height="1024" style="display:block;background:#2B78C4"><path fill="#6BA85A" d="${path(feature(world, world.objects.land))}"/></svg>`)
await page.screenshot({ path: join(out, 'globe.png') })
await browser.close()
