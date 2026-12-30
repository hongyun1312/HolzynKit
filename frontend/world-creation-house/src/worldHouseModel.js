// Copyright (c) 2026 HONGYUN
// SPDX-License-Identifier: Apache-2.0

export const HOUSE_LEVELS = Object.freeze([0, 4, 6, 8, 9, 22, 29])
export const HOUSE_PALETTES = Object.freeze(['honey', 'sage', 'marine'])
const schemes = {
  honey: [0xdf5f42, 0xffb440, 0x359b99, 0xae6649, 0xffce8e],
  sage: [0x248779, 0x91bd4b, 0xf18353, 0x926444, 0xefca95],
  marine: [0x3260a0, 0x49b0cd, 0xff9b36, 0x655571, 0xeac5ac]
}

export function floorPlanStage(level = 29, steps = []) {
  const n = Number.isFinite(level) ? Math.round(level) : 29
  const done = new Set(Array.isArray(steps) ? steps : [])
  const minimum = done.has('cast') ? 7 : done.has('locations') ? 6 : done.has('worldview') ? 5 : 1
  return Math.max(minimum, HOUSE_LEVELS.filter((value) => n >= value).length)
}

// Dimensions are in model units. The front edge faces +Z. All helpers place
// boxes from their bottom face, so each layer can rise from its own support.
export function buildHouse(palette = 'honey') {
  const [accent, light, contrast, wood, pine] = schemes[HOUSE_PALETTES.includes(palette) ? palette : 'honey']
  const white = 0xfff5dc,
    plaster = 0xffedcf,
    trim = 0x987058
  const ink = 0x303952,
    glass = 0x75c9e4,
    porcelain = 0xe7f7f3
  const blocks = []
  let stage = 1
  function box(x, base, z, w, h, d, color) {
    blocks.push({ stage, x, y: base + h / 2, z, w, h, d, color })
  }
  box(0, -1, 0, 16.4, 0.48, 12.4, 0x74869a)
  box(0, -0.52, 0, 16.8, 0.38, 12.8, 0xd2dce3)
  box(0, -0.14, 0, 16.3, 0.1, 12.3, 0xf8fbff)
  for (const sign of [-1, 1]) {
    box(sign * 8, 0, 0, 0.24, 0.68, 12.2, 0xf4f7fa)
    box(0, 0, sign * 6, 15.8, sign < 0 ? 0.87 : 0.25, 0.24, 0xf4f7fa)
  }
  // Three separate sleeping bays and a long open passage.
  stage = 2
  const bays = [
    [-5, -3.3],
    [0.5, 1.8],
    [5.5, 4.1]
  ]
  for (const x of [-2, 3]) box(x, 0, -3.55, 0.2, 1.85, 4.9, plaster)
  for (const [i, [cx, door]] of bays.entries()) {
    const left = [-8, -2, 3][i],
      right = [-2, 3, 8][i]
    for (const [a, b] of [
      [left, door - 0.65],
      [door + 0.65, right]
    ]) {
      box((a + b) / 2, 0, -1, b - a, 1, 0.23, plaster)
      box((a + b) / 2, 1, -1, b - a, 0.09, 0.25, trim)
    }
    for (const sign of [-1, 1]) {
      const bound = sign < 0 ? left : right
      const edge = cx + sign * 1.42
      box((bound + edge) / 2, 0.87, -6, Math.abs(bound - edge), 1.67, 0.24, plaster)
    }
  }
  for (const sign of [-1, 1]) {
    box(8 * sign, 0.68, -3.5, 0.24, 1.86, 5.05, plaster)
    box(4.8 * sign, 0, 4.57, 0.2, 1.05, 2.85, plaster)
    box(4.8 * sign, 0, 1.39, 0.2, 1.05, 0.72, plaster)
    box(6.42 * sign, 0, 1, 3.35, 1.65, 0.22, plaster)
  }
  stage = 3
  box(0, -0.04, 0, 15.8, 0.05, 11.8, trim)
  for (let row = 0; row < 20; row++) {
    for (let col = 0; col < 8; col++) {
      const x = col * 1.96 - 6.86,
        z = row * 0.585 - 5.5575
      box(x, 0.01, z, 1.951, 0.045, 0.572, (row + col * 3) % 4 === 0 ? 0xf0b576 : pine)
    }
  }
  for (const sign of [-1, 1]) {
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 6; j++) {
        box(
          sign * (5.26 + i * 0.745),
          0.055,
          1.52 + j * 0.79,
          0.728,
          0.02,
          0.775,
          (i + j) % 2 ? 0xd7f0e9 : 0x94c8c9
        )
      }
    box(8 * sign, 0.68, 2.5, 0.27, 0.105, 7.1, wood)
  }
  box(0, 0.25, 6, 16, 0.12, 0.27, wood)
  box(0, -0.48, 6.4, 16.8, 0.2, 0.08, wood)
  stage = 4
  for (const [x, door] of bays) {
    box(x, 1, -6, 2.83, 1.43, 0.12, glass)
    box(x - 0.76, 1.12, -5.918, 1.17, 1.15, 0.05, 0xb6ecf0)
    for (const offset of [-1.38, 0, 1.38]) box(x + offset, 0.9, -6, 0.12, 1.6, 0.26, white)
    for (const y of [0.87, 1.9, 2.43]) box(x, y, -6, 2.94, 0.12, 0.29, white)
    box(x, 0.85, -5.83, 3.12, 0.12, 0.48, wood)
    for (const side of [-1, 1]) box(door + side * 0.635, 0, -1, 0.13, 1.34, 0.28, wood)
    // Open door leaves parked along the bedroom side of each jamb.
    const leaf = door + (door < x ? -1 : 1) * 0.61
    box(leaf, 0.06, -1.64, 0.12, 1.26, 1.08, pine)
    box(leaf, 0.72, -2, 0.25, 0.1, 0.13, ink)
  }
  for (const side of [-1, 1]) {
    for (const z of [1.76, 3.13]) box(4.8 * side, 0, z, 0.235, 1.15, 0.12, wood)
    box(8 * side, 0.79, 3.3, 0.12, 0.86, 3.25, glass)
    for (const z of [1.7, 3.3, 4.9]) box(8 * side, 0.79, z, 0.22, 1, 0.1, white)
    box(8 * side, 1.65, 3.3, 0.24, 0.14, 3.35, white)
  }
  stage = 5
  function bed(x, w, quilt) {
    box(x, 0.055, -3.67, w, 0.38, 3.42, wood)
    box(x, 0.435, -3.67, w - 0.04, 0.29, 3.36, white)
    box(x, 0.725, -3.25, w, 0.17, 2.45, quilt)
    for (const z of [-3.99, -2.45]) box(x, 0.895, z, w, 0.025, 0.15, white)
    for (const side of [-1, 1]) box(x + side * w * 0.236, 0.725, -4.94, w * 0.41, 0.23, 0.59, porcelain)
    box(x, 0.055, -5.44, w + 0.12, 1.03, 0.16, wood)
  }
  bed(-5.68, 2.84, accent)
  bed(-0.18, 2.12, contrast)
  bed(6.04, 2.1, light)
  for (const x of [-3.2, 1.96, 4.19]) {
    box(x, 0.055, -4.84, 1.38, 0.91, 1.29, wood)
    for (let i = 0; i < 2; i++) {
      box(x, 0.12 + i * 0.4, -4.18, 1.26, 0.35, 0.1, pine)
      box(x, 0.27 + i * 0.4, -4.1, 0.36, 0.08, 0.1, trim)
    }
    box(x, 0.97, -4.84, 0.12, 0.4, 0.12, ink)
    box(x, 1.37, -4.84, 0.58, 0.4, 0.58, 0xffc449)
  }
  // Kitchen cabinets, hob and sink.
  for (const x of [-7.25, -6.09]) {
    box(x, 0.08, 1.76, 1.12, 1, 1.21, contrast)
    box(x, 1.08, 1.76, 1.16, 0.16, 1.24, white)
    box(x, 0.81, 2.4, 0.48, 0.08, 0.09, ink)
  }
  for (const side of [-1, 1]) box(-6.1 + side * 0.27, 1.24, 1.75, 0.41, 0.055, 0.52, ink)
  box(-7.21, 1.24, 1.78, 0.8, 0.08, 0.69, glass)
  box(-7.21, 1.25, 1.32, 0.12, 0.48, 0.12, ink)
  box(-7.21, 1.73, 1.48, 0.12, 0.11, 0.42, ink)
  box(-7.18, 0.08, 4.91, 1.18, 1.95, 1.33, porcelain)
  box(-6.57, 1.14, 4.94, 0.09, 0.095, 1.34, ink)
  // Tub, tiled niche and vanity.
  box(6.5, 0.08, 1.92, 2.51, 0.69, 1.38, white)
  box(6.5, 0.77, 1.92, 2.21, 0.05, 1.06, glass)
  box(7.37, 0.82, 1.51, 0.19, 0.73, 0.19, ink)
  box(7.17, 1.55, 1.51, 0.57, 0.11, 0.18, ink)
  box(5.75, 0.08, 5.06, 1.47, 0.86, 1.14, wood)
  box(5.75, 0.94, 5.06, 1.52, 0.24, 1.16, white)
  box(5.75, 1.18, 5.06, 0.99, 0.04, 0.71, glass)
  // Dining nook and lounge. The aisle between them is a walking route.
  for (const z of [2.44, 4.68]) {
    for (const x of [-3.42, -2.24]) {
      box(x, 0.055, z, 0.82, 0.54, 0.74, wood)
      box(x, 0.595, z, 0.86, 0.12, 0.78, light)
      box(x, 0.71, z + Math.sign(z - 3.5) * 0.32, 0.84, 0.5, 0.12, wood)
    }
  }
  box(-2.83, 0.055, 3.57, 0.82, 0.9, 0.72, wood)
  box(-2.83, 0.955, 3.57, 2.7, 0.18, 1.61, white)
  for (let i = 0; i < 3; i++)
    box(-3.08 + i * 0.25, 1.14, 3.57, 0.23, 0.24, 0.26, [light, accent, contrast][i])
  box(2.44, 0.055, 3.65, 4.04, 0.045, 3.56, contrast)
  box(2.44, 0.1, 3.65, 3.76, 0.025, 3.28, white)
  box(2.47, 0.125, 4.66, 3.69, 0.49, 1.12, accent)
  box(2.47, 0.61, 5.15, 3.69, 0.71, 0.34, accent)
  for (const x of [1.4, 2.47, 3.54]) box(x, 0.615, 4.52, 1, 0.18, 0.9, light)
  for (const x of [0.74, 4.2]) box(x, 0.21, 4.6, 0.32, 0.82, 1.32, accent)
  for (const x of [1.33, 3.61]) box(x, 0.8, 4.84, 0.56, 0.46, 0.27, white)
  box(2.47, 0.125, 3.08, 1.61, 0.49, 0.71, wood)
  box(2.47, 0.615, 3.08, 1.95, 0.11, 0.92, pine)
  box(2.1, 0.73, 3, 0.51, 0.08, 0.38, accent)
  box(2.1, 0.81, 3, 0.48, 0.04, 0.37, white)
  stage = 6
  function plant(x, z, base) {
    box(x, base, z, 0.61, 0.53, 0.6, 0xbd5a3b)
    box(x, base + 0.53, z, 0.72, 0.13, 0.7, 0xffa75a)
    box(x, base + 0.66, z, 0.16, 0.82, 0.16, 0x415a34)
    for (const sign of [-1, 1]) {
      box(x + sign * 0.23, base + 1 + sign * 0.1, z, 0.47, 0.57, 0.62, 0x269568)
      box(x, base + 1.39, z + sign * 0.12, 0.54, 0.5, 0.4, 0x79bc43)
    }
  }
  plant(-7.37, -1.68, 0.055)
  plant(7.43, -1.66, 0.055)
  plant(-4.29, 5.41, 0.055)
  plant(7.48, 5.26, 0.075)
  for (const x of [-5.7, 0, 5.7]) {
    box(x, -0.4, 6.64, 3, 0.58, 0.72, wood)
    for (let i = -3; i <= 3; i++) {
      box(x + i * 0.4, 0.18, 6.64, 0.39, 0.32, 0.54, i % 2 ? 0x369660 : 0x77bf44)
      if (i % 2) box(x + i * 0.4, 0.5, 6.64, 0.27, 0.21, 0.27, i === 1 ? accent : light)
    }
  }
  return blocks
}

export const residents = [
  {
    start: [-4.5, 0.38],
    end: [-0.92, 0.38],
    pair: 1,
    turn: 0,
    offset: 0,
    size: 0.88,
    y: 0.06,
    color: 0xf3493c,
    hair: 0x432c38
  },
  {
    start: [4.5, 0.38],
    end: [0.92, 0.38],
    pair: 1,
    turn: 1,
    offset: 0,
    size: 0.88,
    y: 0.06,
    color: 0x365dd6,
    hair: 0x904328
  },
  {
    start: [-0.46, 5],
    end: [-0.46, 2.1],
    pair: 0,
    turn: 0,
    offset: 6,
    size: 0.76,
    y: 0.06,
    color: 0xf7a51a,
    hair: 0x453753
  }
]
