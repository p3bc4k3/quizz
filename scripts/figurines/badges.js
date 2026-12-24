// Un objet 3D par badge, posé devant un médaillon. Les noms sont les identifiants de src/lib/progress.ts.
import * as THREE from 'three'
import { badgeTier } from '../../src/lib/badgeTier.ts'
import { ball, blob, box, buildTorii, cloth, helmet, lathe, mesh, metal, plastic, renderObject, starGeometry, step, tube } from './scene.js'

export const RED = '#D2301F'
export const WHITE = '#F6F4EF'
export const INK = '#1D1C22'
export const GOLD = '#F0AE2E'
export const PINK = '#F78FB0'
export const WOOD = '#A9662E'
const HALF = Math.PI / 2

export const group = (...children) => {
  const g = new THREE.Group()
  g.add(...children.flat(9))
  return g
}
export const place = (object, position = [0, 0, 0], rotation = [0, 0, 0], scale = 1) => {
  const g = group(object)
  g.position.set(...position)
  g.rotation.set(...rotation)
  g.scale.setScalar(scale)
  return g
}
export const rod = (r, length, material, position, rotation) => mesh(new THREE.CylinderGeometry(r, r, length, 28), material, position, rotation)
export const ring = (r, thickness, material, position, rotation, scale) => mesh(new THREE.TorusGeometry(r, thickness, 16, 64), material, position, rotation, scale)
/** Forme plate épaissie, aux bords ronds. */
export function slab(points, depth, material, position, rotation) {
  const curve = new THREE.CatmullRomCurve3(points.map(([x, y]) => new THREE.Vector3(x, y, 0)), true)
  const shape = new THREE.Shape(curve.getPoints(80).map(p => new THREE.Vector2(p.x, p.y)))
  return mesh(new THREE.ExtrudeGeometry(shape, { depth, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 6 }), material, position, rotation)
}

const belt = color => {
  const m = cloth(color)
  return [
    ring(0.62, 0.12, m, [0, 0.12, 0], [HALF - 0.45, 0, 0], [1, 1, 1.3]),
    mesh(box(0.34, 0.28, 0.24, 0.1), m, [0, -0.12, 0.62]),
    ...[-1, 1].map(s => mesh(box(0.2, 0.62, 0.1, 0.045), m, [s * 0.2, -0.46, 0.62], [0, 0, s * 0.42])),
  ]
}
const flame = (color, scale, z) => {
  const profile = [[-0.05, -0.78], [-0.52, -0.5], [-0.58, -0.02], [-0.34, 0.2], [-0.26, 0.5], [0.08, 0.98], [0.16, 0.5], [0.4, 0.34], [0.58, -0.06], [0.48, -0.52]]
  return slab(profile.map(([x, y]) => [x * scale, y * scale]), 0.12, plastic(color), [0, (scale - 1) * 0.72, z])
}
const flower = (color, scale = 1) => [
  ...Array.from({ length: 5 }, (_, i) => {
    const a = (i / 5) * Math.PI * 2
    return mesh(blob([0.3 * scale, 0.38 * scale, 0.12 * scale], 2, (x, y) => 1 - 0.25 * step(0.75, 1, y) * step(0.3, 0, Math.abs(x))), plastic(color), [Math.sin(a) * 0.42 * scale, Math.cos(a) * 0.42 * scale, 0], [0, 0, -a])
  }),
  mesh(blob([0.17 * scale, 0.17 * scale, 0.12 * scale]), plastic(GOLD), [0, 0, 0.12 * scale]),
]
/** Silhouette épaissie à angles nets. */
export const cutout = (points, depth, material, position) => {
  const shape = new THREE.Shape(points.map(p => new THREE.Vector2(...p)))
  return mesh(new THREE.ExtrudeGeometry(shape, { depth, bevelSize: 0.05, bevelThickness: 0.06, bevelSegments: 6 }), material, position)
}
const fuji = () => [
  cutout([[-1, -0.55], [-0.52, -0.02], [-0.2, 0.5], [0.2, 0.5], [0.52, -0.02], [1, -0.55]], 0.14, plastic('#5B74C4')),
  cutout([[-0.36, 0.2], [-0.2, 0.52], [0.2, 0.52], [0.36, 0.2], [0.2, 0.06], [0.08, 0.2], [-0.04, 0.02], [-0.18, 0.18]], 0.1, plastic(WHITE), [0, 0, 0.13]),
]
const glass = () => [
  ring(0.46, 0.09, metal(GOLD), [-0.12, 0.16, 0]),
  mesh(blob([0.42, 0.42, 0.06]), plastic('#BFE4F7', { transparent: true, opacity: 0.55, roughness: 0.05 }), [-0.12, 0.16, 0]),
  mesh(new THREE.CapsuleGeometry(0.1, 0.46, 10, 24), plastic(WOOD), [0.42, -0.44, 0], [0, 0, 0.75]),
]
const medal = (color = GOLD) => [
  mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.14, 72), metal(color), [0, 0, 0], [HALF, 0, 0]),
  ring(0.47, 0.06, metal('#FFD879'), [0, 0, 0.07]),
  mesh(starGeometry(0.31), metal('#FFF0BE'), [0, 0, 0.07]),
]
const flag = (color, side) => place([
  rod(0.045, 1.5, plastic(WOOD)),
  mesh(box(0.66, 0.5, 0.06, 0.028), cloth(color), [side * 0.36, 0.44, 0]),
  mesh(ball(0.08), metal(GOLD), [0, 0.78, 0]),
], [side * 0.12, -0.05, side * 0.06], [0, 0, -side * 0.42])
const cup = () => [
  mesh(lathe([[0, -0.22], [0.12, -0.2], [0.34, 0.02], [0.45, 0.36], [0.48, 0.62], [0.43, 0.62], [0.38, 0.36], [0, 0.1]]), metal(GOLD)),
  ...[-1, 1].map(s => mesh(tube([[s * 0.44, 0.5, 0], [s * 0.74, 0.46, 0], [s * 0.68, 0.14, 0], [s * 0.34, 0.04, 0]], 0.055), metal(GOLD))),
  rod(0.08, 0.34, metal(GOLD), [0, -0.34, 0]),
  mesh(new THREE.CylinderGeometry(0.3, 0.38, 0.2, 48), plastic('#7A1A14'), [0, -0.56, 0]),
  mesh(starGeometry(0.2), metal('#FFF0BE'), [0, 0.3, 0.42], [-0.15, 0, 0]),
]

export const OBJECTS = {
  'partie-1': () => belt(WHITE),
  // Tatamis empilés
  'partie-25': () => place([-0.42, 0, 0.42].flatMap((y, i) => {
    const turn = [0, (i - 1) * 0.16, 0]
    return [
      mesh(box(1.4, 0.26, 1, 0.08), cloth(i % 2 ? '#C6362A' : '#4F8A4B'), [0, y, 0], turn),
    ]
  }), [0, 0, 0], [0.42, 0.5, 0]),
  'partie-100': () => place(buildTorii(), [0, -0.78, 0], [0, -0.25, 0], 0.45),
  // Lanterne en papier
  'jours-3': () => [
    mesh(blob([0.54, 0.62, 0.54], 2.2, (x, y) => 1 + 0.035 * Math.cos(y * 28)), plastic(RED, { emissive: '#7A1206', emissiveIntensity: 0.5 })),
    ...[-1, 1].map(s => mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.14, 40), plastic(INK), [0, s * 0.64, 0])),
    ring(0.13, 0.035, metal(GOLD), [0, 0.82, 0]),
    rod(0.05, 0.26, plastic(GOLD), [0, -0.83, 0]),
  ],
  'jours-7': () => [flame('#E5401F', 1, -0.1), flame('#FF9A1F', 0.68, 0.1), flame('#FFE07A', 0.38, 0.28)],
  // Soleil levant derrière le Fuji
  'jours-30': () => [mesh(blob([0.66, 0.66, 0.12]), plastic(RED), [0, 0.32, -0.75]), place(fuji(), [0, -0.12, 0], [0, 0, 0], 0.88)],
  'suite-5': () => flower(PINK),
  // Shuriken
  'suite-10': () => {
    const s = new THREE.Shape()
    for (let i = 0; i < 8; i++) {
      const r = i % 2 ? 0.27 : 0.84
      s[i ? 'lineTo' : 'moveTo'](Math.sin((i * Math.PI) / 4) * r, Math.cos((i * Math.PI) / 4) * r)
    }
    s.holes.push(new THREE.Path().absarc(0, 0, 0.11, 0, Math.PI * 2))
    return place(mesh(new THREE.ExtrudeGeometry(s, { depth: 0.07, bevelSize: 0.05, bevelThickness: 0.06, bevelSegments: 5 }), metal('#AEB6C4')), [0, 0, 0], [0, 0.35, 0.3])
  },
  'suite-20': () => place([helmet(RED, '#8A1A14', GOLD), mesh(blob([1.04, 0.92, 0.92], 2.25), plastic('#2A2630'))], [0, -0.38, 0], [0.1, -0.35, 0], 0.62),
  // Médaille et son ruban
  'parfait-1': () => [
    ...[-1, 1].map(s => mesh(box(0.27, 0.86, 0.07, 0.03), cloth(RED), [s * 0.23, 0.48, -0.06], [0, 0, -s * 0.5])),
    place(medal(), [0, -0.24, 0.06], [0, 0, 0], 1.02),
  ],
  'parfait-10': () => place(cup(), [0, -0.02, 0], [0, -0.2, 0], 1.12),
  // Daruma : sept chutes, huit relevés
  'revoir-10': () => [
    mesh(blob([0.72, 0.74, 0.62], 2.2, (x, y) => 1 - 0.12 * step(0.2, 1, y)), plastic(RED)),
    mesh(blob([0.47, 0.36, 0.2], 2.4), plastic('#F7DDBB'), [0, 0.18, 0.48]),
    ...[-1, 1].flatMap(s => [
      mesh(blob([0.15, 0.15, 0.06]), plastic(WHITE), [s * 0.19, 0.2, 0.66]),
      mesh(ball(0.06), plastic(INK), [s * 0.18, 0.19, 0.7]),
      mesh(blob([0.17, 0.05, 0.05]), plastic(INK), [s * 0.2, 0.4, 0.62], [0, 0, -s * 0.3]),
      mesh(tube([[s * 0.24, -0.26, 0.6], [s * 0.4, -0.4, 0.5], [s * 0.26, -0.54, 0.46]], 0.035), plastic(GOLD)),
    ]),
    mesh(tube([[-0.1, 0, 0.68], [0, -0.03, 0.69], [0.1, 0, 0.68]], 0.024), plastic(INK)),
    mesh(tube([[0, -0.24, 0.63], [0, -0.44, 0.57], [0, -0.6, 0.46]], 0.035), plastic(GOLD)),
  ],
  'devine-1': glass,
  // Un œil grand ouvert
  'devine-10': () => [
    mesh(blob([0.84, 0.54, 0.24], 1.6), plastic(WHITE)),
    mesh(blob([0.36, 0.36, 0.1]), plastic('#2F7FC4'), [0, 0, 0.2]),
    mesh(blob([0.19, 0.19, 0.07]), plastic(INK), [0, 0, 0.29]),
    mesh(ball(0.07), new THREE.MeshBasicMaterial({ color: '#FFFFFF' }), [0.11, 0.12, 0.33]),
    mesh(tube([[-0.86, 0.02, 0.05], [-0.46, 0.44, 0.13], [0, 0.57, 0.16], [0.46, 0.44, 0.13], [0.86, 0.02, 0.05]], 0.07), plastic(INK)),
    ...[-0.5, 0, 0.5].map(x => mesh(new THREE.CapsuleGeometry(0.05, 0.14, 8, 16), plastic(INK), [x * 1.25, 0.68 - Math.abs(x) * 0.36, 0.12], [0, 0, -x * 1.1])),
  ],
  // Rouleau de parchemin
  'devine-30': () => place([
    mesh(box(0.86, 0.98, 0.05, 0.024), cloth('#F5E6C4')),
    ...[-1, 1].flatMap(s => [
      rod(0.13, 0.98, cloth('#E9D3A2'), [0, s * 0.54, 0.05], [0, 0, HALF]),
      ...[-1, 1].map(t => mesh(new THREE.CapsuleGeometry(0.08, 0.08, 8, 20), plastic(RED), [t * 0.57, s * 0.54, 0.05], [0, 0, HALF])),
    ]),
    ...[0.24, 0.02, -0.2].map((y, i) => mesh(box(i === 2 ? 0.34 : 0.58, 0.075, 0.03, 0.014), plastic(INK), [i === 2 ? -0.12 : 0, y, 0.04])),
  ], [0, 0, 0], [0, -0.3, 0.12]),
  // Dojo
  'theme-culture': () => place([
    mesh(box(1.12, 0.56, 0.8, 0.04), plastic('#F3E6CB'), [0, -0.28, 0]),
    mesh(box(1.34, 0.12, 1, 0.05), plastic(WOOD), [0, -0.6, 0]),
    ...[-0.5, -0.17, 0.17, 0.5].map(x => rod(0.045, 0.6, plastic('#7A3A1A'), [x, -0.28, 0.42])),
    mesh(new THREE.CylinderGeometry(0.42, 1.12, 0.46, 4), plastic('#33405F'), [0, 0.22, 0], [0, Math.PI / 4, 0], [1, 1, 0.8]),
    mesh(new THREE.CylinderGeometry(0.02, 0.62, 0.34, 4), plastic('#3E4D72'), [0, 0.56, 0], [0, Math.PI / 4, 0], [1, 1, 0.8]),
    mesh(ball(0.08), metal(GOLD), [0, 0.76, 0]),
  ], [0, -0.06, 0], [0.12, -0.5, 0]),
  // Pagode
  'theme-histoire': () => place([0, 1, 2].flatMap(i => {
    const w = 1 - i * 0.24
    const y = -0.62 + i * 0.46
    return [
      mesh(box(0.62 * w, 0.34, 0.62 * w, 0.03), plastic('#F3E6CB'), [0, y, 0]),
      mesh(new THREE.CylinderGeometry(0.34 * w, 0.84 * w, 0.22, 4), plastic(RED), [0, y + 0.24, 0], [0, Math.PI / 4, 0]),
    ]
  }).concat(rod(0.035, 0.42, metal(GOLD), [0, 0.76, 0]), mesh(ball(0.07), metal(GOLD), [0, 0.96, 0])), [0, -0.1, 0], [0.1, 0.5, 0]),
  // Pinceau et trait d'encre
  'theme-japonais': () => [
    mesh(tube([[-0.62, -0.28, 0], [-0.3, -0.62, 0], [0.2, -0.58, 0], [0.5, -0.28, 0]], 0.09), plastic(INK)),
    place([
      rod(0.09, 1.0, plastic(WOOD), [0, 0.34, 0]),
      rod(0.12, 0.16, metal(GOLD), [0, -0.2, 0]),
      mesh(blob([0.15, 0.32, 0.15], 2, (x, y) => 1 - 0.55 * step(0, -1, y)), plastic(INK), [0, -0.46, 0]),
      mesh(ball(0.1), plastic(RED), [0, 0.88, 0]),
    ], [0.12, 0.1, 0.25], [0, 0, -0.5]),
  ],
  // Drapeaux d'arbitre
  'theme-arbitrage': () => [flag('#2F6FE0', -1), flag(WHITE, 1)],
  // Ceintures roulées
  'theme-grades': () => [['#FFC81F', -0.44, -0.34], ['#1E9A5C', 0.44, -0.34], ['#2B68E8', 0, 0.36]].map(([color, x, y]) => {
    const m = cloth(color)
    return group(
      [0.4, 0.25].map(r => ring(r, 0.075, m, [x, y, 0], [0, 0, 0], [1, 1, 2.6])),
      mesh(blob([0.12, 0.12, 0.2]), m, [x, y, 0]),
      mesh(box(0.42, 0.13, 0.36, 0.05), m, [x + 0.3, y - 0.4, 0]),
    )
  }),
  // Branche de cerisier
  'theme-code-moral': () => [
    mesh(tube([[-0.8, -0.62, 0], [-0.34, -0.3, 0.02], [0.1, -0.12, 0], [0.42, 0.26, 0], [0.72, 0.72, 0]], 0.075), plastic('#6B3B1E')),
    mesh(tube([[0.1, -0.12, 0], [-0.1, 0.24, 0], [-0.24, 0.56, 0]], 0.05), plastic('#6B3B1E')),
    ...[[-0.3, 0.52, 0.5], [0.46, 0.2, 0.62], [-0.32, -0.32, 0.56], [0.68, 0.72, 0.34]].map(([x, y, s]) => place(flower(PINK, s), [x, y, 0.16])),
    mesh(blob([0.12, 0.2, 0.05]), plastic('#4FA35A'), [0.18, -0.4, 0.05], [0, 0, 0.9]),
  ],
  // Podium
  'theme-champions': () => place([
    mesh(box(0.56, 0.86, 0.6, 0.06), plastic(GOLD), [0, -0.2, 0]),
    mesh(box(0.56, 0.58, 0.6, 0.06), plastic('#C9CDD6'), [-0.56, -0.34, 0]),
    mesh(box(0.56, 0.4, 0.6, 0.06), plastic('#C47A3E'), [0.56, -0.43, 0]),
    place(cup(), [0, 0.52, 0], [0, 0.2, 0], 0.5),
    mesh(starGeometry(0.17), plastic(WHITE), [0, -0.12, 0.3]),
  ], [0, -0.04, 0], [0.1, -0.35, 0]),
}
export const BADGE_IDS = Object.keys(OBJECTS)

const THEME_COLORS = {
  culture: '#E8B5A8', histoire: '#E9C79C', japonais: '#CDB4EE', arbitrage: '#A9C9EE', grades: '#C3DCA4', 'code-moral': '#F6CBDA', champions: '#2E3E7A',
}
/** Cadre de bronze, d'argent ou d'or selon la difficulté ; les thèmes ont leur couleur. */
const FRAMES = {
  bronze: { rim: '#C47A3E', field: '#F3D9BF', relief: '#E0A070' },
  silver: { rim: '#C3CAD6', field: '#D5E4F4', relief: '#EEF2F7' },
  gold: { rim: '#F0AE2E', field: '#27356E', relief: '#FFD36B' },
}
export function renderBadge(id) {
  const theme = id.startsWith('theme-') && THEME_COLORS[id.slice(6)]
  const { rim, field } = theme ? { rim: '#F0AE2E', field: theme } : FRAMES[badgeTier(id)]
  const frame = group(
    mesh(new THREE.CylinderGeometry(1.12, 1.12, 0.16, 96), plastic(field, { roughness: 0.7, clearcoat: 0.1 }), [0, 0, -1.05], [HALF, 0, 0]),
    ring(1.13, 0.12, metal(rim), [0, 0, -0.98]),
  )
  return renderObject(group(frame, place(OBJECTS[id](), [0, 0.02, 0], [0, 0, 0], 0.98)), 224)
}

/** Revers des badges d'un métal : un torii frappé dans la pièce, vu quand elle tourne. */
export const TIER_IDS = Object.keys(FRAMES)
export function renderReverse(tier) {
  const { rim, relief } = FRAMES[tier]
  const m = plastic(relief, { roughness: 0.35 })
  const torii = group(
    ...[-1, 1].map(s => mesh(box(0.17, 1.16, 0.14, 0.05), m, [s * 0.4, -0.2, 0], [0, 0, s * 0.05])),
    mesh(box(1.22, 0.13, 0.14, 0.05), m, [0, 0.12, 0]),
    mesh(box(0.15, 0.3, 0.12, 0.04), m, [0, 0.3, 0]),
    slab([[-0.84, 0.62], [-0.4, 0.5], [0, 0.47], [0.4, 0.5], [0.84, 0.62], [0.74, 0.38], [0.4, 0.31], [0, 0.29], [-0.4, 0.31], [-0.74, 0.38]], 0.1, m, [0, 0.05, 0]),
  )
  return renderObject(group(
    mesh(new THREE.CylinderGeometry(1.12, 1.12, 0.16, 96), plastic(rim, { roughness: 0.5 }), [0, 0, -1.05], [HALF, 0, 0]),
    ring(1.13, 0.12, metal(rim), [0, 0, -0.98]),
    place(torii, [0, -0.02, -0.92], [0, 0, 0], 0.98),
  ), 224)
}

/** Médaille d'or d'une partie sans faute, sans son ruban. */
export const renderMedal = () => renderObject(place(medal(), [0, 0, 0], [0, 0, 0], 2.1), 160)
