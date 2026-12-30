<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import {
  HOUSE_LEVELS,
  HOUSE_PALETTES,
  WorldCreationHouse,
  floorPlanStage
} from '@holzyn/world-creation-house'
import '@holzyn/world-creation-house/style.css'

const mode = ref('progress')
const level = ref(29)
const palette = ref('honey')
const stageNames = [
  'Shell',
  'Partitions',
  'Flooring',
  'Doors & windows',
  'Furniture',
  'Planters',
  'Residents'
]
const stage = computed(() => floorPlanStage(level.value))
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

const levelPercent = computed(() => Math.round((level.value / 29) * 100))

// backdrop and simulated WebGL loss change construction-time scene details.
const componentKey = computed(() => `${mode.value}:${simulateNoWebgl.value}`)
const effectiveDark = computed(
  () => mode.value === 'backdrop' && (theme.value === 'dark' || (theme.value === 'auto' && systemDark.value))
)
const houseStyle = { '--hzk-house-width': 'min(84vw, 65vh, 650px)' }
const playLabel = computed(() => {
  if (playing.value) return 'Pause build'
  return level.value === 29 ? 'Replay build' : 'Play build'
})
const motionLabel = computed(() => (reducedMotion.value ? 'Reduced motion is active' : 'Full motion'))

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

function selectLevel(value) {
  stopBuild()
  level.value = value
}

function selectMotion(action) {
  selectLevel(29)
  peopleMotion.value = action
}

function toggleBuild() {
  if (playing.value) return stopBuild()
  if (reducedMotion.value) return
  if (level.value === 29) level.value = 0
  playing.value = true
  buildTimer = setInterval(() => {
    if (level.value >= 29) return stopBuild()
    level.value = HOUSE_LEVELS.find((n) => n > level.value)
  }, 1350)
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
  level.value = 29
  palette.value = 'honey'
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
      <h1>WorldCreationHouse</h1>
      <p>
        Watch a three-bedroom home take shape. Replay the build to see the walls rise, the furniture arrive
        and the residents move in.
      </p>
    </header>

    <section class="demo-grid" aria-label="WorldCreationHouse example">
      <div class="preview" :class="{ 'preview--backdrop': mode === 'backdrop' }">
        <div v-if="mode === 'backdrop'" class="backdrop-art" aria-hidden="true">
          <span class="sun" />
          <span class="horizon horizon--back" />
          <span class="horizon horizon--mid" />
          <span class="horizon horizon--front" />
        </div>

        <div class="preview-label" aria-hidden="true">
          {{ mode === 'backdrop' ? 'Backdrop mode' : 'Progress mode' }}
        </div>

        <WorldCreationHouse
          :key="componentKey"
          :level="level"
          :palette="palette"
          :people-motion="peopleMotion"
          :compact="mode === 'progress' && compact"
          :backdrop="mode === 'backdrop'"
          :theme="theme"
          :style="houseStyle"
        />

        <div class="preview-caption">
          <span v-if="mode === 'backdrop'">Slow pan · theme-aware light</span>
          <span v-else>Target {{ stage }} of 7 · {{ stageNames[stage - 1] }}</span>
          <span v-if="simulateNoWebgl" class="warning"> Canvas projection </span>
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
          <p class="hint">Backdrop slows the camera and lets you adjust the light.</p>
        </section>

        <section v-if="mode === 'progress'" class="control-group" aria-labelledby="level-title">
          <div class="group-heading">
            <h2 id="level-title">Detail level</h2>
            <output for="detail-level">{{ level }} / 29</output>
          </div>
          <input
            id="detail-level"
            v-model.number="level"
            class="range"
            type="range"
            min="0"
            max="29"
            step="1"
            aria-describedby="level-hint"
            @input="stopBuild"
          />
          <progress :value="levelPercent" max="100" aria-label="House detail level" />
          <p id="level-hint" class="hint">Choose a milestone below or replay all seven stages.</p>
          <div class="milestones">
            <button
              v-for="(n, i) in HOUSE_LEVELS"
              :key="n"
              type="button"
              :aria-pressed="stage === i + 1"
              @click="selectLevel(n)"
            >
              {{ stageNames[i] }}
            </button>
          </div>
          <button type="button" class="primary" :disabled="reducedMotion" @click="toggleBuild">
            {{ playLabel }}
          </button>
        </section>

        <section class="control-group" aria-labelledby="people-title">
          <div class="group-heading">
            <h2 id="people-title">Residents</h2>
            <span>{{ reducedMotion ? 'Reduced motion' : 'Pixel characters' }}</span>
          </div>
          <div class="button-row motion-options">
            <button
              v-for="action in ['auto', 'walk', 'talk', 'wave', 'still']"
              :key="action"
              type="button"
              :disabled="reducedMotion || simulateNoWebgl"
              :aria-pressed="peopleMotion === action"
              @click="selectMotion(action)"
            >
              {{ action }}
            </button>
          </div>
        </section>

        <section class="control-group" aria-labelledby="palette-title">
          <div class="group-heading">
            <h2 id="palette-title">Furnishings</h2>
            <span>Three palettes</span>
          </div>
          <div class="segmented" role="group" aria-label="Palette">
            <button
              v-for="item in HOUSE_PALETTES"
              :key="item"
              type="button"
              :aria-pressed="palette === item"
              :class="{ active: palette === item }"
              @click="palette = item"
            >
              {{ item }}
            </button>
          </div>
        </section>
        <section v-if="mode === 'backdrop'" class="control-group" aria-labelledby="theme-title">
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
            Auto follows the system color scheme and updates while mounted. No application theme store is
            required.
          </p>
        </section>

        <section class="control-group" aria-labelledby="options-title">
          <div class="group-heading">
            <h2 id="options-title">Options</h2>
            <span>Demonstration controls</span>
          </div>
          <label class="toggle" :class="{ disabled: mode === 'backdrop' }">
            <input v-model="compact" type="checkbox" :disabled="mode === 'backdrop'" />
            <span>
              <strong>Compact</strong>
              <small>Jump to the target stage in a smaller view.</small>
            </span>
          </label>
          <label class="toggle">
            <input type="checkbox" :checked="simulateNoWebgl" @change="onWebglToggle" />
            <span>
              <strong>Simulate WebGL unavailable</strong>
              <small>Remounts with getContext('webgl2') returning null.</small>
            </span>
          </label>
          <div class="status-line">
            <span>Motion preference</span>
            <strong>{{ motionLabel }}</strong>
          </div>
          <button type="button" class="ghost reset" @click="resetDemo">Reset demo</button>
        </section>
      </aside>
    </section>
  </main>
</template>
