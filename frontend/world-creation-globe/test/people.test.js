// Copyright (c) 2026 HONGYUN
// SPDX-License-Identifier: Apache-2.0
import test from 'node:test'
import assert from 'node:assert/strict'
import * as three from 'three'
import { createPeople, poseAt } from '../../shared/voxelPeople.js'
import {
  DETAIL_STEP_CODES as steps,
  landscapeBlocks,
  globeBlocks,
  villageRoutes,
  draftProgress
} from '../src/worldGlobeModel.js'

const people = villageRoutes(29, steps)
test('step order, repeated steps and low levels do not create duplicate actors', () => {
  assert.equal(people.length, 5)
  for (let level = 0; level <= 29; ++level) {
    assert.deepEqual(villageRoutes(level, [...steps, ...steps].reverse()), level < 2 ? [] : people)
    const model = globeBlocks(level, steps)
    assert.equal(model.length - landscapeBlocks(level, steps).length, level < 2 ? 0 : 50)
    assert.deepEqual(globeBlocks(level, [...steps].reverse()), model)
    assert.deepEqual(landscapeBlocks(level, []), globeBlocks(level))
  }
  assert.deepEqual(draftProgress([]), { done: 0, total: 0, level: 0, percent: 0 })
})

test('walk cycles, greetings, dialogue and rest use a shared clock', () => {
  const [a, b] = people
  assert.notEqual(poseAt(a, 0, 'walk').z, poseAt(a, 2, 'walk').z)
  assert.notEqual(poseAt(a, 0.25, 'walk').stride, 0)
  assert.notEqual(poseAt(a, 2.1, 'wave').wave, poseAt(a, 2.4, 'wave').wave)
  assert.deepEqual(poseAt(a, 0, 'still'), poseAt(a, 5, 'still'))
  for (let i = 0; i < 120; i++) {
    const t = i / 10
    const left = poseAt(a, t, 'talk', b)
    const right = poseAt(b, t, 'talk', a)
    assert.notEqual(left.speaking, right.speaking)
    assert.ok(Math.cos(left.facing - right.facing) < -0.99)
  }
  assert.deepEqual(
    [0, 2.5, 5, 8.5, 11].map((t) => poseAt(a, t, 'auto', b).action),
    ['walk', 'wave', 'talk', 'walk', 'idle']
  )
  assert.equal(poseAt(a, 5, 'auto').speaking, false)
})

test('paths stay on land and separate people throughout the cycle', () => {
  const terrain = landscapeBlocks(29, steps).filter((b) => !b.wind)
  for (let frame = 0; frame < 240; frame++) {
    const positions = people.map((p) =>
      poseAt(
        p,
        frame / 20,
        'auto',
        people.find((o) => o !== p && o.pair === p.pair)
      )
    )
    positions.forEach(({ x, z }, i) => {
      const heights = terrain
        .filter((b) => Math.abs(b.x - x) <= b.w / 2 + 1e-6 && Math.abs(b.z - z) <= b.d / 2 + 1e-6)
        .map((b) => b.y + b.h / 2)
      assert.ok(
        Math.abs(Math.max(...heights) - people[i].y) < 0.05,
        JSON.stringify({ i, x, z, height: Math.max(...heights) })
      )
      for (const other of positions.slice(i + 1)) assert.ok(Math.hypot(x - other.x, z - other.z) > 1)
    })
  }
})

test('one reusable character batch, valid transforms, no ghost instances after clearing', () => {
  const scene = new three.Scene()
  const geometry = new three.BoxGeometry()
  const material = new three.MeshLambertMaterial()
  const group = createPeople(three, scene, geometry, material, 5)
  const mesh = scene.children[0]
  for (const mode of ['auto', 'walk', 'talk', 'wave', 'still']) {
    group.draw(people, 0.25, mode, 0.5)
    const first = mesh.instanceMatrix.array.slice()
    group.draw(people, 0.83, mode, 0.5)
    assert.ok(mesh.count > 0 && mesh.count <= mesh.instanceMatrix.count)
    assert.ok(mesh.instanceMatrix.array.every(Number.isFinite))
    if (mode === 'still') assert.deepEqual(first, mesh.instanceMatrix.array)
    else assert.notDeepEqual(first, mesh.instanceMatrix.array)
  }
  group.draw([], 0, 'auto', 0)
  assert.equal(mesh.count, 0)
  group.dispose()
  assert.equal(scene.children.length, 0)
  geometry.dispose()
  material.dispose()
})
