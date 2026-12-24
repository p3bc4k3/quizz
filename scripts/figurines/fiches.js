// Illustrations des fiches de révision, nommées comme dans src/data/revisionCards.ts.
import * as THREE from 'three'
import { GOLD, group, INK, OBJECTS, place, RED, ring, rod, slab, WHITE, WOOD } from './badges.js'
import { ball, blob, box, cloth, mesh, metal, plastic, renderObject, renderPose, tube } from './scene.js'

const HALF = Math.PI / 2

/** Chronomètre ; le temps écoulé est en couleur. */
const watch = (rim, hand) => place([
  mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.2, 72), metal(rim), [0, 0, 0], [HALF, 0, 0]),
  ring(0.7, 0.1, metal(rim), [0, 0, 0.08]),
  mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.04, 72), plastic(WHITE), [0, 0, 0.1], [HALF, 0, 0]),
  ...Array.from({ length: 12 }, (_, i) => {
    const a = (i / 12) * Math.PI * 2
    return mesh(box(0.05, i % 3 ? 0.08 : 0.15, 0.03, 0.01), plastic(INK), [Math.sin(a) * 0.5, Math.cos(a) * 0.5, 0.13], [0, 0, -a])
  }),
  mesh(box(0.07, 0.46, 0.04, 0.018), plastic(hand), [0.14, 0.16, 0.16], [0, 0, -0.72]),
  mesh(ball(0.08), plastic(hand), [0, 0, 0.16]),
  rod(0.1, 0.2, metal(rim), [0, 0.86, 0]),
  mesh(box(0.34, 0.14, 0.2, 0.06), metal(rim), [0, 1, 0]),
  rod(0.07, 0.16, metal(rim), [0.56, 0.62, 0], [0, 0, -0.75]),
], [0, -0.1, 0], [0, -0.3, 0], 0.98)

/** Carton tenu en l'air. */
const card = color => place([
  mesh(box(0.86, 1.24, 0.08, 0.038), plastic(color)),
  mesh(box(0.62, 0.07, 0.03, 0.012), plastic(WHITE, { transparent: true, opacity: 0.55 }), [0, 0.42, 0.05]),
], [0, 0, 0], [0.05, -0.45, -0.16], 1.25)

const NEW_OBJECTS = {
  // Branche qui plie sous la neige
  neige: () => [
    mesh(tube([[-0.95, -0.35, 0], [-0.5, 0.2, 0], [0, 0.4, 0], [0.5, 0.18, 0], [0.86, -0.42, 0]], 0.085), plastic('#6B3B1E')),
    mesh(tube([[-0.36, 0.28, 0], [-0.3, 0.6, 0.05], [-0.12, 0.84, 0.05]], 0.05), plastic('#6B3B1E')),
    ...[[-0.42, 0.36, 0.26], [-0.04, 0.53, 0.32], [0.36, 0.4, 0.28], [0.68, 0.08, 0.2]].map(([x, y, r]) =>
      mesh(blob([r, r * 0.56, r * 0.8], 2.2), plastic('#FFFFFF', { roughness: 0.8, clearcoat: 0.1 }), [x, y, 0.04], [0, 0, -x * 0.7])),
    ...[[0.72, -0.72, 0.1], [0.98, -0.88, 0.07], [0.5, -0.9, 0.06], [-0.2, -0.3, 0.06], [0.2, -0.5, 0.07], [-0.6, -0.7, 0.06]].map(([x, y, r]) =>
      mesh(ball(r), plastic('#FFFFFF', { roughness: 0.8 }), [x, y, 0.1])),
    ...[[-0.72, -0.2, 0.5], [0.78, -0.5, -0.4]].map(([x, y, turn]) => mesh(blob([0.09, 0.2, 0.04]), plastic('#4FA35A'), [x, y, 0.06], [0, 0, turn])),
  ],
  // Drapeau français
  france: () => place([
    rod(0.055, 2, plastic(WOOD), [-0.82, -0.05, 0]),
    mesh(ball(0.1), metal(GOLD), [-0.82, 0.98, 0]),
    ...['#2744A0', WHITE, '#E0322B'].map((color, i) => mesh(box(0.54, 1, 0.09, 0.03), cloth(color), [-0.5 + i * 0.52, 0.36 - i * 0.03, Math.sin(i * 1.6) * 0.1], [0, 0.25 - i * 0.25, 0])),
  ], [0, 0, 0], [0, -0.2, -0.08], 0.96),
  // Globe terrestre
  globe: () => [
    mesh(ball(0.72), plastic('#3E8FE0'), [0, 0.12, 0]),
    ...[[-0.35, 0.42, 0.44, 0.3, 0.2], [-0.2, -0.12, 0.6, 0.18, 0.26], [0.34, 0.34, 0.52, 0.26, 0.24], [0.38, -0.12, 0.54, 0.16, 0.24]].map(([x, y, z, rx, ry]) =>
      mesh(blob([rx, ry, 0.12], 2, (a, b) => 1 + 0.14 * Math.sin(a * 5 + b * 4)), plastic('#5DB85C'), [x, y + 0.12, z], [-y * 1.2, x * 1.4, 0])),
    mesh(new THREE.TorusGeometry(0.86, 0.045, 16, 64, Math.PI), metal(GOLD), [0, 0.12, 0], [0, 0, -HALF + 0.35]),
    rod(0.06, 0.24, metal(GOLD), [0, -0.8, 0]),
    mesh(new THREE.CylinderGeometry(0.3, 0.42, 0.12, 48), plastic(WOOD), [0, -0.92, 0]),
  ],
  // Veste de judogi et sa ceinture
  judogi: () => [
    mesh(blob([0.6, 0.76, 0.26], 3.4), cloth(WHITE), [0, -0.1, 0]),
    ...[-1, 1].flatMap(s => [
      mesh(new THREE.CapsuleGeometry(0.21, 0.5, 14, 32), cloth(WHITE), [s * 0.74, 0.26, 0], [0, 0, s * 0.85]),
      mesh(tube([[s * 0.26, 0.64, 0.2], [s * 0.1, 0.2, 0.29], [-s * 0.16, -0.3, 0.3]], 0.075), cloth('#E4E1DA')),
      mesh(box(0.14, 0.46, 0.08, 0.035), cloth(INK), [s * 0.14, -0.6, 0.33], [0, 0, s * 0.4]),
    ]),
    mesh(blob([0.64, 0.12, 0.31], 3), cloth(INK), [0, -0.36, 0]),
    mesh(box(0.24, 0.2, 0.16, 0.07), cloth(INK), [0, -0.36, 0.33]),
  ],
  // Sandales, laissées au bord du tatami
  zori: () => place([-1, 1].flatMap(s => [
    mesh(blob([0.36, 0.13, 0.78], 2.6), plastic('#D9B36A', { roughness: 0.8 }), [s * 0.44, 0, 0], [0, s * -0.08, 0]),
    ...[-1, 1].map(t => mesh(tube([[s * 0.44, 0.1, 0.42], [s * 0.44 + t * 0.14, 0.3, 0.16], [s * 0.44 + t * 0.32, 0.08, -0.16]], 0.055), cloth(RED))),
  ]), [0, 0, 0], [0.85, -0.3, 0], 1.05),
  // Savon et bulles
  savon: () => [
    mesh(blob([0.66, 0.28, 0.42], 3.2), plastic('#8FD3B6'), [-0.05, -0.42, 0], [0.35, -0.25, 0]),
    ...[[-0.42, 0.1, 0.24], [0.1, 0.3, 0.34], [0.54, -0.02, 0.2], [-0.2, 0.66, 0.15], [0.56, 0.6, 0.13]].flatMap(([x, y, r]) => [
      mesh(ball(r), plastic('#A9DCFF', { roughness: 0.05, emissive: '#4C8FC0', emissiveIntensity: 0.35 }), [x, y, 0.1]),
      mesh(ball(r * 0.2), new THREE.MeshBasicMaterial({ color: '#FFFFFF' }), [x - r * 0.4, y + r * 0.4, 0.1 + r * 0.8]),
    ]),
  ],
  // Pierres en équilibre
  galets: () => [[0.72, 0.24, -0.68, '#6E7686'], [0.54, 0.2, -0.27, '#A7AEBB'], [0.4, 0.17, 0.08, '#7F8797'], [0.26, 0.14, 0.37, '#C9CED8']]
    .map(([r, h, y, color], i) => mesh(blob([r, h, r * 0.8], 2.3), plastic(color), [[0, 0.06, -0.05, 0.03][i], y, 0], [0, 0, [0, 0.05, -0.06, 0.05][i]]))
    .concat(place(OBJECTS['suite-5'](), [0.03, 0.68, 0.05], [-0.5, 0, 0], 0.4)),
  coeur: () => place(slab([[0, -0.78], [-0.52, -0.3], [-0.8, 0.16], [-0.66, 0.56], [-0.3, 0.64], [0, 0.36], [0.3, 0.64], [0.66, 0.56], [0.8, 0.16], [0.52, -0.3]], 0.3, plastic('#E5484D')), [0, 0.04, -0.1], [0, -0.35, 0]),
  'chrono-or': () => watch(GOLD, RED),
  carton: () => card(RED),
  // Panneau d'interdiction
  interdit: () => place([
    mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.12, 72), plastic(WHITE), [0, 0, 0], [HALF, 0, 0]),
    ring(0.7, 0.14, plastic(RED), [0, 0, 0.04]),
    mesh(box(1.3, 0.24, 0.16, 0.07), plastic(RED), [0, 0, 0.08], [0, 0, -HALF / 2]),
  ], [0, 0, 0], [0, -0.35, 0]),
}
/** Objets des badges repris sans leur cadre. */
const FROM_BADGES = {
  dojo: 'theme-culture', pagode: 'theme-histoire', rouleau: 'devine-30', medaille: 'parfait-1', coupe: 'parfait-10', podium: 'theme-champions',
  ceintures: 'theme-grades', flamme: 'jours-7', casque: 'suite-20', daruma: 'revoir-10', torii: 'partie-100', cerisier: 'theme-code-moral',
  tatamis: 'partie-25', pinceau: 'theme-japonais', drapeaux: 'theme-arbitrage', fuji: 'jours-30',
}
const POSES = {
  salut: ['judoka', 'white', 'rei'],
  ippon: ['arbitre', 'white', 'ippon'], 'waza-ari': ['arbitre', 'white', 'wazaari'],
  osaekomi: ['arbitre', 'white', 'osaekomi'], shido: ['arbitre', 'white', 'shido'],
}

export const ART_IDS = [...Object.keys(NEW_OBJECTS), ...Object.keys(FROM_BADGES), ...Object.keys(POSES)]
export function renderArt(id) {
  if (POSES[id]) return renderPose(...POSES[id])
  return renderObject(group((NEW_OBJECTS[id] ?? OBJECTS[FROM_BADGES[id]])()), 320, { distance: 6.6 })
}
