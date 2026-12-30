// Copyright (c) 2026 HONGYUN
// SPDX-License-Identifier: Apache-2.0

const TAU = Math.PI * 2
const mix = (a, b, t) => a + (b - a) * t
const ease = (t) => t * t * (3 - 2 * t)

// Routes end at meeting points. Partners share a clock and take turns speaking.
export function poseAt(route, seconds, mode, partner) {
  const { start, end, offset = 0, turn = 0 } = route
  const clock = (seconds + offset) % 12
  let action = mode
  if (mode === 'auto') {
    if (clock < 2 || (clock >= 8 && clock < 10)) action = 'walk'
    else if (clock < 3.6) action = 'wave'
    else if (clock < 8 && partner) action = 'talk'
    else action = 'idle'
  }
  let distance = 1
  let direction = 1
  if (mode === 'auto') {
    distance = clock < 2 ? clock / 2 : clock < 8 ? 1 : Math.max(0, (10 - clock) / 2)
    if (clock >= 8) direction = -1
  } else if (mode === 'walk') {
    const loop = clock % 4
    distance = 1 - Math.abs(loop / 2 - 1)
    if (loop >= 2) direction = -1
  }
  const x = mix(start[0], end[0], distance)
  const z = mix(start[1], end[1], distance)
  const walking = action === 'walk'
  const facing = walking
    ? Math.atan2(direction * (end[0] - start[0]), direction * (end[1] - start[1]))
    : partner && (action === 'talk' || action === 'wave')
      ? Math.atan2(partner.end[0] - x, partner.end[1] - z)
      : 0
  const speaking = action === 'talk' && (!partner || Math.floor(clock / 1.2) % 2 === turn)
  const stride = walking ? Math.sin(distance * TAU * 2) * direction : 0
  const wave = action === 'wave' ? 2.55 + 0.49 * Math.sin(seconds * 11) : 0
  const nod = speaking ? 0.09 * Math.sin(seconds * 10) : 0
  return { x, z, facing, stride, wave, nod, speaking, action }
}

// One dynamic batch per illustration. The terrain, clouds and characters never
// share update ranges. Geometry and material are owned by the parent scene.
export function createPeople(three, scene, geometry, material, capacity) {
  const { Color, DynamicDrawUsage, InstancedMesh, Matrix4, Vector3 } = three
  const scale = new Vector3()
  const mesh = new InstancedMesh(geometry, material, capacity * 32)
  mesh.instanceMatrix.setUsage(DynamicDrawUsage)
  mesh.count = 0
  mesh.frustumCulled = false
  mesh.castShadow = mesh.receiveShadow = true
  mesh.visible = false
  scene.add(mesh)
  const root = new Matrix4(),
    joint = new Matrix4(),
    box = new Matrix4()
  const color = new Color()
  const skin = 0xffcb92,
    ink = 0x302d44,
    cream = 0xfff5d9
  let count
  function part(parent, x, y, z, w, h, d, tint) {
    box.makeScale(w, h, d).setPosition(x, y, z).premultiply(parent)
    mesh.setMatrixAt(count, box)
    mesh.setColorAt(count++, color.setHex(tint))
  }

  function draw(routes, seconds, mode, rotation, growth = 1) {
    count = 0
    mesh.rotation.y = rotation
    mesh.visible = routes.length > 0 && growth > 0
    if (!mesh.visible) {
      mesh.count = 0
      return
    }
    for (const route of routes) {
      const partner = routes.find((other) => other !== route && route.pair && other.pair === route.pair)
      const { x, z, facing, stride, wave, nod, speaking } = poseAt(route, seconds, mode, partner)
      const { color: shirt, hair, y, size } = route
      const s = size * ease(growth)
      root.makeRotationY(facing).scale(scale.setScalar(s)).setPosition(x, y, z)
      const bounce = Math.abs(stride) * 0.055
      part(root, 0, 0.92 + bounce, 0, 0.62, 0.76, 0.48, shirt)
      part(root, 0, 1.23 + bounce, 0.22, 0.29, 0.12, 0.08, cream)
      for (const side of [-1, 1]) {
        const lift = Math.max(0, stride * side) * 0.13
        joint
          .makeRotationX(-stride * side * 0.51)
          .setPosition(side * 0.16, 0.62 + lift, 0)
          .premultiply(root)
        part(joint, 0, -0.25, 0, 0.25, 0.51, 0.29, 0x394f76)
        part(joint, 0, -0.54, 0.04, 0.26, 0.16, 0.39, ink)
        if (wave && side === 1) joint.makeRotationZ(wave)
        else joint.makeRotationX(stride * side * 0.65 - (speaking && side === 1 ? 0.82 + 2 * nod : 0))
        joint.setPosition(side * 0.405, 1.18 + bounce, 0).premultiply(root)
        part(joint, 0, -0.16, 0, 0.19, 0.44, 0.29, shirt)
        part(joint, 0, -0.48, 0, 0.18, 0.21, 0.23, skin)
      }
      joint
        .makeRotationX(nod)
        .setPosition(0, 1.61 + bounce + nod * 0.4, 0)
        .premultiply(root)
      part(joint, 0, 0, 0, 0.74, 0.66, 0.68, skin)
      part(joint, 0, 0.36, 0, 0.82, 0.22, 0.77, hair)
      part(joint, 0, 0.12, -0.27, 0.8, 0.48, 0.26, hair)
      part(joint, -0.25, 0.21, 0.31, 0.24, 0.16, 0.12, hair)
      for (const side of [-1, 1]) part(joint, side * 0.16, 0, 0.35, 0.09, 0.13, 0.05, ink)
      if (speaking) {
        // Counter-rotate the small speech marker to keep it readable in orbit.
        joint
          .makeRotationY(-rotation)
          .scale(scale)
          .setPosition(x, y + 2.72 * s, z)
        part(joint, 0, 0, 0, 1.05, 0.51, 0.13, ink)
        part(joint, 0, 0, 0.06, 0.95, 0.41, 0.12, cream)
        part(joint, -0.23, -0.27, 0, 0.18, 0.19, 0.13, cream)
        for (let i = -1; i <= 1; i++) {
          part(joint, i * 0.24, 0.055 * Math.sin(seconds * 9 - i), 0.14, 0.13, 0.13, 0.05, ink)
        }
      }
    }
    mesh.count = count
    mesh.instanceMatrix.needsUpdate = true
    mesh.instanceColor.needsUpdate = true
  }
  return {
    draw,
    dispose() {
      scene.remove(mesh)
      mesh.dispose()
    }
  }
}
