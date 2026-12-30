// Copyright (c) 2026 HONGYUN
// SPDX-License-Identifier: Apache-2.0
import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  buildHouse,
  floorPlanStage,
  HOUSE_LEVELS,
  HOUSE_PALETTES,
  residents
} from '../src/worldHouseModel.js'
import { poseAt } from '../../shared/voxelPeople.js'
import { paintHouse } from '../src/paintHouse.js'

test('only milestones or completed steps unlock the next stage', () => {
  for (let level = 0; level <= 29; level++) {
    assert.equal(floorPlanStage(level), HOUSE_LEVELS.filter((n) => n <= level).length)
  }
  assert.equal(floorPlanStage(-5, null), 1)
  assert.equal(floorPlanStage(3, ['worldview']), 5)
  assert.equal(floorPlanStage(4, ['locations', 'worldview']), 6)
  assert.equal(floorPlanStage(0, ['cast', 'cast']), 7)
  assert.equal(floorPlanStage(0, ['other']), 1)
  assert.equal(floorPlanStage(100), 7)
  assert.equal(floorPlanStage(), 7)
})

test('each palette preserves the floor plan and the frame allocation', () => {
  const base = buildHouse()
  const geometry = (blocks) => blocks.map(({ color, ...rest }) => rest)
  assert.deepEqual([...new Set(base.map((b) => b.stage))], [1, 2, 3, 4, 5, 6])
  assert.deepEqual(buildHouse('unknown'), base)
  for (const palette of HOUSE_PALETTES) {
    const blocks = buildHouse(palette)
    if (palette !== 'honey') assert.notDeepEqual(blocks, base)
    assert.deepEqual(geometry(blocks), geometry(base))
    for (const [i, b] of blocks.entries()) {
      assert.ok(Object.values(b).every(Number.isFinite))
      assert.ok(b.w > 0 && b.h > 0 && b.d > 0)
      assert.ok(!i || b.stage >= blocks[i - 1].stage)
      assert.ok(b.color >= 0 && b.color <= 0xffffff)
    }
  }
})

test('all walk cycles clear walls, furniture and each other', () => {
  const obstacles = buildHouse().filter((b) => b.y + b.h / 2 > 0.1 && b.y - b.h / 2 < 1.9)
  for (const mode of ['walk', 'auto']) {
    for (let frame = 0; frame < 360; frame++) {
      const poses = residents.map((r, i) => poseAt(r, frame / 30, mode, i < 2 ? residents[1 - i] : undefined))
      for (const [i, { x, z }] of poses.entries()) {
        assert.ok(Math.abs(x) < 7.5 && Math.abs(z) < 5.5)
        assert.ok(
          obstacles.every((b) => Math.abs(x - b.x) >= b.w / 2 + 0.46 || Math.abs(z - b.z) >= b.d / 2 + 0.46)
        )
        for (const other of poses.slice(i + 1)) assert.ok(Math.hypot(other.x - x, other.z - z) > 1.15)
      }
    }
  }
})

test('the software renderer respects every stage and resets without stale residents', () => {
  const blocks = buildHouse()
  let faces
  const point = (x, y) => assert.ok(Number.isFinite(x) && Number.isFinite(y))
  const ctx = {
    clearRect() {
      faces = 0
    },
    moveTo: point,
    lineTo: point,
    beginPath() {},
    closePath() {},
    fill() {
      faces++
    }
  }
  for (const stage of [1, 2, 3, 4, 5, 6, 7, 1]) {
    paintHouse({ width: 960, height: 720, getContext: () => ctx }, blocks, stage)
    assert.equal(
      faces,
      3 * (blocks.filter((b) => b.stage <= stage).length + (stage === 7 ? 4 * residents.length : 0))
    )
  }
})
