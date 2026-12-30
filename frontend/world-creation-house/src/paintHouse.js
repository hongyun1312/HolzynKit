// Copyright (c) 2026 HONGYUN
// SPDX-License-Identifier: Apache-2.0

import { residents } from './worldHouseModel.js'

// Software projection for browsers without WebGL2. Draw far faces first and
// keep the transparent canvas, so the host can choose its own background.
export function paintHouse(canvas, blocks, stage) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const { width, height } = canvas
  ctx.clearRect(0, 0, width, height)
  const point = (x, y, z) => [
    width * (0.5 + (0.93 * x - 0.37 * z) / 23.2),
    height * (0.53 + (0.28 * x + 0.71 * z - 0.65 * y) / 17.4)
  ]
  function polygon(path, color, light) {
    const shade = (shift) => Math.round(((color >> shift) & 255) * light)
    ctx.fillStyle = 'rgb(' + [shade(16), shade(8), shade(0)].join(',') + ')'
    ctx.beginPath()
    ctx.moveTo(...path[0])
    for (let i = 1; i < path.length; i++) ctx.lineTo(...path[i])
    ctx.closePath()
    ctx.fill()
  }
  const visible = blocks.filter((b) => b.stage <= stage)
  if (stage === 7) {
    for (const {
      end: [x, z],
      size: s,
      hair,
      color
    } of residents) {
      for (const [height, w, h, tint] of [
        [0.33, 0.48, 0.6, 0x384665],
        [0.97, 0.76, 0.81, color],
        [1.68, 0.74, 0.62, 0xffc495],
        [2.07, 0.82, 0.22, hair]
      ]) {
        visible.push({ x, y: height * s, z, w: w * s, h: h * s, d: w * s, color: tint })
      }
    }
  }
  const depth = (b) => b.y + b.z * 0.92 + b.x * 0.36
  const ground = (b) => b.y + b.h / 2 <= 0.08
  visible.sort(
    (a, b) => Number(ground(b)) - Number(ground(a)) || (ground(a) ? a.y - b.y : depth(a) - depth(b))
  )
  for (const { x, y, z, w, h, d, color } of visible) {
    const v = (u, t, s) => point(x + (u * w) / 2, y + (t * h) / 2, z + (s * d) / 2)
    const a = v(-1, 1, 1),
      b = v(1, 1, 1),
      c = v(1, 1, -1),
      e = v(1, -1, 1)
    polygon([a, b, e, v(-1, -1, 1)], color, 0.82)
    polygon([b, c, v(1, -1, -1), e], color, 0.65)
    polygon([a, b, c, v(-1, 1, -1)], color, 1)
  }
}
