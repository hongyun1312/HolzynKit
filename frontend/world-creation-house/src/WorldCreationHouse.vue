<!--
  Copyright (c) 2026 HONGYUN
  SPDX-License-Identifier: Apache-2.0
-->
<template>
  <div
    ref="host"
    class="hzk-house"
    :class="{ 'hzk-house--compact': compact }"
    :data-level="normalizedLevel"
    :data-stage="stage"
    :data-renderer="fallback ? 'canvas' : 'webgl'"
    aria-hidden="true"
  >
    <canvas v-if="!fallback" ref="canvas" />
    <canvas v-else key="projection" ref="projection" width="960" height="720" />
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watchEffect } from 'vue'
import { paintHouse } from './paintHouse.js'
import { useHouseRuntime } from './useHouseRuntime.js'
import { buildHouse, floorPlanStage, HOUSE_PALETTES } from './worldHouseModel.js'

defineOptions({ name: 'WorldCreationHouse' })

const props = defineProps({
  /** Detail level of the fixed model, clamped to the integer range 0–29. */
  level: { type: Number, default: 29 },
  /** Completed step codes. Duplicates are ignored and a null value becomes []. */
  steps: { type: Array, default: () => [] },
  /** A tighter presentation used while reviewing or adjusting a world. */
  compact: Boolean,
  peopleMotion: {
    type: String,
    default: 'auto',
    validator: (value) => ['auto', 'walk', 'talk', 'wave', 'still'].includes(value)
  },
  /** A slow, theme-aware presentation intended for a background container. */
  backdrop: Boolean,
  palette: {
    type: String,
    default: 'honey',
    validator: (value) => HOUSE_PALETTES.includes(value)
  },
  /** Light or dark lighting. `auto` follows the system color scheme. */
  theme: {
    type: String,
    default: 'auto',
    validator: (value) => ['light', 'dark', 'auto'].includes(value)
  }
})

const host = ref(null)
const canvas = ref(null)
const fallback = ref(false)
const prefersDark = ref(false)
let colorScheme

function syncColorScheme() {
  prefersDark.value = colorScheme?.matches ?? false
}

onMounted(() => {
  if (typeof window.matchMedia !== 'function') return
  colorScheme = window.matchMedia('(prefers-color-scheme: dark)')
  syncColorScheme()
  colorScheme.addEventListener?.('change', syncColorScheme)
})

onBeforeUnmount(() => {
  colorScheme?.removeEventListener?.('change', syncColorScheme)
})

const normalizedLevel = computed(() => {
  const value = props.level
  if (!Number.isFinite(value)) return 29
  return Math.min(29, Math.max(0, Math.round(value)))
})

const stage = ref(1)
const ready = ref(false)
const reduced = ref(false)
const projection = ref(null)
const blocks = computed(() => buildHouse(props.palette))
const limit = computed(() => floorPlanStage(normalizedLevel.value, props.steps))
watchEffect((cleanup) => {
  if (!ready.value) return
  if (reduced.value || props.compact || stage.value > limit.value) stage.value = limit.value
  if (stage.value === limit.value) return
  const timer = setTimeout(() => stage.value++, 700)
  cleanup(() => clearTimeout(timer))
})
watchEffect(
  () => {
    if (projection.value) paintHouse(projection.value, blocks.value, stage.value)
  },
  { flush: 'post' }
)
const compact = computed(() => props.compact)
const backdrop = computed(() => props.backdrop)
const dark = computed(() => props.theme === 'dark' || (props.theme === 'auto' && prefersDark.value))

const { transitionLayout } = useHouseRuntime({
  host,
  canvas,
  fallback,
  peopleMotion: computed(() => props.peopleMotion),
  blocks,
  stage,
  ready,
  reduced,
  compact,
  backdrop,
  dark
})

defineExpose({ transitionLayout })
</script>

<style scoped>
.hzk-house {
  flex: none;
  position: relative;
  margin: 0 auto;
  width: var(--hzk-house-width, clamp(220px, 38vh, 420px));
  max-width: 100%;
  aspect-ratio: 4/3;
  pointer-events: none;
}
.hzk-house--compact {
  width: var(--hzk-house-compact-width, 126px);
}
.hzk-house:not([data-level='0'])::before {
  content: '';
  position: absolute;
  inset: 82% 14% 0;
  background: radial-gradient(
    ellipse,
    var(--hzk-house-shadow-color, rgba(30, 93, 125, 0.19)),
    transparent 70%
  );
}
.hzk-house canvas {
  display: block;
  position: relative;
  width: 100%;
  height: 100%;
}
@media (max-width: 560px), (max-height: 700px) {
  .hzk-house {
    width: var(--hzk-house-width, 172px);
  }
  .hzk-house--compact {
    width: var(--hzk-house-compact-width, 90px);
  }
}
</style>
