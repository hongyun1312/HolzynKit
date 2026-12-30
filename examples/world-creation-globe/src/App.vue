<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import {
  DETAIL_STEP_CODES,
  LANDSCAPE,
  WorldCreationGlobe
} from '@holzyn/world-creation-globe'
import '@holzyn/world-creation-globe/style.css'

const mode = ref('progress')
const level = ref(LANDSCAPE)
const stepIndex = ref(7)
const peopleMotion = ref('auto')
const compact = ref(false)
const theme = ref('auto')
const simulateNoWebgl = ref(false)
const systemDark = ref(false)
const reducedMotion = ref(false)
const playing = ref(false)

let colorScheme
let motionQuery
let buildTimer

const nativeGetContext = HTMLCanvasElement.prototype.getContext

const steps = computed(() => DETAIL_STEP_CODES.slice(0, stepIndex.value))
const nextStep = computed(() => DETAIL_STEP_CODES[stepIndex.value] ?? '')
const levelPercent = computed(() => Math.round((level.value / LANDSCAPE) * 100))

// backdrop and simulated WebGL loss change construction-time scene details.
const componentKey = computed(() => `${mode.value}:${simulateNoWebgl.value}`)
const effectiveDark = computed(
  () =>
    mode.value === 'backdrop' &&
    (theme.value === 'dark' || (theme.value === 'auto' && systemDark.value))
)
const globeStyle = computed(() => ({
  '--hzk-globe-width':
    mode.value === 'backdrop'
      ? 'min(64vw, 50vh, 430px)'
      : 'min(72vw, 45vh, 370px)'
}))
const playLabel = computed(() => {
  if (playing.value) return 'Pause build'
  return level.value === LANDSCAPE ? 'Replay build' : 'Play build'
})
const motionLabel = computed(() =>
  reducedMotion.value ? 'Reduced motion is active' : 'Full motion'
)

function syncColorScheme() {
  systemDark.value = colorScheme?.matches ?? false
}

function syncMotion() {
  reducedMotion.value = motionQuery?.matches ?? false
  if (reducedMotion.value) stopBuild()
}

function chooseMode(nextMode) {
  stopBuild()
  mode.value = nextMode
}

function stopBuild() {
  clearInterval(buildTimer)
  buildTimer = undefined
  playing.value = false
}

function toggleBuild() {
  if (playing.value) return stopBuild()
  if (reducedMotion.value) return
  if (level.value === LANDSCAPE) level.value = 0
  playing.value = true
  buildTimer = setInterval(() => {
    if (level.value >= LANDSCAPE) return stopBuild()
    level.value += 1
  }, 520)
}

function addStep() {
  if (stepIndex.value < DETAIL_STEP_CODES.length) stepIndex.value += 1
}

function clearSteps() {
  stepIndex.value = 0
}

function setWebglAvailable(available) {
  HTMLCanvasElement.prototype.getContext = available
    ? nativeGetContext
    : function (type, ...args) {
        if (type === 'webgl2') return null
        return nativeGetContext.call(this, type, ...args)
      }
}

function onWebglToggle(event) {
  const blocked = event.target.checked
  setWebglAvailable(!blocked)
  simulateNoWebgl.value = blocked
}

function resetDemo() {
  stopBuild()
  setWebglAvailable(true)
  simulateNoWebgl.value = false
  mode.value = 'progress'
  level.value = LANDSCAPE
  stepIndex.value = 7
  peopleMotion.value = 'auto'
  compact.value = false
  theme.value = 'auto'
}

onMounted(() => {
  if (typeof window.matchMedia !== 'function') return
  colorScheme = window.matchMedia('(prefers-color-scheme: dark)')
  motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
  colorScheme.addEventListener?.('change', syncColorScheme)
  motionQuery.addEventListener?.('change', syncMotion)
  syncColorScheme()
  syncMotion()
})

onBeforeUnmount(() => {
  stopBuild()
  colorScheme?.removeEventListener?.('change', syncColorScheme)
  motionQuery?.removeEventListener?.('change', syncMotion)
  setWebglAvailable(true)
})
</script>

<template>
  <main class="demo-shell" :data-appearance="effectiveDark ? 'dark' : 'light'">
    <header class="demo-header">
      <div class="eyebrow">
        <span>HolzynKit</span>
        <span aria-hidden="true">/</span>
        <span>Vue 3 · Three.js</span>
      </div>
      <h1>WorldCreationGlobe</h1>
      <p>
        One square voxel world, reused as a progress illustration or a themed
        interface backdrop. It is decorative; the real world always comes from
        the generated result.
      </p>
    </header>

    <section class="demo-grid" aria-label="WorldCreationGlobe example">
      <div
        class="preview"
        :class="{ 'preview--backdrop': mode === 'backdrop' }"
      >
        <div v-if="mode === 'backdrop'" class="backdrop-art" aria-hidden="true">
          <span class="sun" />
          <span class="horizon horizon--back" />
          <span class="horizon horizon--mid" />
          <span class="horizon horizon--front" />
        </div>

        <div class="preview-label" aria-hidden="true">
          {{ mode === 'backdrop' ? 'Backdrop mode' : 'Progress mode' }}
        </div>

        <WorldCreationGlobe
          :key="componentKey"
          :level="level"
          :steps="steps"
          :people-motion="peopleMotion"
          :compact="mode === 'progress' && compact"
          :backdrop="mode === 'backdrop'"
          :theme="theme"
          :style="globeStyle"
        />

        <div class="preview-caption">
          <span v-if="mode === 'backdrop'">Slow orbit · theme-aware light</span>
          <span v-else>Detail {{ level }} of {{ LANDSCAPE }} · {{ steps.length }} step(s)</span>
          <span v-if="simulateNoWebgl" class="warning">
            {{ mode === 'backdrop' ? 'Static image fallback' : 'SVG fallback' }}
          </span>
        </div>
      </div>

      <aside class="controls" aria-label="Demo controls">
        <section class="control-group" aria-labelledby="presentation-title">
          <div class="group-heading">
            <h2 id="presentation-title">Presentation</h2>
            <span>Rebuilds the scene when changed</span>
          </div>
          <div class="segmented" role="group" aria-label="Presentation mode">
            <button
              type="button"
              :aria-pressed="mode === 'progress'"
              :class="{ active: mode === 'progress' }"
              @click="chooseMode('progress')"
            >
              Progress
            </button>
            <button
              type="button"
              :aria-pressed="mode === 'backdrop'"
              :class="{ active: mode === 'backdrop' }"
              @click="chooseMode('backdrop')"
            >
              Backdrop
            </button>
          </div>
          <p class="hint">
            Progress uses the 30 fps tier; backdrop uses 48 ms frames, slower
            rotation, and separate light levels for light and dark themes.
          </p>
        </section>

        <section
          v-if="mode === 'progress'"
          class="control-group"
          aria-labelledby="level-title"
        >
          <div class="group-heading">
            <h2 id="level-title">Detail level</h2>
            <output for="detail-level">{{ level }} / {{ LANDSCAPE }}</output>
          </div>
          <input
            id="detail-level"
            v-model.number="level"
            class="range"
            type="range"
            min="0"
            :max="LANDSCAPE"
            step="1"
            aria-describedby="level-hint"
            @input="stopBuild"
          />
          <progress
            :value="levelPercent"
            max="100"
            aria-label="Globe detail level"
          />
          <p id="level-hint" class="hint">
            The host owns text progress. The component exposes the visual state
            and never advances a task itself.
          </p>
          <button
            type="button"
            class="primary"
            :disabled="reducedMotion"
            @click="toggleBuild"
          >
            {{ playLabel }}
          </button>
        </section>

        <section class="control-group" aria-labelledby="people-title">
          <div class="group-heading">
            <h2 id="people-title">Village life</h2>
            <span>{{ reducedMotion ? 'Reduced motion' : 'Pixel characters' }}</span>
          </div>
          <div class="button-row motion-options">
            <button v-for="action in ['auto','walk','talk','wave','still']" :key="action"
              type="button" :disabled="reducedMotion" :aria-pressed="peopleMotion === action"
              @click="peopleMotion = action; stepIndex = Math.max(7, stepIndex); level = LANDSCAPE; stopBuild()">
              {{ action }}
            </button>
          </div>
        </section>

        <section class="control-group" aria-labelledby="steps-title">
          <div class="group-heading">
            <h2 id="steps-title">Completed steps</h2>
            <span>{{ stepIndex }} / {{ DETAIL_STEP_CODES.length }}</span>
          </div>
          <div class="button-row">
            <button
              type="button"
              :disabled="stepIndex === DETAIL_STEP_CODES.length"
              @click="addStep"
            >
              Add {{ nextStep || 'step' }}
            </button>
            <button type="button" class="ghost" :disabled="!stepIndex" @click="clearSteps">
              Clear
            </button>
          </div>
          <ul class="step-list" aria-label="Initialization step codes">
            <li
              v-for="(code, index) in DETAIL_STEP_CODES"
              :key="code"
              :class="{ done: index < stepIndex }"
            >
              <span aria-hidden="true">{{ index < stepIndex ? '✓' : '·' }}</span>
              {{ code }}
            </li>
          </ul>
        </section>

        <section
          v-if="mode === 'backdrop'"
          class="control-group"
          aria-labelledby="theme-title"
        >
          <div class="group-heading">
            <h2 id="theme-title">Backdrop theme</h2>
            <span>Applies to 3D lighting</span>
          </div>
          <div class="segmented" role="group" aria-label="Backdrop theme">
            <button
              type="button"
              :aria-pressed="theme === 'auto'"
              :class="{ active: theme === 'auto' }"
              @click="theme = 'auto'"
            >
              Auto
            </button>
            <button
              type="button"
              :aria-pressed="theme === 'light'"
              :class="{ active: theme === 'light' }"
              @click="theme = 'light'"
            >
              Light
            </button>
            <button
              type="button"
              :aria-pressed="theme === 'dark'"
              :class="{ active: theme === 'dark' }"
              @click="theme = 'dark'"
            >
              Dark
            </button>
          </div>
          <p class="hint">
            Auto follows the system color scheme and updates while mounted. No
            application theme store is required.
          </p>
        </section>

        <section class="control-group" aria-labelledby="options-title">
          <div class="group-heading">
            <h2 id="options-title">Options</h2>
            <span>Demonstration controls</span>
          </div>
          <label class="toggle" :class="{ disabled: mode === 'backdrop' }">
            <input
              v-model="compact"
              type="checkbox"
              :disabled="mode === 'backdrop'"
            />
            <span>
              <strong>Compact</strong>
              <small>Progress only: tighter width and immediate snapshots.</small>
            </span>
          </label>
          <label class="toggle">
            <input
              type="checkbox"
              :checked="simulateNoWebgl"
              @change="onWebglToggle"
            />
            <span>
              <strong>Simulate WebGL unavailable</strong>
              <small>Remounts with getContext('webgl2') returning null.</small>
            </span>
          </label>
          <div class="status-line">
            <span>Motion preference</span>
            <strong>{{ motionLabel }}</strong>
          </div>
          <button type="button" class="ghost reset" @click="resetDemo">
            Reset demo
          </button>
        </section>
      </aside>
    </section>
  </main>
</template>
