// Copyright (c) 2026 HONGYUN
// SPDX-License-Identifier: Apache-2.0

import type { DefineComponent } from 'vue'

export type PeopleMotion = 'auto' | 'walk' | 'talk' | 'wave' | 'still'

export type GlobeTheme = 'light' | 'dark' | 'auto'

export interface GlobeBlock {
  x: number
  y: number
  z: number
  w: number
  h: number
  d: number
  color: number
  wind?: number
}

export interface WorkflowNode {
  nodeId?: string
  status?: string
  [key: string]: unknown
}

export interface DraftProgressOptions {
  /** Defaults to `'c0_charter'`. Pass `null` to activate on any success. */
  activationNodeId?: string | null
}

export interface DraftProgress {
  done: number
  total: number
  percent: number
  level: number
}

export interface WorldCreationGlobeProps {
  /** Detail level of the fixed model, clamped to the integer range 0–29. */
  level?: number
  /** Completed step codes; duplicates are deduplicated. */
  steps?: readonly string[]
  /** Tighter presentation used while reviewing or adjusting a world. */
  compact?: boolean
  /** Motion of step-enabled people. Reduced motion always takes priority. */
  peopleMotion?: PeopleMotion
  /** Slow, theme-aware presentation intended for a background container. */
  backdrop?: boolean
  /** Immutable world-space blocks replacing the fixed model while non-null. */
  map?: readonly GlobeBlock[] | null
  /** Light/dark backdrop lighting; `auto` follows the system color scheme. */
  theme?: GlobeTheme
}

export interface WorldCreationGlobeExpose {
  transitionLayout(): Promise<void>
}

export declare const LANDSCAPE: 29
export declare const DETAIL_STEP_CODES: readonly string[]

export declare const WorldCreationGlobe: DefineComponent<WorldCreationGlobeProps>
export type WorldCreationGlobeInstance = InstanceType<typeof WorldCreationGlobe> &
  WorldCreationGlobeExpose

export declare function globeBlocks(level?: number, steps?: readonly string[]): GlobeBlock[]

export declare function draftProgress(
  nodes?: readonly WorkflowNode[],
  expected?: number,
  finished?: boolean,
  options?: DraftProgressOptions
): DraftProgress

export default WorldCreationGlobe
