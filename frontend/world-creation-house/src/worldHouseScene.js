// Copyright (c) 2026 HONGYUN
// SPDX-License-Identifier: Apache-2.0

import {
  BasicShadowMap,
  BoxGeometry,
  Color,
  DynamicDrawUsage,
  Vector3,
  DirectionalLight,
  HemisphereLight,
  InstancedMesh,
  Matrix4,
  MeshLambertMaterial,
  OrthographicCamera,
  Scene,
  WebGLRenderer
} from 'three'
import { createPeople } from '../../shared/voxelPeople.js'
import { residents } from './worldHouseModel.js'

export function createHouseScene(canvas, context, capacity) {
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true })
  const scene = new Scene()
  const camera = new OrthographicCamera(-11.6, 11.6, 9.25, -8.15, 1, 90)
  camera.position.set(0, 33, 28)
  camera.lookAt(0, 0, 0)
  const key = new DirectionalLight(0xffefd9, 2.25)
  key.position.set(-12, 23, 12)
  const sky = new HemisphereLight(0xf0faff, 0xb8ccff, 1.86)
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = BasicShadowMap
  key.castShadow = true
  key.shadow.mapSize.set(512, 512)
  Object.assign(key.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, far: 58 })
  key.shadow.camera.updateProjectionMatrix()
  key.shadow.normalBias = 0.042
  key.shadow.intensity = 0.6
  scene.add(key, sky)
  const geometry = new BoxGeometry()
  const material = new MeshLambertMaterial()
  const shell = new InstancedMesh(geometry, material, capacity)
  shell.frustumCulled = false
  shell.castShadow = shell.receiveShadow = true
  scene.add(shell)
  const people = createPeople(
    { Color, DynamicDrawUsage, Vector3, Matrix4, InstancedMesh },
    scene,
    geometry,
    material,
    residents.length
  )
  const matrix = new Matrix4(),
    tint = new Color()
  let elapsed = 0,
    age = 0,
    lastStage = 0,
    residentsSince = 0,
    previousBlocks
  function draw({ blocks, stage, still, compact, night, backdrop, delta, peopleMotion }) {
    const changed = stage !== lastStage || previousBlocks !== blocks
    if (changed) age = stage > lastStage && lastStage ? 0 : 1
    const moving = age < 1
    age = still || compact ? 1 : Math.min(1, age + delta / 0.48)
    if (!still) elapsed += delta
    if (stage === 7 && lastStage !== stage) residentsSince = elapsed
    const angle = -0.38 + Math.sin(elapsed * (backdrop ? 0.14 : 0.31)) * 0.19
    sky.intensity = night ? 1.07 : 1.86
    key.color.setHex(night ? 0xcedbff : 0xffefd9)
    key.intensity = night ? 1.62 : 2.25
    if (changed || moving) {
      let count = 0
      for (const b of blocks) {
        if (b.stage > stage) break
        const p = b.stage === stage ? Math.max(0, Math.min(1, age * 1.36 - (b.x + 9) * 0.02)) : 1
        const rise = p * p * (3 - 2 * p)
        if (!rise) continue
        matrix.makeScale(b.w, b.h * rise, b.d).setPosition(b.x, b.y - (b.h * (1 - rise)) / 2, b.z)
        shell.setMatrixAt(count, matrix)
        shell.setColorAt(count++, tint.setHex(b.color))
      }
      shell.count = count
      shell.instanceMatrix.needsUpdate = true
      shell.instanceColor.needsUpdate = true
      lastStage = stage
      previousBlocks = blocks
    }
    shell.rotation.y = angle
    people.draw(
      stage === 7 ? residents : [],
      elapsed - residentsSince,
      still ? 'still' : peopleMotion,
      angle,
      age
    )
    renderer.render(scene, camera)
  }
  return {
    draw,
    resize(width, height) {
      renderer.setSize(width, height, false)
    },
    dispose() {
      people.dispose()
      key.shadow.dispose()
      shell.dispose()
      geometry.dispose()
      material.dispose()
      renderer.dispose()
    }
  }
}
