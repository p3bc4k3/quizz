// Modèles 3D des figurines de ShareJudo. Voir README.md dans ce dossier.
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'

export const WIDTH = 440
export const HEIGHT = 500

const BELTS = {
  white: '#F6F5F2', yellow: '#FFC81F', orange: '#FF7A10', green: '#1E9A5C',
  blue: '#2B68E8', brown: '#7A4322', black: '#1D1C22',
}
const INK = '#141318'
const HAIR = '#211E26'
const GOLD = '#F0AE2E'
const RED = '#C4281F'
const WHITE = '#F4F2EE'
const SILVER = '#E9E8ED'

// ── Outils de modelage ────────────────────────
const plastic = (color, extra) =>
  new THREE.MeshPhysicalMaterial({ color, roughness: 0.42, clearcoat: 0.55, clearcoatRoughness: 0.25, ...extra })
const cloth = color => plastic(color, { roughness: 0.75, clearcoat: 0.12 })
const metal = color => plastic(color, { metalness: 0.5, roughness: 0.26 })

function mesh(geometry, material, position = [0, 0, 0], rotation = [0, 0, 0], scale = [1, 1, 1]) {
  const m = new THREE.Mesh(geometry, material)
  m.position.set(...position)
  m.rotation.set(...rotation)
  m.scale.set(...scale)
  m.castShadow = m.receiveShadow = true
  return m
}

/** Bloc arrondi (superellipsoïde). `swell(x, y, z)` gonfle la surface, en coordonnées de -1 à 1. */
function blob([rx, ry, rz], power = 2, swell) {
  const g = new THREE.SphereGeometry(1, swell ? 220 : 72, swell ? 160 : 48)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    let [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)]
    const k = (Math.abs(x) ** power + Math.abs(y) ** power + Math.abs(z) ** power) ** (-1 / power)
    ;[x, y, z] = [x * k, y * k, z * k]
    const s = swell ? swell(x, y, z) : 1
    p.setXYZ(i, x * rx * s, y * ry * s, z * rz * s)
  }
  g.computeVertexNormals()
  return g
}
const ball = r => new THREE.SphereGeometry(r, 40, 28)
const box = (x, y, z, r = 0.04) => new RoundedBoxGeometry(x, y, z, 5, r)
/** Passage doux de 0 (en a) à 1 (en b) ; a peut être plus grand que b. */
const step = (a, b, v) => {
  const t = THREE.MathUtils.clamp((v - a) / (b - a), 0, 1)
  return t * t * (3 - 2 * t)
}
const tube = (points, r) =>
  new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p))), 60, r, 14)
const lathe = (points, start = 0, length = Math.PI * 2) =>
  new THREE.LatheGeometry(points.map(p => new THREE.Vector2(...p)), 96, start, length)

const HEAD = [1.06, 0.94, 0.94]
const HEAD_Y = 2.12
const POWER = 2.25
/** Profondeur de la surface avant de la tête au point (x, y). */
const faceZ = (x, y) =>
  HEAD[2] * Math.max(0, 1 - Math.abs(x / HEAD[0]) ** POWER - Math.abs(y / HEAD[1]) ** POWER) ** (1 / POWER)
const BODY = [0.6, 0.6, 0.47]
const BODY_Y = 0.92
const bodyZ = (x, y) =>
  BODY[2] * Math.max(0, 1 - Math.abs(x / BODY[0]) ** 2.3 - Math.abs((y - BODY_Y) / BODY[1]) ** 2.3) ** (1 / 2.3)

/** Coque posée sur la tête : visible là où `mask` vaut 1, cachée dessous là où il vaut 0. */
const shell = (material, thickness, mask) =>
  mesh(blob(HEAD, POWER, (x, y, z) => 0.95 + (0.05 + thickness) * mask(x, y, z)), material)

// ── Éléments partagés ─────────────────────────
const fringe = color =>
  shell(plastic(color), 0.07, (x, y, z) => step(0.3, 0.4, y + step(0.2, -0.3, z) * 0.95 + step(0.72, 0.98, Math.abs(x)) * 0.35))

function helmet(bowl, rim, plate) {
  const g = new THREE.Group()
  g.add(shell(plastic(bowl), 0.16, (x, y, z) => step(0.26, 0.36, y + step(0.1, -0.4, z) * 0.6)))
  for (const x of [-0.62, 0, 0.62]) {
    const pts = []
    for (let i = 0; i <= 8; i++) {
      const y = 0.42 + i * 0.04
      pts.push([x * (1 - i * 0.035), y * 1.02, faceZ(x * (1 - i * 0.035), Math.min(y / 1.16, 0.83)) * 1.16 + 0.01])
    }
    g.add(mesh(tube(pts, 0.022), plastic(rim)))
  }
  // Visière et protège-nuque évasés, ouverts devant le visage
  const oval = [1, 1, 0.9]
  const visor = lathe([[1.08, 0.42], [1.13, 0.4], [1.28, 0.27], [1.3, 0.24], [1.26, 0.23], [1.08, 0.33]], -1.25, 2.5)
  g.add(mesh(visor, plastic(rim, { side: THREE.DoubleSide }), [0, 0, 0], [0, 0, 0], oval))
  const edge = new THREE.TorusGeometry(1.29, 0.03, 14, 90, 2.5)
  g.add(mesh(edge, metal(GOLD), [0, 0.25, 0], [Math.PI / 2, 0, Math.PI / 2 - 1.25], [1, 0.9, 1]))
  for (let i = 0; i < 3; i++) {
    const r = 1.12 + i * 0.1
    const y = 0.3 - i * 0.24
    const lame = lathe([[r, y], [r + 0.04, y], [r + 0.15, y - 0.25], [r + 0.11, y - 0.27], [r, y]], 1.05, Math.PI * 2 - 2.1)
    g.add(mesh(lame, plastic(rim, { side: THREE.DoubleSide }), [0, 0, 0], [0, 0, 0], oval))
    const lace = new THREE.TorusGeometry(r + 0.11, 0.028, 12, 90, Math.PI * 2 - 2.1)
    g.add(mesh(lace, plastic(GOLD), [0, y - 0.15, 0], [Math.PI / 2, 0, Math.PI / 2 + 1.05], [1, 0.9, 1]))
  }
  const moon = new THREE.Shape()
  moon.moveTo(-0.62, 1.02)
  moon.bezierCurveTo(-0.72, 0.4, -0.35, 0.02, 0, 0.02)
  moon.bezierCurveTo(0.35, 0.02, 0.72, 0.4, 0.62, 1.02)
  moon.bezierCurveTo(0.5, 0.6, 0.28, 0.36, 0, 0.36)
  moon.bezierCurveTo(-0.28, 0.36, -0.5, 0.6, -0.62, 1.02)
  const crest = new THREE.ExtrudeGeometry(moon, { depth: 0.05, bevelSize: 0.03, bevelThickness: 0.04, bevelSegments: 6, curveSegments: 40 })
  g.add(mesh(crest, metal(plate), [0, 0.42, 1.02], [-0.16, 0, 0]))
  g.add(mesh(ball(0.11), plastic(RED), [0, 0.63, 1.08]))
  return g
}

function armour(color) {
  const g = new THREE.Group()
  const plate = blob(BODY, 2.3, (x, y) => 0.94 + 0.2 * step(-0.32, -0.22, y) * step(0.72, 0.6, y))
  g.add(mesh(plate, plastic(color), [0, BODY_Y, 0]))
  for (const y of [0.92, 1.09]) {
    const pts = []
    for (let i = -10; i <= 10; i++) pts.push([i * 0.047, y, bodyZ(i * 0.047 / 1.13, BODY_Y + (y - BODY_Y) / 1.13) * 1.13 + 0.015])
    g.add(mesh(tube(pts, 0.026), plastic(GOLD)))
  }
  for (const s of [-1, 1]) {
    const sode = new THREE.Group()
    sode.add(mesh(box(0.46, 0.44, 0.46, 0.18), plastic(color)))
    for (const y of [-0.09, 0.08]) sode.add(mesh(box(0.49, 0.06, 0.49, 0.029), plastic(GOLD), [0, y, 0]))
    sode.position.set(s * 0.7, 1.06, 0.02)
    sode.rotation.z = s * 0.5
    g.add(sode)
  }
  return g
}

// ── Personnages ───────────────────────────────
// `head` est placé dans le repère de la tête, `gear` dans celui du sol.
const CHARACTERS = {
  samourai: {
    skin: '#F0BE92', jacket: '#28356E', lapel: WHITE, trousers: '#1F2850',
    head: () => [helmet(RED, '#8A1A14', GOLD)],
    gear: () => [armour(RED)],
  },
  judoka: {
    skin: '#B87A4C', jacket: WHITE, lapel: '#DEDBD3', trousers: WHITE,
    head: () => [
      fringe(HAIR),
      shell(cloth('#FFFFFF'), 0.13, (x, y) => step(0.36, 0.41, y) * step(0.7, 0.65, y)),
      mesh(blob([0.13, 0.13, 0.05]), plastic(RED), [0, 0.52, faceZ(0, 0.52) * 1.13 + 0.03], [-0.45, 0, 0]),
      mesh(box(0.5, 0.17, 0.07, 0.03), cloth('#FFFFFF'), [1.22, 0.55, -0.3], [0.2, 0.3, 0.5]),
      mesh(box(0.46, 0.17, 0.07, 0.03), cloth('#FFFFFF'), [1.24, 0.3, -0.32], [0.2, 0.3, -0.25]),
    ],
  },
  sensei: {
    skin: '#E9B285', jacket: WHITE, lapel: '#DEDBD3', trousers: '#45444F',
    head: () => [
      shell(plastic(SILVER), 0.08, (x, y, z) => step(0.62, 0.74, Math.abs(x) + step(0.1, -0.35, z)) * step(-0.42, -0.3, y)),
      mesh(blob([0.24, 0.2, 0.24]), plastic(SILVER), [0, 1.0, -0.05]),
      mesh(new THREE.TorusGeometry(0.17, 0.055, 14, 40), plastic(RED), [0, 0.87, -0.05], [Math.PI / 2, 0, 0]),
      ...[-1, 1].map(s => mesh(new THREE.CapsuleGeometry(0.065, 0.24, 8, 20), plastic(SILVER), [s * 0.42, 0.26, faceZ(0.42, 0.26) + 0.02], [0, s * 0.2, Math.PI / 2 - s * 0.25])),
      ...[-1, 1].map(s => mesh(blob([0.27, 0.1, 0.11]), plastic(SILVER), [s * 0.2, -0.27, 0.87], [0, s * 0.2, -s * 0.3])),
      mesh(blob([0.27, 0.56, 0.17], 2, (x, y) => 1 - 0.38 * step(0.1, -1, y)), plastic(SILVER), [0, -0.72, 0.78], [0.12, 0, 0]),
    ],
  },
  calligraphe: {
    skin: '#F5CBA8', jacket: '#7B45C4', lapel: '#F9B9CB', trousers: '#54308A',
    head: () => [
      fringe(HAIR),
      mesh(blob([1.08, 0.86, 0.5], 3), plastic(HAIR), [0, -0.3, -0.52]),
      mesh(blob([0.38, 0.34, 0.36]), plastic(HAIR), [0, 1.08, -0.15]),
      mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.25, 16), metal(GOLD), [-0.05, 1.08, 0], [0, 0, 1.15]),
      mesh(ball(0.085), plastic(RED), [-0.62, 1.34, 0]),
      ...[0, 1, 2, 3, 4].map(i => {
        const a = (i / 5) * Math.PI * 2 + 0.3
        return mesh(blob([0.11, 0.15, 0.06]), plastic('#F77FA6'), [0.62 + Math.sin(a) * 0.14, 0.66 + Math.cos(a) * 0.14, 0.72], [-0.2, 0.3, -a])
      }),
      mesh(ball(0.075), plastic(GOLD), [0.64, 0.66, 0.78]),
    ],
    gear: () => {
      const brush = new THREE.Group()
      brush.add(mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.85, 20), plastic('#A9662E')))
      brush.add(mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.1, 20), metal(GOLD), [0, 0.42, 0]))
      brush.add(mesh(blob([0.085, 0.2, 0.085], 2, (x, y) => 1 - 0.4 * step(0.2, 1, y)), plastic(INK), [0, 0.6, 0]))
      brush.position.set(0.96, 0.78, 0.3)
      brush.rotation.z = -0.22
      return [brush]
    },
  },
  arbitre: {
    skin: '#E2A878', jacket: '#1F6FA8', lapel: WHITE, trousers: '#174867',
    head: () => [
      fringe(HAIR),
      mesh(blob([0.5, 0.52, 0.42], 2.6), plastic('#19181F'), [0, 1.02, -0.08], [-0.15, 0, 0]),
      mesh(new THREE.TorusGeometry(0.5, 0.055, 14, 60), metal(GOLD), [0, 0.86, -0.04], [Math.PI / 2 - 0.1, 0, 0], [1, 0.86, 1]),
      ...[-1, 1].map(s => mesh(tube([[s * 0.5, 0.86, 0.1], [s * 1.04, 0.3, 0.28], [s * 1.02, -0.3, 0.3], [s * 0.5, -0.84, 0.3]], 0.032), plastic(RED))),
    ],
    gear: () => {
      const fan = new THREE.Group()
      fan.add(mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.7, 20), metal(GOLD), [0, -0.1, 0]))
      for (const [x, y, r] of [[-0.17, 0.42, 0.23], [0.17, 0.42, 0.23], [0, 0.68, 0.23]]) {
        fan.add(mesh(blob([r + 0.035, r + 0.035, 0.05]), metal(GOLD), [x, y, -0.01]))
        fan.add(mesh(blob([r, r, 0.075]), plastic('#19181F'), [x, y, 0]))
      }
      fan.add(mesh(blob([0.13, 0.13, 0.05]), plastic(RED), [0, 0.52, 0.08]))
      fan.position.set(0.98, 0.68, 0.32)
      fan.rotation.z = -0.15
      return [fan]
    },
  },
  ronin: {
    skin: '#96592F', jacket: '#3F6E4B', lapel: '#EBDDB8', trousers: '#2B4034',
    head: () => {
      const cone = [[0, 1.42], [0.12, 1.39], [0.6, 1.08], [1.15, 0.7], [1.6, 0.4], [1.64, 0.35], [1.58, 0.33], [1.1, 0.6], [0.5, 1], [0, 1.25]]
      return [
        // Cheveux rabattus : rien ne dépasse à travers le chapeau
        shell(plastic(HAIR), 0.05, (x, y, z) => step(0.3, 0.4, y + step(0.2, -0.3, z) * 0.95) * step(0.62, 0.5, y)),
        mesh(lathe(cone), plastic('#D9A94F', { roughness: 0.75, clearcoat: 0.1, side: THREE.DoubleSide }), [0, 0, 0], [0.06, 0, 0], [1, 1, 0.92]),
        ...[[0.35, 1.24], [0.72, 1.0], [1.12, 0.72], [1.6, 0.39]].map(([r, y]) =>
          mesh(new THREE.TorusGeometry(r, 0.03, 10, 90), cloth('#9C6B26'), [0, y, 0], [Math.PI / 2 + 0.06, 0, 0], [1, 0.92, 1])),
        ...Array.from({ length: 14 }, (_, i) => {
          const a = (i / 14) * Math.PI * 2
          const p = (r, y) => [Math.sin(a) * r, y, Math.cos(a) * r * 0.92]
          return mesh(tube([p(0.08, 1.41), p(0.6, 1.09), p(1.15, 0.71), p(1.6, 0.41)], 0.016), cloth('#B98534'), [0, 0, 0], [0.06, 0, 0])
        }),
      ]
    },
  },
  moine: {
    skin: '#EDBB8E', jacket: '#E07A22', lapel: '#F8E3B4', trousers: '#A44F14',
    head: () => [
      shell(cloth('#FBF9F5'), 0.15, (x, y, z) => step(0.8, 0.92, Math.hypot(x / 0.88, (y + 0.12) / 0.78) + step(0.35, -0.1, z) * 2)),
      mesh(blob([1.12, 0.6, 0.72], 2.6), cloth('#F1EEE8'), [0, -0.6, -0.3]),
    ],
    gear: () => Array.from({ length: 13 }, (_, i) => {
      const t = i / 6 - 1
      const y = 0.92 + Math.abs(t) ** 2 * 0.34
      return mesh(ball(0.068), plastic('#6B3414'), [t * 0.42, y, bodyZ(t * 0.42, y) + 0.05])
    }),
  },
  champion: {
    skin: '#CF9361', jacket: WHITE, lapel: '#DEDBD3', trousers: WHITE,
    head: () => [helmet('#2E2D38', '#22212A', '#FFC94D')],
    gear: () => [
      ...[-1, 1].map(s => mesh(tube([[s * 0.34, 1.36, 0.22], [s * 0.2, 1.12, bodyZ(0.2, 1.12) + 0.05], [0, 1.0, 0.53]], 0.05), plastic(RED))),
      mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.07, 48), metal(GOLD), [0, 0.9, 0.56], [Math.PI / 2, 0, 0]),
      mesh(new THREE.TorusGeometry(0.2, 0.03, 12, 48), metal('#FFD879'), [0, 0.9, 0.6]),
      mesh(starGeometry(0.12), metal('#FFE9A8'), [0, 0.9, 0.595]),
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

function face(mood) {
  const parts = []
  const black = plastic(INK, { roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05 })
  for (const s of [-1, 1]) {
    const x = s * 0.43
    parts.push(mesh(blob([0.15, 0.1, 0.05]), plastic('#E8694A', { transparent: true, opacity: 0.45 }), [s * 0.7, -0.3, faceZ(0.7, 0.3) - 0.025], [0, s * 0.5, 0]))
    if (mood === 'happy') {
      const arc = [-1, -0.5, 0, 0.5, 1].map(t => [x + t * 0.16, -0.12 + (1 - t * t) * 0.16, faceZ(x + t * 0.16, -0.05) + 0.02])
      parts.push(mesh(tube(arc, 0.042), black))
    } else {
      parts.push(mesh(blob([0.17, 0.185, 0.09]), black, [x, -0.05, faceZ(x, -0.05) - 0.01], [0, s * 0.12, 0]))
      parts.push(mesh(ball(0.042), new THREE.MeshBasicMaterial({ color: '#FFFFFF' }), [x + 0.055, 0.03, faceZ(x, 0) + 0.06]))
    }
  }
  if (mood === 'happy') {
    const smile = new THREE.Shape()
    smile.moveTo(-0.15, 0)
    smile.quadraticCurveTo(0, -0.05, 0.15, 0)
    smile.bezierCurveTo(0.13, -0.2, -0.13, -0.2, -0.15, 0)
    parts.push(mesh(new THREE.ExtrudeGeometry(smile, { depth: 0.02, bevelSize: 0.015, bevelThickness: 0.015 }), plastic('#7A1F1A'), [0, -0.3, faceZ(0, -0.35) - 0.005]))
  } else {
    const bend = mood === 'sad' ? 0.07 : -0.06
    const line = [-1, -0.5, 0, 0.5, 1].map(t => [t * 0.12, -0.36 + (1 - t * t) * bend, faceZ(0, -0.36) + 0.005])
    parts.push(mesh(tube(line, 0.026), black))
  }
  return parts
}

function buildFigure(name, belt, mood) {
  const c = CHARACTERS[name]
  const root = new THREE.Group()
  const head = new THREE.Group()
  head.position.y = HEAD_Y
  head.add(mesh(blob(HEAD, POWER), plastic(c.skin)), ...face(mood), ...c.head())
  root.add(head)

  // Corps : veste, manches, pantalon, pieds
  root.add(mesh(blob(BODY, 2.3), cloth(c.jacket), [0, BODY_Y, 0]))
  root.add(mesh(blob([0.63, 0.24, 0.5], 2.3), cloth(c.jacket), [0, 0.52, 0]))
  for (const s of [-1, 1]) {
    root.add(mesh(new THREE.CapsuleGeometry(0.215, 0.3, 14, 32), cloth(c.jacket), [s * 0.66, 0.96, 0.05], [-0.25, 0, s * 0.55]))
    root.add(mesh(ball(0.18), plastic(c.skin), [s * 0.9, 0.66, 0.18]))
    root.add(mesh(new THREE.CapsuleGeometry(0.27, 0.16, 14, 36), cloth(c.trousers), [s * 0.28, 0.28, 0]))
    root.add(mesh(blob([0.27, 0.16, 0.34], 2), plastic(c.skin), [s * 0.29, 0.13, 0.1]))
    const lapel = [0, 0.25, 0.5, 0.75, 1].map(t => {
      const x = s * (0.3 - 0.4 * t)
      const y = 1.36 - 0.68 * t
      return [x, y, bodyZ(x, y) + (s > 0 ? 0.025 : 0.01)]
    })
    root.add(mesh(tube(lapel, 0.075), cloth(c.lapel)))
  }

  // Ceinture nouée
  const color = plastic(BELTS[belt], { roughness: 0.6, clearcoat: 0.2 })
  root.add(mesh(blob([0.66, 0.13, 0.54], 2.6), color, [0, 0.68, 0]))
  root.add(mesh(box(0.26, 0.22, 0.18, 0.09), color, [0, 0.68, 0.55]))
  for (const s of [-1, 1]) root.add(mesh(box(0.14, 0.4, 0.08, 0.039), color, [s * 0.13, 0.46, 0.56], [-0.12, 0, s * 0.42]))

  if (c.gear) root.add(...c.gear())
  root.rotation.y = -0.3
  return root
}

/** Ombre douce au sol, incluse dans l'image. */
function groundShadow() {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const ctx = c.getContext('2d')
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
  g.addColorStop(0, 'rgba(0,0,0,.5)')
  g.addColorStop(0.5, 'rgba(0,0,0,.26)')
  g.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 128, 128)
  const material = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false })
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 1.9), material)
  plane.rotation.x = -Math.PI / 2
  plane.position.set(0.1, -0.01, 0.05)
  return plane
}

/** Portique torii du décor de l'accueil. */
function buildTorii() {
  const g = new THREE.Group()
  const red = plastic('#D2301F')
  const dark = plastic('#26222B')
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

/** Rend une figurine (`judoka-white-calm`) ou `torii`, et renvoie une image WebP en data URL. */
export function render(id) {
  const [name, belt, mood] = id.split('-')
  const torii = name === 'torii'
  const scene = new THREE.Scene()
  scene.environment = environment
  scene.environmentIntensity = 0.55
  const key = new THREE.DirectionalLight('#FFF4E4', 2.5)
  key.position.set(-3, 6, 6)
  key.castShadow = true
  key.shadow.mapSize.set(2048, 2048)
  key.shadow.radius = 7
  key.shadow.normalBias = 0.03
  Object.assign(key.shadow.camera, { left: -3, right: 3, top: 4, bottom: -2 })
  const rim = new THREE.DirectionalLight('#BFD0FF', 1.6)
  rim.position.set(4, 3, -4)
  scene.add(key, rim)
  if (!torii) scene.add(groundShadow())
  scene.add(torii ? buildTorii() : buildFigure(name, belt, mood))

  const camera = new THREE.PerspectiveCamera(20, WIDTH / HEIGHT, 0.1, 50)
  camera.position.set(0, torii ? 2 : 2.5, torii ? 14 : 11.4)
  camera.lookAt(0, torii ? 1.75 : 1.72, 0)
  renderer.setSize(WIDTH, HEIGHT)
  renderer.render(scene, camera)

  const out = document.createElement('canvas')
  out.width = WIDTH
  out.height = HEIGHT
  const ctx = out.getContext('2d')
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(renderer.domElement, 0, 0, WIDTH, HEIGHT)
  return out.toDataURL('image/webp', 0.8)
}
