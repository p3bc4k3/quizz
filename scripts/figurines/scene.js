// Modèles 3D des personnages de ShareJudo. Voir README.md dans ce dossier.
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'

export const WIDTH = 360
export const HEIGHT = 560

const BELTS = {
  white: '#F6F5F2', yellow: '#FFC81F', orange: '#FF7A10', green: '#1E9A5C',
  blue: '#2B68E8', brown: '#7A4322', black: '#1D1C22',
}
const INK = '#17151B'
const HAIR = '#231F27'
const GOLD = '#E8A62B'
const RED = '#C4281F'
const WHITE = '#F4F2EE'
const SILVER = '#DEDDE4'

// ── Matières ──────────────────────────────────
const material = (color, extra) =>
  new THREE.MeshPhysicalMaterial({ color, roughness: 0.5, clearcoat: 0.3, clearcoatRoughness: 0.3, ...extra })
const cloth = (color, extra) => material(color, { roughness: 0.88, clearcoat: 0, sheen: 0.4, sheenRoughness: 0.6, ...extra })
const skin = color => material(color, { roughness: 0.55, clearcoat: 0.12, sheen: 0.35, sheenColor: '#FF9A78', sheenRoughness: 0.5 })
const lacquer = color => material(color, { roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.2, side: THREE.DoubleSide })
const metal = color => material(color, { metalness: 0.55, roughness: 0.28 })

// ── Outils de modelage ────────────────────────
function mesh(geometry, mat, position = [0, 0, 0], rotation = [0, 0, 0], scale = [1, 1, 1]) {
  const m = new THREE.Mesh(geometry, mat)
  m.position.set(...position)
  m.rotation.set(...rotation)
  m.scale.set(...scale)
  m.castShadow = m.receiveShadow = true
  return m
}
function group(children, position = [0, 0, 0], rotation = [0, 0, 0], scale = 1) {
  const g = new THREE.Group()
  g.add(...children)
  g.position.set(...position)
  g.rotation.set(...rotation)
  g.scale.setScalar(scale)
  return g
}
const ball = r => new THREE.SphereGeometry(r, 40, 28)
const egg = (x, y, z) => ball(1).scale(x, y, z)
const box = (x, y, z, r = 0.04) => new RoundedBoxGeometry(x, y, z, 5, r)
/** Passage doux de 0 (en a) à 1 (en b) ; a peut être plus grand que b. */
const step = (a, b, v) => {
  const t = THREE.MathUtils.clamp((v - a) / (b - a), 0, 1)
  return t * t * (3 - 2 * t)
}
const curve = points => new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)))
const tube = (points, r) => new THREE.TubeGeometry(curve(points), 60, r, 14)
const lathe = (points, start = 0, length = Math.PI * 2) =>
  new THREE.LatheGeometry(points.map(p => new THREE.Vector2(...p)), 96, start, length)

/** Surface tendue sur une grille de points `at(u, v)`, v faisant le tour. */
function skinOver(rows, columns, at, colorAt) {
  const positions = []
  const colors = []
  const index = []
  for (let i = 0; i <= rows; i++) {
    for (let j = 0; j <= columns; j++) {
      const p = at(i / rows, (j / columns) * Math.PI * 2)
      positions.push(...p)
      if (colorAt) colors.push(...new THREE.Color(colorAt(...p)).toArray())
      if (i < rows && j < columns) {
        const a = i * (columns + 1) + j
        const b = a + columns + 1
        index.push(a, a + 1, b, a + 1, b + 1, b)
      }
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  if (colorAt) g.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  g.setIndex(index)
  g.computeVertexNormals()
  // Même normale des deux côtés de la couture
  const n = g.attributes.normal
  for (let i = 0; i <= rows; i++) {
    const [a, b] = [i * (columns + 1), i * (columns + 1) + columns]
    const v = new THREE.Vector3().fromBufferAttribute(n, a).add(new THREE.Vector3().fromBufferAttribute(n, b)).normalize()
    n.setXYZ(a, v.x, v.y, v.z)
    n.setXYZ(b, v.x, v.y, v.z)
  }
  return g
}

/** Interpolation douce entre des lignes de valeurs réparties régulièrement. */
function along(lines, t) {
  const c = lines[0].map((_, k) => lines.map(l => l[k]))
  const x = t * (lines.length - 1)
  const i = Math.min(Math.floor(x), lines.length - 2)
  return c.map(v => catmull(v[Math.max(i - 1, 0)], v[i], v[i + 1], v[Math.min(i + 2, v.length - 1)], x - i))
}
const catmull = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3)

/** Vêtement tourné autour du corps. Coupes de bas en haut : [hauteur, demi-largeur, demi-profondeur, décalage avant]. */
function loft(cuts, { folds = () => 0, colorAt } = {}) {
  return skinOver(110, 180, (u, v) => {
    const [y, rx, rz, cz = 0] = along(cuts, u)
    const k = 1 + folds(y, v)
    const [s, c] = [Math.sin(v), Math.cos(v)]
    const flat = (n, r) => Math.sign(n) * Math.abs(n) ** 0.88 * r * k
    return [-flat(s, rx), y, cz - flat(c, rz)]
  }, colorAt)
}

/** Membre ou manche : tube de rayon variable, aux bouts arrondis. */
function limb(points, radii, folds = () => 0) {
  const path = curve(points)
  const frames = path.computeFrenetFrames(80)
  const cap = 0.12
  return skinOver(80, 48, (u, v) => {
    const i = Math.round(u * 80)
    const p = path.getPointAt(u)
    const [r] = along(radii.map(x => [x]), u)
    const end = Math.min(u, 1 - u) / cap
    const k = r * (end < 1 ? Math.sqrt(1 - (1 - end) ** 4) : 1) * (1 + folds(u, v))
    p.addScaledVector(frames.normals[i], Math.cos(v) * k).addScaledVector(frames.binormals[i], Math.sin(v) * k)
    return p.toArray()
  })
}

// ── Repères du corps ──────────────────────────
// Environ cinq têtes de haut : silhouette humaine, un peu stylisée.
const HEAD_Y = 4.46
const SHOULDER = [0.55, 3.5, 0]
const NECK = [0, 3.92, -0.02]
const BELT_Y = 2.46

/** Point de la tête dans la direction (x, y, z), `k` fois plus loin du centre. */
function headPoint(x, y, z, k = 1) {
  const n = (Math.abs(x) ** 2.25 + Math.abs(y) ** 2.25 + Math.abs(z) ** 2.25) ** (-1 / 2.25)
  ;[x, y, z] = [x * n, y * n, z * n]
  const jaw = step(0.05, -1, y)
  return [
    x * 0.415 * (1 - 0.34 * jaw) * k,
    y * 0.53 * k,
    (z * (z > 0 ? 0.42 : 0.47 - 0.16 * step(0, -0.8, y)) + 0.035 * jaw) * k,
  ]
}
/** Coque posée sur la tête : visible là où `mask` vaut 1, cachée dessous là où il vaut 0. */
function shell(mat, thickness, mask) {
  const g = new THREE.SphereGeometry(1, 220, 160)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const d = [p.getX(i), p.getY(i), p.getZ(i)]
    const n = Math.hypot(...d) || 1
    const [x, y, z] = d.map(v => v / n)
    p.setXYZ(i, ...headPoint(x, y, z, mask ? 0.94 + (0.06 + thickness) * mask(x, y, z) : 1 + thickness))
  }
  g.computeVertexNormals()
  return mesh(g, mat)
}
const SKULL = shell(skin('#FFFFFF'), 0)
const ray = new THREE.Raycaster()
/** Point de `surface` vu de face en (x, y), avancé de `lift`. */
function onFront(x, y, lift = 0, surface = SKULL) {
  surface.updateMatrixWorld(true)
  ray.set(new THREE.Vector3(x, y, 5), new THREE.Vector3(0, 0, -1))
  const hit = ray.intersectObject(surface)[0]
  return [x, y, (hit ? hit.point.z : 0) + lift]
}
const lineOn = (points, r, mat, lift = 0, surface) => mesh(tube(points.map(([x, y]) => onFront(x, y, lift, surface)), r), mat)

// ── Coiffes ───────────────────────────────────
const GEAR = 0.45 // les casques et chapeaux sont dessinés à une autre échelle
const onHead = (...parts) => group(parts, [0, 0.07, 0], [0, 0, 0], GEAR)

const hair = (color, line = 0.42) => shell(material(color, { roughness: 0.6 }), 0.1, (x, y, z) =>
  step(line - 0.05, line + 0.05, y + step(0.25, -0.25, z) * 0.95 + step(0.72, 0.95, Math.abs(x)) * 0.3 - 0.06 * Math.sin(x * 9)))

/** Mèches de cheveux, de la racine vers la pointe. */
const lock = (color, from, to, r) => {
  const middle = from.map((v, i) => (v + to[i]) / 2 + [0, 0.05, 0.03][i])
  return mesh(limb([from, middle, to], [r * 0.8, r, r * 0.25]), material(color, { roughness: 0.6 }))
}

function helmet(bowl, rim, plate) {
  const dome = shell(lacquer(bowl), 0.17, (x, y, z) => step(0.3, 0.4, y + step(0.1, -0.4, z) * 0.6))
  const ribs = [-0.24, -0.08, 0.08, 0.24].map(x =>
    lineOn([0, 1, 2, 3, 4, 5].map(i => [x * (1 - i * 0.06), 0.24 + i * 0.062]), 0.01, metal(GOLD), 0, dome))
  const oval = [1, 1, 0.94]
  const parts = []
  const visor = lathe([[1.06, 0.42], [1.12, 0.4], [1.27, 0.27], [1.29, 0.24], [1.25, 0.23], [1.06, 0.33]], -1.2, 2.4)
  parts.push(mesh(visor, lacquer(rim), [0, 0, 0], [0, 0, 0], oval))
  parts.push(mesh(new THREE.TorusGeometry(1.28, 0.028, 14, 90, 2.4), metal(GOLD), [0, 0.25, 0], [Math.PI / 2, 0, Math.PI / 2 - 1.2], [1, 0.94, 1]))
  for (let i = 0; i < 4; i++) {
    const r = 1.1 + i * 0.1
    const y = 0.3 - i * 0.24
    const lame = lathe([[r, y], [r + 0.04, y], [r + 0.15, y - 0.25], [r + 0.11, y - 0.27], [r, y]], 1.15, Math.PI * 2 - 2.3)
    parts.push(mesh(lame, lacquer(rim), [0, 0, 0], [0, 0, 0], oval))
    parts.push(mesh(new THREE.TorusGeometry(r + 0.11, 0.026, 12, 90, Math.PI * 2 - 2.3), cloth(GOLD), [0, y - 0.15, 0], [Math.PI / 2, 0, Math.PI / 2 + 1.15], [1, 0.94, 1]))
  }
  const moon = new THREE.Shape()
  moon.moveTo(-0.66, 1.08)
  moon.bezierCurveTo(-0.72, 0.4, -0.35, 0.02, 0, 0.02)
  moon.bezierCurveTo(0.35, 0.02, 0.72, 0.4, 0.66, 1.08)
  moon.bezierCurveTo(0.5, 0.56, 0.28, 0.3, 0, 0.3)
  moon.bezierCurveTo(-0.28, 0.3, -0.5, 0.56, -0.66, 1.08)
  const crest = new THREE.ExtrudeGeometry(moon, { depth: 0.04, bevelSize: 0.025, bevelThickness: 0.03, bevelSegments: 6, curveSegments: 40 })
  parts.push(mesh(crest, metal(plate), [0, 0.42, 1.04], [-0.12, 0, 0]), mesh(ball(0.1), lacquer(RED), [0, 0.58, 1.1]))
  const cords = [-1, 1].map(s => mesh(tube([[s * 0.42, 0.05, 0.08], [s * 0.36, -0.26, 0.2], [s * 0.1, -0.545, 0.27]], 0.017), cloth(RED)))
  return [dome, ...ribs, onHead(...parts), ...cords, mesh(egg(0.045, 0.035, 0.035), cloth(RED), [0, -0.55, 0.3])]
}

function strawHat() {
  const cone = [[0, 1.42], [0.12, 1.39], [0.6, 1.08], [1.15, 0.7], [1.6, 0.4], [1.64, 0.35], [1.58, 0.33], [1.1, 0.6], [0.5, 1], [0, 1.25]]
  const straw = cloth('#D9A94F', { side: THREE.DoubleSide })
  const rings = [[0.35, 1.24], [0.72, 1.0], [1.12, 0.72], [1.6, 0.39]].map(([r, y]) =>
    mesh(new THREE.TorusGeometry(r, 0.025, 10, 90), cloth('#9C6B26'), [0, y, 0], [Math.PI / 2, 0, 0]))
  const ribs = Array.from({ length: 28 }, (_, i) => {
    const a = (i / 28) * Math.PI * 2
    const p = (r, y) => [Math.sin(a) * r, y, Math.cos(a) * r]
    return mesh(tube([p(0.08, 1.41), p(0.6, 1.09), p(1.15, 0.71), p(1.6, 0.41)], 0.012), cloth('#B98534'))
  })
  return group([mesh(lathe(cone), straw), ...rings, ...ribs], [0, 0.09, -0.02], [-0.1, 0, 0], 0.46)
}

// ── Visage ────────────────────────────────────
/** `mood` : calm, happy, sad, ou blink pour les seules paupières fermées. */
function face(mood, { skin: tone, iris = '#4A2A18', brows = HAIR, lips = '#B0563F', lashes = false, old = false }) {
  const parts = []
  const dark = material(INK, { roughness: 0.4 })
  const shade = new THREE.Color(tone).multiplyScalar(0.72)
  for (const s of [-1, 1]) {
    const x = s * 0.158
    const y = -0.03
    const closed = mood === 'happy' || mood === 'blink'
    if (closed) {
      parts.push(mesh(egg(0.086, 0.08, 0.035), skin(tone), onFront(x, y, -0.004), [0, s * 0.3, 0]))
      const bend = mood === 'happy' ? 0.05 : -0.022
      parts.push(lineOn([-1, -0.5, 0, 0.5, 1].map(t => [x + t * 0.078, y - 0.012 + (1 - t * t) * bend]), 0.0125, dark, 0.02))
      if (mood === 'blink') continue
    } else {
      const eye = onFront(x, y, -0.022)
      parts.push(mesh(egg(0.084, 0.075, 0.05), material('#FBF8F4', { roughness: 0.25 }), eye, [0, s * 0.25, 0]))
      parts.push(mesh(egg(0.047, 0.054, 0.02), material(iris, { roughness: 0.2, clearcoat: 1 }), [eye[0] - s * 0.004, y - 0.002, eye[2] + 0.041], [0, s * 0.18, 0]))
      parts.push(mesh(egg(0.026, 0.031, 0.012), dark, [eye[0] - s * 0.004, y - 0.002, eye[2] + 0.055], [0, s * 0.18, 0]))
      parts.push(mesh(ball(0.0135), new THREE.MeshBasicMaterial({ color: '#FFFFFF' }), [eye[0] - 0.018, y + 0.022, eye[2] + 0.064]))
      // Paupière et cils
      const lid = [-1, -0.5, 0, 0.5, 1].map(t => [x + t * 0.084, y + 0.012 + (1 - t * t) * 0.06 + (lashes ? s * t * 0.012 : 0)])
      parts.push(lineOn(lid, lashes ? 0.0155 : 0.0125, dark, 0.018))
      parts.push(lineOn(lid.map(([a, b]) => [a, b + 0.022]), 0.012, skin(shade), 0.004))
    }
    const lift = mood === 'happy' ? 0.035 : 0
    const inner = mood === 'sad' ? 0.045 : -0.012
    const brow = [-1, -0.4, 0.3, 1].map(t => {
      const out = s * t // -1 vers le nez, 1 vers la tempe
      return [x + t * 0.098, 0.115 + lift + (1 - t * t) * 0.022 + inner * (1 - out) / 2 - (mood === 'sad' ? 0.015 * out : 0)]
    })
    const points = brow.map(([a, b]) => onFront(a, b, 0.004))
    parts.push(mesh(limb(s > 0 ? points : points.reverse(), old ? [0.026, 0.034, 0.022] : lashes ? [0.013, 0.015, 0.006] : [0.02, 0.022, 0.009]), material(brows, { roughness: 0.8 })))
    parts.push(mesh(egg(0.075, 0.05, 0.02), material('#E8694A', { transparent: true, opacity: 0.2, clearcoat: 0 }), onFront(s * 0.225, -0.175, -0.008), [0, s * 0.6, 0]))
  }
  if (mood === 'blink') return parts

  // Nez, oreilles
  const [, , bridge] = onFront(0, 0.0)
  parts.push(mesh(limb([[0, 0.05, bridge - 0.03], [0, -0.06, bridge], [0, -0.145, bridge + 0.035]], [0.03, 0.035, 0.047]), skin(tone)))
  for (const s of [-1, 1]) {
    parts.push(mesh(egg(0.03, 0.026, 0.03), skin(tone), [s * 0.037, -0.155, bridge + 0.02]))
    parts.push(mesh(egg(0.035, 0.1, 0.065), skin(tone), [s * 0.41, -0.05, -0.03], [0, s * 0.35, s * -0.12]))
    parts.push(mesh(new THREE.TorusGeometry(0.05, 0.013, 10, 30), skin(shade), [s * 0.44, -0.045, -0.015], [0, s * 1.15, 0], [0.75, 1.25, 1]))
  }
  // Bouche
  if (mood === 'happy') {
    const smile = new THREE.Shape()
    smile.moveTo(-0.125, 0.012)
    smile.quadraticCurveTo(0, -0.03, 0.125, 0.012)
    smile.bezierCurveTo(0.1, -0.135, -0.1, -0.135, -0.125, 0.012)
    const teeth = new THREE.Shape()
    teeth.moveTo(-0.106, 0.002)
    teeth.quadraticCurveTo(0, -0.033, 0.106, 0.002)
    teeth.quadraticCurveTo(0, -0.085, -0.106, 0.002)
    const bend = (shape, depth) => {
      const g = new THREE.ShapeGeometry(shape, 40)
      const p = g.attributes.position
      for (let i = 0; i < p.count; i++) p.setXYZ(i, ...onFront(p.getX(i), p.getY(i) - 0.27, depth))
      g.computeVertexNormals()
      return g
    }
    parts.push(mesh(bend(smile, 0.006), material('#7A1F1A', { side: THREE.DoubleSide })), mesh(bend(teeth, 0.01), material('#FFFFFF', { side: THREE.DoubleSide })))
    parts.push(lineOn([-1, -0.5, 0, 0.5, 1].map(t => [t * 0.13, -0.257 - (1 - t * t) * 0.024]), 0.0085, skin(lips), 0.006))
  } else {
    const bend = mood === 'sad' ? 0.022 : -0.02
    const width = mood === 'sad' ? 0.075 : 0.095
    parts.push(lineOn([-1, -0.5, 0, 0.5, 1].map(t => [t * width, -0.285 + (1 - t * t) * bend]), 0.0125, skin(lips), 0.002))
    parts.push(mesh(egg(0.055, 0.017, 0.016), skin(lashes ? lips : shade), onFront(0, -0.322 + bend / 2, -0.004)))
  }
  return parts
}

// ── Corps ─────────────────────────────────────
const JACKET = [
  [1.7, 0.56, 0.42], [2.1, 0.52, 0.39], [BELT_Y, 0.455, 0.33], [2.85, 0.53, 0.36],
  [3.25, 0.58, 0.37], [3.52, 0.58, 0.34], [3.74, 0.42, 0.27, -0.01], [3.92, 0.2, 0.18, -0.02],
]
const creases = (y, v) => 0.014 * Math.sin(v * 7 + y * 9) * step(3.3, 2.5, y) + 0.012 * Math.sin(v * 11 - y * 5) * step(2.4, 1.9, y)
const DEEP = 3.05 // bas de l'encolure en V

function torso(c) {
  const opening = y => 0.2 * step(DEEP - 0.05, 3.85, y) ** 0.8
  const coat = mesh(
    loft(JACKET, { folds: creases, colorAt: (x, y, z) => (z > 0 && Math.abs(x) < opening(y) ? c.skin : c.jacket) }),
    cloth('#FFFFFF', { vertexColors: true }),
  )
  const lapel = (s, lift) => {
    const points = []
    const reach = c.armour ? 0.42 : 1 // le plastron couvre le bas du col
    for (let i = 0; i <= 12; i++) {
      const t = (i / 12) * reach
      points.push(onFront(s * (0.215 - 0.47 * t), 3.84 - 1.36 * t, lift, coat))
    }
    points.unshift([s * 0.17, 3.93, -0.1])
    return mesh(limb(points, [0.055, 0.068, 0.07, 0.07]), cloth(c.lapel))
  }
  return [
    coat, lapel(-1, 0), lapel(1, 0.035),
    mesh(limb([[0, 3.6, -0.03], [0, 3.85, -0.03], [0, 4.2, 0.0]], [0.17, 0.155, 0.15]), skin(c.skin)),
  ]
}

function beltOf(color) {
  const mat = cloth(BELTS[color], { roughness: 0.7 })
  const band = loft([[BELT_Y - 0.1, 0.475, 0.35], [BELT_Y - 0.07, 0.5, 0.375], [BELT_Y + 0.06, 0.5, 0.375], [BELT_Y + 0.09, 0.475, 0.35]])
  return [
    mesh(band, mat),
    mesh(box(0.2, 0.17, 0.13, 0.055), mat, [0, BELT_Y, 0.39], [0, 0, 0.12]),
    ...[-1, 1].map(s => mesh(box(0.105, 0.62, 0.045, 0.022), mat, [s * 0.13, BELT_Y - 0.33, 0.43], [-0.05, 0, s * 0.24])),
  ]
}

function legs(c) {
  const foot = s => group([
    ...(c.sandals ? [mesh(box(0.27, 0.06, 0.6, 0.03), cloth('#B98534'), [0, 0.03, 0.07]), mesh(tube([[-0.1, 0.1, 0.05], [0, 0.2, 0.2], [0.1, 0.1, 0.05]], 0.022), cloth(RED))] : []),
    mesh(limb([[0, 0.17, -0.14], [0, 0.15, 0.08], [0, 0.1, 0.33]], [0.095, 0.115, 0.085]), skin(c.skin)),
    mesh(egg(0.045, 0.042, 0.055), skin(c.skin), [-s * 0.055, 0.09, 0.32]),
  ], [s * 0.29, c.sandals ? 0.02 : -0.02, 0], [0, s * 0.22, 0])
  const parts = [foot(-1), foot(1)]
  if (c.bottom === 'hakama') {
    const pleats = (y, v) => 0.05 * Math.sin(v * 13) * step(2.4, 1.2, y)
    parts.push(mesh(loft([[0.24, 0.68, 0.46], [0.27, 0.71, 0.49], [1, 0.62, 0.44], [1.8, 0.52, 0.39], [2.45, 0.45, 0.33]], { folds: pleats }), cloth(c.trousers, { side: THREE.DoubleSide })))
  } else if (c.bottom === 'kimono') {
    parts.push(mesh(loft([[0.22, 0.44, 0.36], [0.26, 0.46, 0.38], [0.9, 0.49, 0.38], [1.8, 0.53, 0.4], [2.45, 0.45, 0.33]], { folds: (y, v) => 0.012 * Math.sin(v * 6 + y * 3) }), cloth(c.trousers, { side: THREE.DoubleSide })))
    parts.push(mesh(tube([[0.05, 2.3, 0.4], [0.1, 1.4, 0.42], [0.2, 0.26, 0.4]], 0.022), cloth(c.lapel)))
  } else {
    for (const s of [-1, 1]) {
      const wrinkles = (u, v) => 0.03 * Math.sin(u * 52 + Math.sin(v) * 2) * step(0.6, 0.78, u) + 0.012 * Math.sin(v * 5)
      parts.push(mesh(limb([[s * 0.21, 2.25, 0], [s * 0.26, 1.25, 0.04], [s * 0.29, 0.26, -0.01]], [0.3, 0.27, 0.24, 0.235], wrinkles), cloth(c.trousers)))
    }
  }
  return parts
}

/** Un bras, le long du corps ou levé. `s` vaut 1 pour le bras de droite à l'image. */
function arm(c, s, raised) {
  const shoulder = [s * SHOULDER[0], SHOULDER[1], 0]
  const elbow = raised ? [s * 0.98, 3.52, 0.12] : [s * 0.74, 2.9, -0.04]
  const wrist = raised ? [s * 1.04, 4.2, 0.22] : [s * 0.77, 2.36, 0.2]
  const cuff = elbow.map((v, i) => v + (wrist[i] - v) * (raised ? 0.52 : 0.68))
  const wrinkles = (u, v) => 0.035 * Math.sin(u * 30 + Math.cos(v) * 2.5) * step(0.25, 0.5, u) * step(1, 0.85, u)
  const wide = c.wide ? 1.35 : 1
  const start = [s * 0.38, 3.56, 0]
  const hand = group([
    mesh(egg(0.085, 0.105, 0.095), skin(c.skin)),
    ...[0, 1, 2, 3].map(i => mesh(new THREE.CapsuleGeometry(0.03, 0.055, 6, 14), skin(c.skin), [-s * 0.02, 0.066 - i * 0.045, 0.085], [0, 0, Math.PI / 2])),
    mesh(new THREE.CapsuleGeometry(0.03, 0.08, 6, 14), skin(c.skin), [-s * 0.07, 0.035, 0.07], [0.5, 0, s * 0.7]),
  ], wrist.map((v, i) => v + (wrist[i] - elbow[i]) * 0.13), raised ? [0, s * -0.3, 0] : [Math.PI - 0.35, 0, 0])
  const parts = [
    mesh(limb([start, shoulder, elbow, cuff], [0.16, 0.2, 0.172, 0.17, 0.165 * wide, 0.18 * wide], wrinkles), cloth(c.jacket)),
    mesh(limb([elbow, cuff, wrist, wrist.map((v, i) => v + (wrist[i] - elbow[i]) * 0.08)], [0.1, 0.1, 0.082, 0.07]), skin(c.skin)),
    hand,
  ]
  if (c.armour) {
    const plates = [0, 1, 2, 3].map(i => mesh(box(0.44 + i * 0.015, 0.155, 0.1, 0.045), lacquer(c.armour), [0, -i * 0.135, 0]))
    const laces = [0, 1, 2, 3].map(i => mesh(box(0.45 + i * 0.015, 0.03, 0.11, 0.014), cloth(GOLD), [0, -i * 0.135 - 0.055, 0]))
    parts.push(group([...plates, ...laces], [s * (raised ? 0.8 : 0.83), raised ? 3.74 : 3.58, 0.03], [0, s * Math.PI / 2 - s * 0.35, 0]).rotateX(-0.2))
  }
  if (s > 0 && c.held) {
    const grip = hand.position.toArray()
    parts.push(group(c.held(), grip, raised ? [0, 0, -0.15] : [0.35, 0, -0.35]))
  }
  return parts
}

/** Plastron, jupe de lames. */
function armour(color) {
  const cuts = [[2.52, 0.49, 0.37], [2.56, 0.53, 0.41], [2.9, 0.59, 0.44], [3.25, 0.62, 0.44], [3.42, 0.5, 0.41], [3.46, 0.44, 0.36]]
  const plate = mesh(loft(cuts), lacquer(color))
  const bands = [2.68, 2.86, 3.04, 3.22].map(y => {
    const [, rx, rz] = along(cuts, THREE.MathUtils.clamp((y < 2.9 ? 0.2 + ((y - 2.56) / 0.34) * 0.2 : 0.4 + ((y - 2.9) / 0.35) * 0.2), 0, 1))
    return mesh(loft([[y - 0.02, rx, rz], [y - 0.012, rx + 0.012, rz + 0.012], [y + 0.012, rx + 0.012, rz + 0.012], [y + 0.02, rx, rz]]), cloth(GOLD))
  })
  const straps = [-1, 1].map(s => mesh(limb([onFront(s * 0.33, 3.4, 0.01, plate), [s * 0.36, 3.6, 0.3], [s * 0.36, 3.75, 0.02]], [0.05, 0.055, 0.05]), lacquer(color)))
  const skirt = [-2.1, -1.4, -0.7, 0, 0.7, 1.4, 2.1].flatMap(a => [0, 1, 2].flatMap(i => {
    const r = 0.53 + i * 0.05
    const at = [Math.sin(a) * r, 2.24 - i * 0.18, Math.cos(a) * r * 0.82]
    return [mesh(box(0.37 + i * 0.03, 0.2, 0.05, 0.024), lacquer(color), at, [-0.2, a, 0]), mesh(box(0.375 + i * 0.03, 0.03, 0.062, 0.014), cloth(GOLD), [at[0], at[1] - 0.05, at[2] + 0.005], [-0.2, a, 0])]
  }))
  return [plate, ...bands, ...straps, ...skirt]
}

// ── Personnages ───────────────────────────────
// `head` est placé dans le repère de la tête, `body` dans celui du sol, `held` dans celui de la main.
const CHARACTERS = {
  samourai: {
    skin: '#E9B48A', jacket: '#28356E', lapel: WHITE, trousers: '#1F2850', bottom: 'hakama', sandals: true, armour: RED,
    head: () => helmet(RED, '#8A1A14', GOLD),
    body: () => armour(RED),
  },
  judoka: {
    skin: '#B4774B', jacket: WHITE, lapel: '#E4E1D9', trousers: WHITE, iris: '#3A1F12', lips: '#8F4A35',
    head: () => {
      const band = shell(cloth('#FFFFFF'), 0.125, (x, y) => step(0.37, 0.41, y) * step(0.62, 0.58, y))
      return [
        hair(HAIR), band,
        // Cheveux courts en bataille, du front vers la nuque
        ...[-0.24, -0.12, 0, 0.12, 0.24].map((x, i) => lock(HAIR, [x * 0.8, 0.46, 0.2], [x * 1.25 + 0.03, 0.46 + (i % 2) * 0.05, 0.43], 0.085)),
        ...[-0.27, -0.09, 0.1, 0.27].map((x, i) => lock(HAIR, [x, 0.46, 0.05], [x * 1.3 + 0.05, 0.63 + (i % 2) * 0.05, 0.16], 0.1)),
        ...[-0.2, 0, 0.2].map(x => lock(HAIR, [x, 0.46, -0.15], [x * 1.35, 0.64, -0.12], 0.11)),
        mesh(egg(0.055, 0.055, 0.018), lacquer(RED), onFront(0, 0.26, 0.004, band), [-0.35, 0, 0]),
        mesh(box(0.26, 0.09, 0.035, 0.016), cloth('#FFFFFF'), [0.5, 0.2, -0.22], [0.2, 0.5, -0.35]),
        mesh(box(0.24, 0.09, 0.035, 0.016), cloth('#FFFFFF'), [0.49, 0.1, -0.24], [0.2, 0.5, -0.85]),
      ]
    },
  },
  sensei: {
    skin: '#E3AC80', jacket: WHITE, lapel: '#E4E1D9', trousers: '#3E3D49', bottom: 'hakama', sandals: true, brows: SILVER, old: true,
    head: () => {
      const silver = material(SILVER, { roughness: 0.65 })
      const beard = [-0.09, -0.045, 0, 0.045, 0.09].map(x =>
        mesh(limb([[x, -0.42, 0.36], [x * 1.1, -0.58, 0.4], [x * 0.35, -0.86 + Math.abs(x), 0.36]], [0.06, 0.062, 0.012]), silver))
      return [
        shell(silver, 0.1, (x, y, z) => step(0.6, 0.74, Math.abs(x) * 0.75 + step(0.15, -0.35, z) + step(0.6, 0.95, y) * 0.9) * step(-0.45, -0.3, y)),
        mesh(egg(0.12, 0.11, 0.12), silver, [0, 0.62, -0.08]),
        mesh(new THREE.TorusGeometry(0.075, 0.025, 14, 40), cloth(RED), [0, 0.54, -0.08], [Math.PI / 2, 0, 0]),
        ...beard,
        ...[-1, 1].map(s => mesh(limb([onFront(s * 0.015, -0.225, 0.01), onFront(s * 0.09, -0.245, 0.014), onFront(s * 0.155, -0.33, 0.01)], [0.03, 0.034, 0.008]), silver)),
      ]
    },
  },
  calligraphe: {
    skin: '#F0C6A4', jacket: '#7B45C4', lapel: '#F9B9CB', trousers: '#6A3AAE', bottom: 'kimono', sandals: true, wide: true, lashes: true, lips: '#C23B4E',
    head: () => [
      hair(HAIR, 0.36),
      mesh(egg(0.43, 0.42, 0.26), material(HAIR, { roughness: 0.6 }), [0, -0.14, -0.27]),
      ...[-1, 1].map(s => lock(HAIR, [s * 0.36, 0.26, 0.22], [s * 0.39, -0.36, 0.13], 0.07)),
      mesh(egg(0.2, 0.18, 0.19), material(HAIR, { roughness: 0.6 }), [0, 0.63, -0.1]),
      mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.66, 16), metal(GOLD), [0, 0.63, -0.02], [0, 0, 1.2]),
      mesh(ball(0.036), lacquer(RED), [-0.31, 0.75, -0.02]),
      ...[0, 1, 2, 3, 4].map(i => {
        const a = (i / 5) * Math.PI * 2 + 0.3
        return mesh(egg(0.048, 0.066, 0.024), material('#F77FA6'), [0.29 + Math.sin(a) * 0.062, 0.32 + Math.cos(a) * 0.062, 0.33], [-0.2, 0.5, -a])
      }),
      mesh(ball(0.032), metal(GOLD), [0.3, 0.32, 0.355]),
    ],
    held: () => [
      mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.62, 20), lacquer('#A9662E'), [0, 0.13, 0.08]),
      mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.05, 20), metal(GOLD), [0, 0.43, 0.08]),
      mesh(limb([[0, 0.44, 0.08], [0, 0.52, 0.08], [0, 0.64, 0.08]], [0.035, 0.042, 0.006]), material(INK)),
    ],
  },
  arbitre: {
    skin: '#D9A074', jacket: '#1F6FA8', lapel: WHITE, trousers: '#174867', bottom: 'hakama', sandals: true, wide: true,
    head: () => [
      hair(HAIR),
      mesh(egg(0.22, 0.25, 0.2), lacquer('#19181F'), [0, 0.55, -0.06], [-0.15, 0, 0]),
      mesh(new THREE.TorusGeometry(0.215, 0.024, 14, 60), metal(GOLD), [0, 0.47, -0.04], [Math.PI / 2 - 0.12, 0, 0]),
      ...[-1, 1].map(s => mesh(tube([[s * 0.21, 0.47, 0.05], [s * 0.44, 0.1, 0.12], [s * 0.38, -0.3, 0.16], [s * 0.08, -0.545, 0.26]], 0.014), cloth(RED))),
      mesh(egg(0.04, 0.03, 0.03), cloth(RED), [0, -0.55, 0.3]),
    ],
    held: () => [
      mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.42, 20), metal(GOLD), [0, 0.06, 0.08]),
      ...[[-0.1, 0.36, 0.14], [0.1, 0.36, 0.14], [0, 0.52, 0.14]].flatMap(([x, y, r]) => [
        mesh(egg(r + 0.018, r + 0.018, 0.022), metal(GOLD), [x, y, 0.075]), mesh(egg(r, r, 0.034), lacquer('#19181F'), [x, y, 0.08]),
      ]),
      mesh(egg(0.07, 0.07, 0.022), lacquer(RED), [0, 0.42, 0.115]),
    ],
  },
  ronin: {
    skin: '#94582F', jacket: '#3F6E4B', lapel: '#EBDDB8', trousers: '#2B4034', bottom: 'hakama', sandals: true, iris: '#2E1A10', lips: '#74382A',
    head: () => [
      hair(HAIR), strawHat(),
      ...[-1, 1].map(s => lock(HAIR, [s * 0.34, 0.24, 0.2], [s * 0.4, -0.18, 0.12], 0.06)),
      mesh(limb([onFront(-0.05, -0.43, 0), onFront(0, -0.47, 0.012), onFront(0.05, -0.43, 0)], [0.03, 0.045, 0.03]), material(HAIR, { roughness: 0.8 })),
    ],
    body: () => [group([
      mesh(limb([[0, 0, 0], [0, 0.5, 0.03], [0, 1.45, 0.17]], [0.045, 0.05, 0.045]), lacquer('#26222B')),
      mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.03, 40), metal(GOLD), [0, 0, 0]),
      mesh(limb([[0, -0.02, 0], [0, -0.2, 0], [0, -0.42, 0]], [0.04, 0.042, 0.04]), cloth('#8A1A14')),
    ], [0.48, 2.62, 0.3], [-1.95, 0.25, 0])],
  },
  moine: {
    skin: '#E8B589', jacket: '#E07A22', lapel: '#F8E3B4', trousers: '#B5581A', bottom: 'hakama', sandals: true, wide: true, brows: '#5A3A24',
    head: () => [
      shell(material('#8D6A50', { roughness: 0.8 }), 0.004, (x, y, z) => step(0.46, 0.5, y + step(0.25, -0.25, z) * 0.8)),
    ],
    body: () => {
      const string = curve([[-0.33, 3.5, 0.36], [-0.27, 3.15, 0.46], [0, 2.86, 0.47], [0.27, 3.15, 0.46], [0.33, 3.5, 0.36]])
      return Array.from({ length: 19 }, (_, i) => mesh(ball(i === 9 ? 0.056 : 0.042), lacquer('#6B3414'), string.getPointAt(i / 18).toArray()))
    },
  },
  champion: {
    skin: '#C78B5B', jacket: WHITE, lapel: '#E4E1D9', trousers: WHITE, iris: '#3A1F12',
    head: () => helmet('#2E2D38', '#22212A', '#FFC94D'),
    body: () => [
      ...[-1, 1].map(s => mesh(tube([[s * 0.25, 3.8, 0.2], [s * 0.2, 3.45, 0.42], [0, 3.05, 0.49]], 0.032), cloth(RED))),
      mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.045, 48), metal(GOLD), [0, 2.93, 0.5], [Math.PI / 2, 0, 0]),
      mesh(new THREE.TorusGeometry(0.143, 0.02, 12, 48), metal('#FFD879'), [0, 2.93, 0.525]),
      mesh(starGeometry(0.085), metal('#FFE9A8'), [0, 2.93, 0.52]),
    ],
  },
}

function starGeometry(r) {
  const s = new THREE.Shape()
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2
    const k = i % 2 ? r * 0.45 : r
    s[i ? 'lineTo' : 'moveTo'](Math.sin(a) * k, Math.cos(a) * k)
  }
  return new THREE.ExtrudeGeometry(s, { depth: 0.02, bevelSize: 0.008, bevelThickness: 0.01 })
}

/** Toutes les pièces d'un personnage ; chacune devient un calque que le site anime. */
function buildParts(name, belt, mood) {
  const c = CHARACTERS[name]
  const head = (...children) => group(children, [0, HEAD_Y, 0.02])
  return {
    body: () => group([...legs(c), ...torso(c), ...beltOf(belt), ...(c.body?.() ?? [])]),
    back: () => group(arm(c, -1, false)),
    front: () => group(arm(c, 1, false)),
    raised: () => group(arm(c, 1, true)),
    head: () => head(shell(skin(c.skin), 0), ...face(mood, c), ...c.head()),
    blink: () => head(...face('blink', c)),
  }
}

/** Portique torii du décor de l'accueil. */
function buildTorii() {
  const g = new THREE.Group()
  const red = lacquer('#D2301F')
  const dark = lacquer('#26222B')
  const beam = (w, h, d, y, lift, material) => {
    const curve = new THREE.CatmullRomCurve3([-1, -0.5, 0, 0.5, 1].map(t => new THREE.Vector3(t * w / 2, y + t * t * lift, 0)))
    const shape = new THREE.Shape()
    shape.moveTo(-h / 2, -d / 2).lineTo(h / 2, -d / 2).lineTo(h / 2, d / 2).lineTo(-h / 2, d / 2).closePath()
    return mesh(new THREE.ExtrudeGeometry(shape, { steps: 60, extrudePath: curve }), material)
  }
  g.add(beam(4.3, 0.2, 0.62, 3.3, 0.24, dark), beam(4.0, 0.24, 0.5, 3.08, 0.2, red), mesh(box(3.5, 0.24, 0.32), red, [0, 2.4, 0]))
  g.add(mesh(box(0.34, 0.5, 0.26), dark, [0, 2.74, 0]))
  for (const s of [-1, 1]) {
    g.add(mesh(new THREE.CylinderGeometry(0.17, 0.22, 3.1, 40), red, [s * 1.28, 1.5, 0], [0, 0, s * 0.05]))
    g.add(mesh(new THREE.CylinderGeometry(0.27, 0.3, 0.34, 40), dark, [s * 1.35, 0.14, 0]))
  }
  g.rotation.y = 0.45
  return g
}

// ── Rendu ─────────────────────────────────────
const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true })
renderer.setPixelRatio(2) // réduit ensuite de moitié, pour des bords nets
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFSoftShadowMap
renderer.toneMapping = THREE.NeutralToneMapping
const environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture
const TURN = -0.32

const camera = new THREE.PerspectiveCamera(20, WIDTH / HEIGHT, 0.1, 50)
function aim(torii) {
  camera.position.set(0, torii ? 2 : 3.1, torii ? 15.6 : 16.1)
  camera.lookAt(0, torii ? 1.75 : 2.62, 0)
  camera.updateMatrixWorld()
}

/** Position d'un pivot dans l'image, en pourcentage : à reporter dans src/index.css. */
export function pivots() {
  aim(false)
  const at = point => {
    const v = new THREE.Vector3(...point).applyAxisAngle(new THREE.Vector3(0, 1, 0), TURN).project(camera)
    return [(v.x + 1) * 50, (1 - v.y) * 50].map(n => `${n.toFixed(1)}%`).join(' ')
  }
  return { cou: at(NECK), 'épaule avant': at(SHOULDER), 'épaule arrière': at([-SHOULDER[0], SHOULDER[1], 0]), pieds: at([0, 0, 0]) }
}

/**
 * Rend un calque et renvoie une image WebP en data URL.
 * `id` : `judoka-white-body`, `judoka-back`, `judoka-front`, `judoka-raised`, `judoka-calm`, `judoka-blink` ou `torii`.
 * `whole` rend le personnage entier, pour vérifier le modèle.
 */
export function render(id, whole = false) {
  const torii = id === 'torii'
  const scene = new THREE.Scene()
  scene.environment = environment
  scene.environmentIntensity = 0.5
  const key = new THREE.DirectionalLight('#FFF1DE', 2.6)
  key.position.set(-3.4, 8, 7)
  key.target.position.set(0, 2.6, 0)
  key.castShadow = true
  key.shadow.mapSize.set(2048, 2048)
  key.shadow.radius = 5
  key.shadow.normalBias = 0.02
  Object.assign(key.shadow.camera, { left: -3, right: 3, top: 3.4, bottom: -3.4 })
  const rim = new THREE.DirectionalLight('#BFD0FF', 2)
  rim.position.set(4, 5, -4)
  scene.add(key, key.target, rim)

  if (torii) {
    scene.add(buildTorii())
  } else {
    const words = id.split('-')
    const layer = words.pop()
    const mood = ['calm', 'happy', 'sad'].includes(layer) ? layer : 'calm'
    const wanted = mood === layer ? 'head' : layer
    const parts = buildParts(words[0], words[1] ?? 'white', mood)
    const root = new THREE.Group()
    for (const [name, make] of Object.entries(parts)) {
      const shown = whole ? !['blink', mood === 'happy' ? 'front' : 'raised'].includes(name) : name === wanted
      // Les autres pièces restent invisibles mais projettent leur ombre sur le corps.
      if (!shown && !(wanted === 'body' && ['head', 'front'].includes(name))) continue
      const part = make()
      if (!shown) part.traverse(o => o.isMesh && (o.material = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false })))
      root.add(part)
    }
    root.rotation.y = TURN
    scene.add(root)
  }

  aim(torii)
  renderer.setSize(WIDTH, HEIGHT)
  renderer.render(scene, camera)
  const out = document.createElement('canvas')
  out.width = WIDTH
  out.height = HEIGHT
  const ctx = out.getContext('2d')
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(renderer.domElement, 0, 0, WIDTH, HEIGHT)
  return out.toDataURL('image/webp', 0.82)
}
