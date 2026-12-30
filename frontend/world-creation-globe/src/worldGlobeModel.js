// Copyright (c) 2026 HONGYUN
// SPDX-License-Identifier: Apache-2.0
//
// Fixed square-landscape data for WorldCreationGlobe. This module is framework
// independent: it uses neither Vue nor Three.js.

// Reserve the same first four milestones for both tiers. The remaining nodes
// fill the detail range at different rates, converging on the same landscape.
export const LANDSCAPE = 29

/** Initialization-step codes that add detail to the fixed landscape. */
export const DETAIL_STEP_CODES = Object.freeze([
  'worldview',
  'locations',
  'cast',
  'characters',
  'npcs',
  'relations',
  'family',
  'world_map',
  'world_time',
  'macro',
  'knowledge'
])

/**
 * Derive a detail level and display percentage from workflow-like job nodes.
 * Only the latest status per `nodeId` counts, and only `succeeded` advances it.
 *
 * @param {Array<{nodeId?: string, status?: string}>} nodes
 * @param {number} expected expected node count; the unique node count wins if larger
 * @param {boolean} finished force the completed result
 * @param {{activationNodeId?: string | null}} options
 *   `activationNodeId` defaults to `'c0_charter'`; pass `null` to activate on any success
 */
export function draftProgress(nodes = [], expected = 0, finished = false, options = {}) {
  const latest = new Map(
    (Array.isArray(nodes) ? nodes : [])
      .filter((node) => node?.nodeId)
      .map((node) => [node.nodeId, node.status])
  )
  const total = Math.max(expected, latest.size)
  const done = [...latest.values()].filter((s) => s === 'succeeded').length
  const percent = finished ? 100 : total ? Math.min(99, Math.floor((done * 100) / total)) : 0
  const detail =
    done <= 4 ? done : 4 + Math.floor(((done - 4) * (LANDSCAPE - 4)) / (total - 4))
  const activationNodeId =
    options.activationNodeId === undefined ? 'c0_charter' : options.activationNodeId
  const activated = activationNodeId === null ? done > 0 : latest.get(activationNodeId) === 'succeeded'
  const level = finished ? LANDSCAPE : activated ? detail : 0
  return { done, total, percent, level }
}

// Use a common elevation scale on the plateau and all four faces. Equal
// heights across the fold meet in a square corner, including shallow water.
const river = [-1, -1, 0, 0, 2 / 3, 2 / 3, 0, 0, -1, -1, -1, 0, 0, 1]
const size = river.length * 3
const cell = 14 / size
const center = (i) => (i + 0.5) * cell - 7
const water = 0x217fc1
// Deep ocean, open water, shallows, lagoon, sand, meadow, grass, grove,
// forest, rock, snow, polar ice and river, in the same order as colors.
const relief = [0.01, 0, 0.04, 0.08, 0.15, 0.31, 0.54, 0.54, 0.73, 0.96, 1.19, 0.18, 0.07]
const colors = [
  0x1964ac,
  water,
  0x209bc9,
  0x47c8d1,
  0xf5cf89,
  0x9cd06a,
  0x76c566,
  0x51ad6c,
  0x30875f,
  0x7b9699,
  0xf3fcff,
  0xe6f7ff,
  0x42cedd
]
const dry = [0xe2bf6d, 0xcda752, 0xc18245, 0xad6640, 0xe2a268]
const stone = 0x8499a4
const snow = 0xf4fcff
const bark = 0x905946
const sand = 0xffd794
const flow = 12
const villageHeight = 7 + relief[6]

function channel(i) {
  const n = Math.floor(i / 3)
  const adjacent = river[n + (i % 3) - 1] ?? river[n]
  return Math.round(river[n] * 2 + adjacent) * cell
}

// Group neighbouring cells into one box before uploading the instances.
function mergeBands(sample, emit) {
  let start = 0
  let band = sample(0)
  for (let i = 1; i <= size; i++) {
    const next = i < size ? sample(i) : -1
    if (next === band) continue
    if (band !== 1) emit(((start + i) * cell) / 2 - 7, (i - start) * cell, band, i === size)
    start = i
    band = next
  }
}

function terrain(box, level) {
  const color = (band) => {
    if (level < 3 && band < 4) return 0xb6cbd7
    if (level < 4 && band >= 4 && band !== flow) return 0xd5e2e4
    return colors[band]
  }
  const top = []
  for (let j = 0; j < size; j++) {
    const z = center(j)
    const bank = channel(j)
    const row = []
    top.push(row)
    for (let i = 0; i < size; i++) {
      const x = center(i)
      const distance = Math.abs(x - bank)
      const rim = Math.max(Math.abs(x), Math.abs(z))
      const corner = Math.min(Math.abs(x), Math.abs(z))
      const slope = Math.sin(1.4 * x + z * 0.65) + Math.cos(0.8 * z - 0.5 * x)
      const coast = 6.97 - rim - 0.54 * Math.max(0, corner - 4.1) + 0.46 * slope
      const roughness = Math.sin(x * 3.7 - z * 2) * Math.cos(z * 3 + 1.1 * x)
      const foothill = Math.hypot(x + 4.35, z + 4.95)
      let band = slope + roughness * 0.52 > 0.62 ? 7 : 6
      if (rim > 5.6) band = Math.min(band, Math.max(1, Math.floor(6 + 3 * coast + roughness)))
      if (level >= 12 && foothill < 2.82 && band >= 5)
        band = Math.min(10, Math.max(band, Math.round(9.62 - foothill * 0.95 + slope * 0.41 + roughness * 0.73)))
      if (level >= 14 && band === 6 && rim > 5.4 && roughness > 0.64) band = 5
      if (distance < 0.89) band = level >= 3 ? flow : 1
      else if (distance < 1.13) band = 5
      row.push(band)
    }
    mergeBands(
      (i) => row[i],
      (x, w, band) => {
        const h = relief[band]
        box(x, 7 + h / 2, z, w, h, cell, color(band))
      }
    )
    if (level >= 9 && j % 3 === 1) {
      box(bank + Math.sin(j) * 0.42, 7.08, z, 0.46, 0.03, 0.12, 0xbffaff)
      if (Math.abs(z) <= 5.5) {
        const sign = j % 6 === 1 ? -1 : 1
        box(bank + sign * 1.05, 7.38, z, 0.14, 0.29, 0.13, 0x448655)
        box(bank + sign * 1.2, 7.46, z, 0.12, 0.43, 0.15, 0x75ac39)
      }
    }
  }

  // Walk the perimeter clockwise. Reuse the actual boundary samples, so a
  // river, ridge or inlet on the upper face continues around the corner.
  const last = size - 1
  const edges = [top[last], top.map((row) => row[last]).reverse(), [...top[0]].reverse(), top.map((row) => row[0])]
  for (const [face, edge] of edges.entries()) {
    const dir = face < 2 ? 1 : -1
    const side = (u, v, w, h, depth, tint) => {
      const r = dir * (7 + depth / 2)
      if (face % 2 === 0) box(dir * u, v, r, w, h, depth, tint)
      else box(r, v, -dir * u, depth, h, w, tint)
    }
    for (let i = 0; i < size; i++) {
      const u = center(i)
      const a = ((face + (i + 0.5) / size) * Math.PI) / 2
      const ice = 3 + Math.round(Math.cos(13 * a) + 0.8 * Math.sin(27 * a))
      const lip = edge[i]
      const drop = 1.85 + 1.45 * Math.sin(9 * a) + 0.68 * Math.cos(17 * a)
      const riverDistance = face % 2 ? Infinity : Math.abs(u - dir * channel(face === 0 ? last : 0))
      const fall = 2.14 + 0.4 * Math.cos(u * 3.7)
      const sample = (j) => {
        if (j === last) return lip
        if (level >= 6 && j < ice) return 11
        const v = center(j)
        const t = 7 - v
        const ridge = Math.cos(5 * a + v * 0.4) + 0.66 * Math.sin(9 * a - v * 0.57)
        const noise = 0.24 * Math.cos(19 * a + v * 1.1) + 0.13 * Math.sin(37 * a - v * 2.1)
        const altitude = 1.32 + ridge + noise - 0.112 * (v - 1.65 * Math.cos(4 * a)) ** 2
        const base = 3 + altitude * 2.23
        const weight = Math.min(1, t / 2.2)
        const cliff = 5 + (drop - t) * 2.4 + 2.4 * noise
        if (lip === flow && t <= fall) return flow
        const inland = lip === flow ? 3 : lip
        const hill = inland + (Math.max(cliff, base) - inland) * weight
        const estuary = 1.7 + Math.abs(t - 2.8) * 1.72 + riverDistance * 1.31 + noise
        let band = Math.round(Math.min(hill, estuary))
        if (lip === flow && t < fall + 0.6) band = 3
        if (level < 3 && band < 4) return 1
        return Math.max(level < 8 ? 1 : 0, Math.min(Math.max(6, level), 10, band))
      }
      mergeBands(sample, (v, h, band, meetsTop) => {
        const fold = meetsTop ? relief[lip] : 0
        const arid = face === 1 && v < 1.8 && !fold && band >= 6 && band <= 10 && level >= 4
        side(u, v + fold / 2, cell, h + fold, relief[band], arid ? dry[band - 6] : color(band))
      })
      if (level >= 5 && lip === flow) {
        side(u, 7 - fall / 2, cell, fall, 0.1, i % 3 ? 0x54d9e6 : 0xa3f7ff)
        side(u, 7 - fall, cell, 0.18, 0.19, 0xe2fbff)
      }
      if (level >= 7 && i % 7 === 1 && sample(9) < 3) side(u, center(9), 0.72, 0.12, 0.06, 0x91e9ff)
    }
    if (level >= 11) side(-3, -4.65, 1.24, 0.2, 0.09, 0x62cde9)
  }
}

// Local coordinates: Y is up, the ocean cube spans [-7,7] on each axis.
// The renderer consumes only boxes. A map adapter can supply the same data.
/**
 * Build the immutable block list for the fixed square globe.
 *
 * @param {number} level detail level, clamped to 0–29
 * @param {string[]} steps completed detail-step codes; duplicates do not add blocks twice
 * @returns {Array<{x:number,y:number,z:number,w:number,h:number,d:number,color:number,wind?:1}>}
 */
export function globeBlocks(level = LANDSCAPE, steps = []) {
  return landscapeBlocks(level, steps, true)
}

// Keep the public static snapshot unchanged. Animated people use a separate mesh.
export function landscapeBlocks(level, steps, includePeople = false) {
  level = Math.max(0, Math.min(LANDSCAPE, Math.round(Number(level) || 0)))
  const blocks = []
  const add = (x, y, z, w, h, d, color) => blocks.push({ x, y, z, w, h, d, color })
  if (!level) return blocks
  add(0, 0, 0, 14, 14, 14, level < 3 ? 0xb6cbd7 : water)
  if (level === 1) return blocks

  const done = new Set(Array.isArray(steps) ? steps : [])
  terrain(add, level)
  // Seat the village on the same grass elevation as the coast.
  const scale = 0.91
  const box = (x, y, z, w, h, d, color) =>
    add(x * scale, villageHeight + (y - 8.03) * scale, z * scale, w * scale, h * scale, d * scale, color)

  const peak = (x, z, h) => {
    box(x, 8.5, z, 3, 1, 3, 0x529e78)
    box(x, 9 + h / 2, z, 2, h, 2, stone)
    for (const dir of [-1, 1]) {
      box(x + dir * 1.1, 9 + h * 0.25, z, 0.54, h * 0.5, 1.6, 0x657a86)
      box(x + dir * 0.5, 8.57, z + dir * 1.44, 1.4, 1.18, 1, 0x68b165)
      box(x + dir * 0.6, 8.38, z + dir * 1.95, 1.16, 0.76, 0.58, 0x8bc965)
      box(x + dir * 0.52, 8.94 + h, z + 0.58, 0.84, 0.51, 0.96, snow)
    }
    box(x, 9 + h, z, 1.5, 0.7, 1.5, snow)
    box(x, 9.6 + h, z, 0.9, 0.6, 0.9, snow)
  }
  if (level >= 12) peak(-4.5, -3.5, 1.65)
  if (level >= 13) {
    peak(-2.35, -4.5, 2.7)
    for (const [x, z, height] of [
      [-5.4, -4.9, 0.95],
      [-4.1, -5.6, 1.37],
      [-3.32, -3.5, 1.82],
      [-2.02, -2.86, 1.16]
    ]) {
      box(x, 8 + height / 2, z, 1.1, height, 1.15, 0x61897e)
      box(x, 8 + height, z, 0.83, 0.34, 0.9, 0x96afb6)
      box(x - 0.17, 8.2 + height, z, 0.46, 0.18, 0.56, snow)
    }
  }
  const pine = (x, z, s = 1) => {
    box(x, 8 + s * 0.5, z, 0.34, s, 0.34, bark)
    box(x, 8 + s * 1.12, z, 1.32 * s, 1.15 * s, 1.32 * s, 0x117d62)
    box(x, 8 + s * 1.93, z, 0.86 * s, 0.9 * s, 0.86 * s, 0x22a673)
    box(x, 8 + s * 2.49, z, 0.48 * s, 0.59 * s, 0.48 * s, 0x66c563)
  }
  const grove = [
    [-5, -1],
    [-3, -1],
    [5, 1],
    [4, -5],
    [-5, 4],
    [3, 5],
    [5, -3],
    [-4, 5]
  ]
  grove.forEach(([x, z], i) => {
    if (level < 14 + i) return
    if (i === 2 || i === 4) {
      box(x, 8.66, z, 0.34, 1.32, 0.34, bark)
      box(x, 9.5, z, 1.25, 1.18, 1.31, 0xf79b39)
      box(x + 0.29, 10.13, z, 0.97, 0.68, 1, 0xffc344)
    } else pine(x, z, i % 2 ? 0.81 : 1.08)
    for (let j = 0; j < 3; j++) {
      box(x - 0.64 + j * 0.3, 8.12, z + 0.56 + (j % 2) * 0.17, 0.18, 0.21, 0.18, j ? snow : 0xffb63a)
    }
  })
  const house = (x, z, roof) => {
    box(x, 8.78, z, 2, 1.55, 1.8, 0xffedc7)
    box(x, 9.66, z, 2.5, 0.48, 2.3, roof)
    box(x, 10.06, z, 1.55, 0.48, 2.3, roof)
    box(x, 10.46, z, 0.76, 0.4, 2.3, roof)
    const trim = roof === 0x40567b || roof === 0x3878ac ? 0x6698b8 : 0xff9255
    box(x, 10.7, z, 0.29, 0.14, 2.45, trim)
    box(x, 9.39, z, 2.28, 0.18, 2.13, bark)
    box(x, 8.08, z + 1.05, 0.83, 0.16, 0.34, stone)
    for (const end of [-1, 1]) {
      box(x + end * 0.94, 8.73, z + 0.89, 0.14, 1.34, 0.16, bark)
      for (let tile = 0; tile < 4; tile++) {
        box(x + end * 0.55, 10.31, z - 0.85 + tile * 0.55, 0.28, 0.06, 0.16, trim)
      }
    }
    box(x, 8.57, z + 0.92, 0.54, 1.1, 0.1, bark)
    box(x - 0.62, 10.24, z - 0.51, 0.29, 1.15, 0.36, bark)
    box(x - 0.62, 10.84, z - 0.51, 0.38, 0.19, 0.44, stone)
    for (const dx of [-1, 1]) {
      box(x + dx, 8.9, z, 0.12, 0.67, 0.85, 0x366081)
      box(x + dx * 1.05, 8.9, z, 0.1, 0.48, 0.61, 0xffcf5a)
      box(x + dx * 0.62, 8.9, z + 0.92, 0.31, 0.43, 0.1, 0x43637b)
    }
  }
  if (level >= 22) house(3, -2, 0xec6647)
  if (level >= 23) house(-4.36, 2, 0xe66a43)
  if (level >= 24) box(-1, 8.1, 2, 4, 0.3, 1.3, bark)
  if (level >= 25) {
    for (const z of [1.38, 2.62]) {
      for (const x of [-2, -1, 0]) box(x, 8.38, z, 0.21, 0.75, 0.21, bark)
      box(-1, 8.72, z, 2.5, 0.16, 0.18, sand)
    }
    for (let i = 0; i < 9; i++) box(-2.6 + i * 0.4, 8.25, 2, 0.33, 0.12, 1.05, 0xdf9655)
  }
  if (level >= 26) box(2.4, 8.05, 2, 3, 0.12, 1.1, sand)
  if (level >= 27) {
    box(2, 8.05, 0.45, 1, 0.12, 2, sand)
    for (let j = 0; j < 7; j++) {
      box(1.18 + j * 0.4, 8.12, 1.82 + (j % 2) * 0.28, 0.31, 0.05, 0.29, 0xeab675)
      box(1.86 + (j % 2) * 0.32, 8.12, -0.36 + j * 0.31, 0.32, 0.05, 0.21, 0xffe3ad)
    }
    for (let j = 0; j < 4; j++) box(-3.7 + 0.48 * j, 8.08, 3.48 - j * 0.39, 0.51, 0.09, 0.42, sand)
  }
  if (level >= 28) {
    pine(5.75, 3, 0.77)
    // Narrow terraces above the sheltered bank.
    for (let i = 0; i < 3; i++) {
      const y = 8.12 + i * 0.11
      box(-3.6, y, 5.7 + i * 0.42, 2.55, 0.38, 0.42, 0xc69649)
      for (let j = 0; j < 6; j++) {
        box(-4.62 + j * 0.4, y + 0.2, 5.7 + i * 0.42, 0.34, 0.35, 0.36, i % 2 ? 0xffbf3f : 0xffdd68)
      }
    }
  }
  if (level >= 29) {
    pine(-6, -3, 0.92)
    pine(5.6, 5.34, 0.71)
    pine(-6.51, 3.92, 0.63)
    pine(3.8, -6.53, 0.59)
    pine(-5.2, -5.76, 0.65)
    pine(4.83, -4.4, 0.68)
    pine(4.34, 5.47, 0.62)
    for (const [x, z] of [
      [-6.18, 2.8],
      [-5.66, -0.27],
      [4.84, -5.24],
      [3.65, 5.96],
      [5.12, 2.2]
    ]) {
      for (let i = 0; i < 4; i++) {
        const px = x + (i % 2) * 0.31
        const pz = z + Math.floor(i / 2) * 0.31
        box(px, 8.18, pz, 0.09, 0.29, 0.09, 0x479436)
        box(px, 8.36, pz, 0.22, 0.16, 0.21, i % 3 ? 0xff7046 : 0xfff4ac)
      }
    }
    for (const z of [-3.5, -1.9, -0.3]) {
      box(6.2, 8.16, z, 1.3, 0.44, 1.6, 0x75bf5c)
      box(6.4, 8.46, z, 0.85, 0.29, 1.6, 0xa5d759)
    }
  }

  const person = (x, z, color) => {
    if (!includePeople) return
    for (const side of [-1, 1]) {
      box(x + side * 0.15, 8.36, z, 0.23, 0.7, 0.39, 0x293f60)
      box(x + side * 0.42, 8.89, z, 0.14, 0.54, 0.21, color)
      box(x + side * 0.14, 9.61, z + 0.31, 0.08, 0.12, 0.06, 0x382c32)
    }
    box(x, 8.94, z, 0.72, 0.82, 0.62, color)
    box(x, 9.61, z, 0.62, 0.6, 0.62, 0xffcc92)
    box(x, 9.98, z, 0.7, 0.22, 0.7, bark)
    box(x, 9.77, z - 0.26, 0.67, 0.38, 0.19, bark)
  }
  if (done.has('worldview')) pine(-2.7, 0.65, 0.72)
  if (done.has('locations')) house(3.6, 3.8, 0x3878ac)
  if (done.has('cast')) person(1.45, 3.35, 0xff9b34)
  if (done.has('characters')) person(-3, 4.45, 0xce445e)
  if (done.has('npcs')) {
    person(4, -0.34, 0x525acf)
    person(-5.99, 0.81, 0xfab632)
  }
  if (done.has('relations')) {
    box(0.53, 8.12, -2, 3.2, 0.26, 1.1, bark)
    for (let i = 0; i < 8; i++) box(-0.84 + i * 0.39, 8.25, -2, 0.33, 0.13, 1, 0xe19751)
    for (const z of [-2.48, -1.52]) {
      box(0.52, 8.61, z, 2.29, 0.15, 0.14, bark)
      for (const x of [-0.52, 1.56]) box(x, 8.44, z, 0.17, 0.66, 0.17, sand)
    }
  }
  if (done.has('family')) person(2, 4.65, 0x963b83)
  if (done.has('world_map')) {
    box(5.8, 9.68, -0.6, 0.23, 3.36, 0.23, bark)
    box(5.2, 11, -0.6, 1.25, 0.9, 0.22, 0xff633f)
  }
  if (done.has('macro')) house(2.25, -5.2, 0x40567b)

  // Keep wind-driven boxes together at the end of the instance buffer.
  const cloud = (angle, y, scale) => {
    for (const [dx, dy, w, h, d] of [
      [0, 0, 4, 0.54, 1.24],
      [-0.3, 0.52, 2.16, 0.64, 1.58],
      [0.13, 1, 0.99, 0.54, 1],
      [1.34, 0.34, 0.69, 0.32, 1]
    ]) {
      const x = dx * scale
      const z = 11.5
      add(
        x * Math.cos(angle) + z * Math.sin(angle),
        y + dy * scale,
        z * Math.cos(angle) - x * Math.sin(angle),
        (angle ? d : w) * scale,
        h * scale,
        (angle ? w : d) * scale,
        dy ? snow : 0xd6eafa
      )
      blocks.at(-1).wind = 1
    }
  }
  if (level >= 10) cloud(0, 3.3, 0.86)
  if (done.has('world_time')) cloud(-Math.PI / 2, 6, 1)
  if (done.has('knowledge')) cloud(Math.PI / 2, 5.2, 0.78)
  return blocks
}

// The paths stay on the two grassy banks and clear of bridge rails and houses.
export function villageRoutes(level, steps) {
  if (level < 2) return []
  const routes = []
  function route(step, start, end, color, hair, pair, turn, offset) {
    if (!steps.includes(step)) return
    const point = p => p.map(n => n * 0.91)
    routes.push({ start: point(start), end: point(end), color, hair, pair, turn, offset,
      y: villageHeight, size: 0.91 })
  }
  route('cast', [1.61, 2.75], [1.61, 3.55], 0xff9624, 0x7b432f, 1, 0, 0)
  route('characters', [1.61, 5.54], [1.61, 4.92], 0xce445e, 0x332d46, 1, 1, 0)
  route('npcs', [2.63, -0.34], [3.83, -0.34], 0x525acf, 0x463558, 2, 0, 4)
  route('npcs', [2.63, 1.02], [3.83, 1.02], 0xfab632, 0x944833, 2, 1, 4)
  route('family', [-5.75, 0.42], [-3.59, 0.42], 0x963b83, 0xcb613f, 0, 0, 8)
  return routes
}
