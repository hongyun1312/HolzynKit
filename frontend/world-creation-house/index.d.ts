// Copyright (c) 2026 HONGYUN
// SPDX-License-Identifier: Apache-2.0

import type { DefineComponent } from 'vue'

export type PeopleMotion = 'auto' | 'walk' | 'talk' | 'wave' | 'still'

export type HouseTheme = 'light' | 'dark' | 'auto'

export type HousePalette = 'honey' | 'sage' | 'marine'
export type HouseStage = 1 | 2 | 3 | 4 | 5 | 6 | 7

export interface WorldCreationHouseProps {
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
  palette?: HousePalette
  /** Light/dark lighting; `auto` follows the system color scheme. */
  theme?: HouseTheme
}

export interface WorldCreationHouseExpose {
  transitionLayout(): Promise<void>
}

export declare const HOUSE_LEVELS: readonly [0, 4, 6, 8, 9, 22, 29]
export declare const HOUSE_PALETTES: readonly HousePalette[]
export declare function floorPlanStage(level?: number, steps?: readonly string[]): HouseStage

export declare const WorldCreationHouse: DefineComponent<WorldCreationHouseProps>
export type WorldCreationHouseInstance = InstanceType<typeof WorldCreationHouse> & WorldCreationHouseExpose

export default WorldCreationHouse
