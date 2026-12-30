// Copyright (c) 2026 HONGYUN
// SPDX-License-Identifier: Apache-2.0

import { nextTick, onBeforeUnmount, onMounted, watch } from 'vue'

const DRAW_INTERVAL = { progress: 32, backdrop: 48 }
const MAX_PIXEL_RATIO = 2
const MIN_PIXEL_RATIO = 1.5
const MAX_CANVAS_PIXELS = 1_200_000

/**
 * Owns the browser-only part of the globe: WebGL creation, frame pacing,
 * visibility, resize handling, and the FLIP layout transition.
 */
export function useGlobeRuntime({
  host,
  canvas,
  fallback,
  peopleMotion,
  level,
  steps,
  map,
  compact,
  backdrop,
  dark
}) {
  let scene
  let frame = 0
  let previous = 0
  let disposed = false
  let visible = true
  let animation
  let resizeObserver
  let intersectionObserver
  let motionQuery

  function stop() {
    cancelAnimationFrame(frame)
    frame = 0
    previous = 0
  }

  function schedule() {
    if (!scene || !visible || (typeof document !== 'undefined' && document.hidden)) return stop()
    if (!frame) frame = requestAnimationFrame(render)
  }

  function render(now) {
    frame = 0
    const still = motionQuery?.matches ?? false
    const interval = backdrop.value ? DRAW_INTERVAL.backdrop : DRAW_INTERVAL.progress
    if (!still && previous && now - previous < interval) return schedule()
    const delta = previous ? Math.min(0.08, (now - previous) / 1000) : 0
    previous = now
    try {
      scene.draw({
        target: level.value,
        peopleMotion: peopleMotion.value,
        steps: steps.value,
        map: map.value,
        still,
        compact: compact.value,
        night: backdrop.value && dark.value,
        backdrop: backdrop.value,
        delta
      })
      if (!still) schedule()
    } catch {
      degrade()
    }
  }

  function measure() {
    const el = canvas.value
    if (!scene || !el) return
    const width = el.clientWidth
    const height = el.clientHeight
    const density = Math.max(MIN_PIXEL_RATIO, window.devicePixelRatio || 1)
    const ratio = Math.min(
      MAX_PIXEL_RATIO,
      density,
      Math.sqrt(MAX_CANVAS_PIXELS / Math.max(1, width * height))
    )
    scene.resize(
      Math.max(1, Math.round(width * ratio)),
      Math.max(1, Math.round(height * ratio))
    )
  }

  function onVisibilityChange() {
    schedule()
  }

  function onMotionChange() {
    schedule()
  }

  function stopObserving() {
    resizeObserver?.disconnect()
    resizeObserver = undefined
    intersectionObserver?.disconnect()
    intersectionObserver = undefined
    document.removeEventListener('visibilitychange', onVisibilityChange)
    motionQuery?.removeEventListener?.('change', onMotionChange)
    canvas.value?.removeEventListener('webglcontextlost', degrade)
  }

  function releaseScene() {
    stop()
    stopObserving()
    scene?.dispose()
    scene = undefined
  }

  function degrade() {
    if (disposed) return
    releaseScene()
    fallback.value = true
  }

  // Capture the old bounds before the parent replaces its header and resets scroll.
  async function transitionLayout() {
    const el = host.value
    if (!el?.animate || motionQuery?.matches) return
    const before = el.getBoundingClientRect()
    animation?.cancel()
    await nextTick()
    if (!el.isConnected) return
    const after = el.getBoundingClientRect()
    if (!after.width || after.width === before.width) return
    const dx = before.x + before.width / 2 - after.x - after.width / 2
    const dy = before.y + before.height / 2 - after.y - after.height / 2
    const from =
      before.bottom < 0
        ? 'scale(.45)'
        : `translate(${dx}px,${dy}px) scale(${before.width / after.width})`
    animation = el.animate([{ transform: from }, { transform: 'none' }], {
      duration: 520,
      easing: 'cubic-bezier(.2,.75,.2,1)'
    })
  }

  watch([level, steps, map, compact, backdrop, dark, peopleMotion], schedule)

  onMounted(async () => {
    const el = canvas.value
    if (!el) return
    try {
      const context = el.getContext('webgl2', {
        alpha: true,
        antialias: true,
        powerPreference: 'low-power'
      })
      if (!context) return degrade()

      motionQuery =
        typeof window.matchMedia === 'function'
          ? window.matchMedia('(prefers-reduced-motion: reduce)')
          : undefined
      motionQuery?.addEventListener?.('change', onMotionChange)

      const { createGlobeScene } = await import('./worldGlobeScene.js')
      if (disposed) return
      scene = createGlobeScene(el, context, backdrop.value)
      el.addEventListener('webglcontextlost', degrade, { once: true })
      document.addEventListener('visibilitychange', onVisibilityChange)

      if (typeof IntersectionObserver === 'function') {
        intersectionObserver = new IntersectionObserver(([entry]) => {
          visible = entry.isIntersecting
          schedule()
        })
        intersectionObserver.observe(el)
      }
      if (typeof ResizeObserver === 'function') {
        resizeObserver = new ResizeObserver(measure)
        resizeObserver.observe(el)
      }
      measure()
      schedule()
    } catch {
      if (!disposed) degrade()
    }
  })

  onBeforeUnmount(() => {
    disposed = true
    animation?.cancel()
    releaseScene()
  })

  return { transitionLayout }
}
