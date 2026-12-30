// Copyright (c) 2026 HONGYUN
// SPDX-License-Identifier: Apache-2.0
//
// The Three.js layer is loaded on demand by the component so the initial Vue
// bundle stays free of the renderer until a browser mounts a globe.
import {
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
import { landscapeBlocks, villageRoutes } from './worldGlobeModel.js'
import { createPeople } from '../../shared/voxelPeople.js'

const smooth = (t) => t * t * (3 - 2 * t)
const dust = Array.from({ length: 96 }, (_, i) => {
  const a = i * 2.4
  const r = 8 + (i % 9) * 0.78
  return {
    x: Math.cos(a) * r,
    y: Math.sin(a * 3.1) * r * 0.77,
    z: Math.sin(a) * r,
    tx: (Math.floor(i / 2) % 8) * 2 - 7,
    ty: Math.floor(i / 16) * 2.8 - 7,
    tz: i % 2 ? 7 : -7
  }
})

/**
 * Create the WebGL scene for a single canvas.
 *
 * @param {HTMLCanvasElement} canvas
 * @param {WebGL2RenderingContext} context
 * @param {boolean} backdrop use the lower-detail shadow budget and caller's
 *   background presentation
 */
export function createGlobeScene(canvas, context, backdrop = false) {
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true })
  const camera = new OrthographicCamera(-17, 17, 15, -13, 1, 100)
  camera.position.set(0, 30, 40)
  camera.lookAt(0, 0, 0)
  const scene = new Scene()
  const key = new DirectionalLight(0xfff1da, 2.35)
  key.position.set(-15, 28, 14)
  const sky = new HemisphereLight(0xf2faff, 0xa0bcf2, 1.97)
  scene.add(sky, key)
  // Keep the contact shadows small enough for integrated GPUs.
  renderer.shadowMap.enabled = true
  key.castShadow = true
  if (backdrop) key.shadow.mapSize.set(1024, 1024)
  Object.assign(key.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, far: 60 })
  key.shadow.camera.updateProjectionMatrix()
  key.shadow.normalBias = 0.045
  key.shadow.intensity = 0.7
  let backdropMode = backdrop

  const geometry = new BoxGeometry()
  const material = new MeshLambertMaterial()
  const people = createPeople({ Color, DynamicDrawUsage, Vector3, Matrix4, InstancedMesh }, scene, geometry, material, 5)
  let routes = []
  const matrix = new Matrix4()
  const color = new Color()
  let mesh
  function reserve(count) {
    if (mesh && mesh.instanceMatrix.count >= count) return
    if (mesh) {
      scene.remove(mesh)
      mesh.dispose()
    }
    mesh = new InstancedMesh(geometry, material, Math.max(512, Math.ceil(count / 512) * 512))
    mesh.frustumCulled = false
    mesh.castShadow = mesh.receiveShadow = true
    scene.add(mesh)
  }
  reserve(dust.length)
  function place(i, x, y, z, w, h, d, tint) {
    matrix.makeScale(w, h, d)
    matrix.setPosition(x, y, z)
    mesh.setMatrixAt(i, matrix)
    mesh.setColorAt(i, color.setHex(tint))
  }

  let blocks = []
  let entering = new Set()
  let windStart = -1
  let elapsed = 0
  let rotation = 0.62
  let level = -1
  let age = 0
  let lastSteps = ''
  let lastMap
  let dirty = true

  function update(next, steps, map) {
    const nextBlocks = map ?? landscapeBlocks(next, steps)
    routes = map == null ? villageRoutes(next, steps) : []
    const prev = new Set(blocks.map((b) => [b.x, b.y, b.z].join()))
    entering = new Set(nextBlocks.filter((b) => !prev.has([b.x, b.y, b.z].join())))
    blocks = nextBlocks
    windStart = map == null ? blocks.findIndex((b) => b.wind) : -1
    reserve(blocks.length + dust.length)
    age = level < 0 && next > 0 ? 1 : 0
    level = next
    lastSteps = steps.join()
    lastMap = map
    dirty = true
  }

  function draw({ target, steps, map, still, compact, delta, night, backdrop: nextBackdrop = backdrop, peopleMotion = 'auto' }) {
    if (nextBackdrop !== backdropMode) {
      backdropMode = nextBackdrop
      const shadowSize = backdropMode ? 1024 : 512
      key.shadow.mapSize.set(shadowSize, shadowSize)
      key.shadow.map?.dispose()
      key.shadow.map = null
    }
    sky.intensity = night ? 1.28 : 1.97
    key.color.setHex(night ? 0xc3e4ff : 0xfff1da)
    // If polling batches multiple completions, reveal C0 first and catch up
    // without holding up the user or the actual progress indicator.
    const gap = target - level
    if (still || level < 0 || gap < 0 || (compact && gap) || map !== lastMap || steps.join() !== lastSteps) {
      update(target, steps, map)
    } else if (gap > 0 && (level === 0 || age >= (level === 1 ? 1.1 : 0.44))) {
      update(level < 4 ? level + 1 : target, steps, map)
    }
    if (still) delta = 0
    elapsed += delta
    rotation += delta * (backdropMode ? 0.061 : 0.195)
    age = still ? 1 : age + delta
    const forming = map == null && level === 1 && age < 0.78
    const particles = map == null && level === 0
    const rebuild = dirty || particles || forming
    if (rebuild || windStart >= 0) {
      // Only update the trailing cloud transforms between terrain changes.
      let count = rebuild ? 0 : windStart
      const angle = elapsed * 0.047
      const sin = Math.sin(angle)
      const cos = Math.cos(angle)
      const growth = smooth(Math.min(1, age / 0.42))
      const converge = level === 0 ? 0 : smooth(Math.min(1, age / 0.64))
      const solidity = level === 0 ? 0 : smooth(Math.min(1, Math.max(0, (age - 0.32) / 0.4)))
      for (let i = count; i < blocks.length; i++) {
        const b = blocks[i]
        const scale = forming ? solidity : entering.has(b) ? growth : 1
        if (scale <= 0) continue
        let { x, y, z } = b
        if (windStart >= 0 && i >= windStart) {
          x = b.x * cos + b.z * sin
          y += 0.25 * Math.sin(angle * 6)
          z = b.z * cos - b.x * sin
        }
        place(count++, x, y, z, b.w * scale, b.h * scale, b.d * scale, b.color)
      }
      if (particles || forming) {
        dust.forEach((p, i) => {
          const sway = Math.sin(elapsed * 0.97 + i)
          const s = (0.27 + 0.14 * sway) * (1 - solidity)
          if (s <= 0) return
          place(
            count++,
            (p.x + sway) * (1 - converge) + p.tx * converge,
            (p.y + Math.cos(i + elapsed)) * (1 - converge) + p.ty * converge,
            p.z * (1 - converge) + p.tz * converge,
            s,
            s,
            s,
            i % 3 === 0 ? 0x59bbbd : 0x709dc0
          )
        })
      }
      mesh.count = count
      if (rebuild) {
        mesh.instanceMatrix.clearUpdateRanges()
        if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
      } else mesh.instanceMatrix.addUpdateRange(windStart * 16, (count - windStart) * 16)
      mesh.instanceMatrix.needsUpdate = true
      dirty = forming || age < 0.42
    }
    people.draw(routes, elapsed, still ? 'still' : peopleMotion, rotation, Math.min(1, age / 0.42))
    mesh.rotation.y = rotation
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
      mesh.dispose()
      geometry.dispose()
      material.dispose()
      renderer.dispose()
    }
  }
}
