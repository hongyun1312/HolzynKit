<!--
  Copyright (c) 2026 HONGYUN
  SPDX-License-Identifier: Apache-2.0
-->
<template>
  <div
    ref="host"
    class="hzk-globe"
    :class="{ 'hzk-globe--compact': compact }"
    :data-level="normalizedLevel"
    aria-hidden="true"
  >
    <canvas v-if="!fallback" ref="canvas" />
    <img v-else-if="backdrop && !map" :src="fallbackImage" alt="" />
    <svg v-else-if="!map" viewBox="0 0 136 112" fill="none">
      <g v-if="!normalizedLevel" fill="#64a9c1">
        <circle
          v-for="i in 42"
          :key="i"
          :cx="68 + Math.cos(i * 2.4) * (14 + i * 0.8)"
          :cy="56 + Math.sin(i * 2.4) * (12 + i * 0.6)"
          r="1"
        />
      </g>
      <g v-else>
        <path
          d="M24 35 68 13 112 35 68 57Z"
          :fill="normalizedLevel < 4 ? '#d7e5eb' : '#8ad480'"
        />
        <path
          d="M24 35 68 57V103L24 81Z"
          :fill="normalizedLevel < 3 ? '#a0bbcd' : '#238ccc'"
        />
        <path
          d="M112 35 68 57V103L112 81Z"
          :fill="normalizedLevel < 3 ? '#829db5' : '#196da7'"
        />
        <path
          v-if="normalizedLevel >= 2"
          d="M24 41 41 49V57L55 64V76L44 71V81L34 76V60L24 55ZM112 51 89 62V70L79 75V88L98 79V72L112 65Z"
          :fill="normalizedLevel < 4 ? '#c2d6da' : '#64bc7f'"
        />
        <path
          v-if="normalizedLevel >= 3"
          d="M43 25 68 37 75 33 94 44"
          stroke="#49bfe5"
          stroke-width="6"
        />
        <path
          v-if="normalizedLevel >= 12"
          d="M37 37 48 20 57 37ZM60 27 70 10 80 27Z"
          fill="#248c69"
        />
        <path v-if="normalizedLevel >= 22" d="M79 23H93V36H79Z" fill="#ffedc7" />
        <path v-if="normalizedLevel >= 22" d="M75 24 86 14 97 24Z" fill="#eb6647" />
        <path
          v-if="normalizedSteps.includes('cast')"
          d="M63 35v10m7-8v10"
          stroke="#e48938"
          stroke-width="4"
        />
      </g>
    </svg>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import fallbackImage from './assets/globe-still.webp'
import { useGlobeRuntime } from './useGlobeRuntime.js'
import { LANDSCAPE } from './worldGlobeModel.js'

defineOptions({ name: 'WorldCreationGlobe' })

const props = defineProps({
  /** Detail level of the fixed model, clamped to the integer range 0–29. */
  level: { type: Number, default: LANDSCAPE },
  /** Completed step codes. Duplicates are ignored and a null value becomes []. */
  steps: { type: Array, default: () => [] },
  /** A tighter presentation used while reviewing or adjusting a world. */
  compact: Boolean,
  peopleMotion: {
    type: String,
    default: 'auto',
    validator: value => ['auto', 'walk', 'talk', 'wave', 'still'].includes(value)
  },
  /** A slow, theme-aware presentation intended for a background container. */
  backdrop: Boolean,
  /** Immutable world-space blocks that replace the fixed model while non-null. */
  map: { type: Array, default: null },
  /** Light or dark backdrop lighting. `auto` follows the system color scheme. */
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
  if (!Number.isFinite(value)) return LANDSCAPE
  return Math.min(LANDSCAPE, Math.max(0, Math.round(value)))
})

const normalizedSteps = computed(() => {
  if (!Array.isArray(props.steps)) return []
  return [...new Set(props.steps.filter((step) => typeof step === 'string'))]
})

const normalizedMap = computed(() => (Array.isArray(props.map) ? props.map : null))
const compact = computed(() => props.compact)
const backdrop = computed(() => props.backdrop)
const dark = computed(
  () => props.theme === 'dark' || (props.theme === 'auto' && prefersDark.value)
)

const { transitionLayout } = useGlobeRuntime({
  host,
  canvas,
  fallback,
  peopleMotion: computed(() => props.peopleMotion),
  level: normalizedLevel,
  steps: normalizedSteps,
  map: normalizedMap,
  compact,
  backdrop,
  dark
})

defineExpose({ transitionLayout })
</script>

<style scoped>
.hzk-globe {
  flex: none;
  position: relative;
  margin: 0 auto;
  width: var(--hzk-globe-width, clamp(172px, 28vh, 274px));
  max-width: 100%;
  aspect-ratio: 17/14;
  pointer-events: none;
}
.hzk-globe--compact {
  width: var(--hzk-globe-compact-width, 126px);
}
.hzk-globe:not([data-level='0'])::before {
  content: '';
  position: absolute;
  inset: 87% 22% 0;
  background: radial-gradient(
    ellipse,
    var(--hzk-globe-shadow-color, rgba(30, 93, 125, 0.19)),
    transparent 70%
  );
}
.hzk-globe canvas,
.hzk-globe img,
.hzk-globe svg {
  display: block;
  position: relative;
  width: 100%;
  height: 100%;
}
@media (max-width: 560px), (max-height: 700px) {
  .hzk-globe {
    width: var(--hzk-globe-width, 172px);
  }
  .hzk-globe--compact {
    width: var(--hzk-globe-compact-width, 90px);
  }
}
</style>
