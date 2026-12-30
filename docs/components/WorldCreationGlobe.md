# WorldCreationGlobe

[English](#english) | [简体中文](#简体中文)

![WorldCreationGlobe in the interactive Vite example](../assets/world-creation-globe-demo.png)

**Package:** [`@holzyn/world-creation-globe`](https://www.npmjs.com/package/@holzyn/world-creation-globe) · **Version:** 0.1.1 · **License:** Apache-2.0

## English

### Overview

`WorldCreationGlobe` is a reusable Vue 3 illustration of a square voxel world. It serves two roles with the same fixed landscape: a progress illustration for world creation, and a slower, theme-aware background. The globe communicates the shape of the result; the actual world is always defined by the generated result and map data supplied by the host.

The package is deliberately independent of HolzynActor. It does not import an application theme store, router, i18n instance, global CSS variable set, or backend client. It exports a Vue component, a framework-independent landscape model, and a small progress helper. Three.js is loaded only after a browser mounts the component.

The default model, the `level`, `steps`, `compact`, `backdrop`, and `map` props, and the `transitionLayout()` method keep the behavior of the upstream HolzynActor component. The host-facing changes are a `theme` prop, package-local styling, SSR-safe browser access, hardened input handling, and optional configuration for the progress helper.

### Package layout

| Path | Purpose |
| --- | --- |
| [`src/WorldCreationGlobe.vue`](../../frontend/world-creation-globe/src/WorldCreationGlobe.vue) | Vue wrapper, props, theme resolution, SVG fallback, and sizing styles |
| [`src/useGlobeRuntime.js`](../../frontend/world-creation-globe/src/useGlobeRuntime.js) | Browser-only lifecycle: WebGL setup, frame pacing, visibility, resize, and FLIP transition |
| [`src/worldGlobeScene.js`](../../frontend/world-creation-globe/src/worldGlobeScene.js) | Lazy Three.js scene, instancing, lighting, cloud rotation, and resource disposal |
| [`src/worldGlobeModel.js`](../../frontend/world-creation-globe/src/worldGlobeModel.js) | Framework-independent fixed landscape, step details, and progress helper |
| [`src/assets/globe-still.webp`](../../frontend/world-creation-globe/src/assets/globe-still.webp) | Static image used by backdrop mode when WebGL is unavailable |
| [`index.d.ts`](../../frontend/world-creation-globe/index.d.ts) | Public TypeScript declarations |
| [`examples/world-creation-globe`](../../examples/world-creation-globe/src/App.vue) | Runnable Vite demonstration |

### Requirements and installation

- **Runtime peers:** Vue `^3.5.0` and Three.js `^0.188.0`.
- **Local build:** Node.js 20.19 or newer and pnpm 11. The workspace pins `pnpm@11.28.5` and Vite 8.
- **Browser:** A modern ES-module browser. WebGL 2 is optional; the documented static fallbacks take over when it is unavailable.

Install the published package with its peers. Check the registry for the latest published version.

```sh
pnpm add vue@^3.5 three@^0.188 @holzyn/world-creation-globe
```

Import the package styles once in the host entry or in the component that uses it:

```js
import '@holzyn/world-creation-globe/style.css'
```

To work from this repository instead, install the workspace dependencies and start the example:

```sh
pnpm install
pnpm dev
```

`pnpm dev` first rebuilds the library in `frontend/world-creation-globe`, then starts the Vite example from `examples/world-creation-globe`. `pnpm build` builds both the library and the example.

### Quick start

```vue
<script setup>
import WorldCreationGlobe from '@holzyn/world-creation-globe'
import '@holzyn/world-creation-globe/style.css'
</script>

<template>
  <WorldCreationGlobe :steps="['worldview', 'locations', 'cast']" />
</template>
```

The example above uses the default full landscape, `level="29"`. A world workflow can pass its own computed level and completed step codes instead:

```vue
<WorldCreationGlobe
  :level="snapshot.level"
  :steps="completedSteps"
  :theme="appearance"
  :backdrop="isBackground"
/>
```

### Public API

#### Props

| Prop | Type | Default | Behavior |
| --- | --- | --- | --- |
| `level` | `number` | `29` | Detail level of the fixed model. Values are rounded and clamped to `0–29`; a non-numeric value falls back to the default. |
| `steps` | `string[]` | `[]` | Completed step codes. Duplicates and non-string entries are ignored. Steps add detail but do not change numeric progress. |
| `compact` | `boolean` | `false` | Uses the tighter presentation and applies pending growth to the current snapshot instead of waiting for the normal reveal interval. |
| `backdrop` | `boolean` | `false` | Uses slower rotation, 48 ms frame gating, theme-aware lighting, and a 1024 × 1024 shadow map. The parent controls size and background scenery. |
| `map` | `GlobeBlock[] \| null` | `null` | When non-null, replaces the fixed model with an immutable block snapshot. An empty array clears the illustration; `null` restores the fixed model. |
| `theme` | `'light' \| 'dark' \| 'auto'` | `'auto'` | Selects backdrop lighting. `auto` follows `prefers-color-scheme: dark` and reacts to changes while mounted. It does not affect the fixed model in progress mode. |

The component emits no events and exposes no slots. It is an illustration, not a form control.

#### Exposed method

`transitionLayout()` performs a FLIP size transition around a parent layout change:

```js
const globe = ref(null)

watch(phase, () => {
  // Do not await this before the state change: the method captures the old
  // bounds synchronously, then measures the new layout after nextTick().
  globe.value?.transitionLayout()
})
```

Call it in the same tick as the state change that moves the globe, commonly from a default pre-flush `watch`. It uses the Web Animations API when available, does nothing when the width is unchanged or reduced motion is requested, and never blocks the host's state update.

#### Package exports

```js
import WorldCreationGlobe, {
  DETAIL_STEP_CODES,
  LANDSCAPE,
  draftProgress,
  globeBlocks
} from '@holzyn/world-creation-globe'
```

- The default export and the named `WorldCreationGlobe` export are the same component.
- `LANDSCAPE` is `29`, the highest fixed-model detail level.
- `DETAIL_STEP_CODES` is the frozen list of eleven setup-step codes supported by the fixed model.
- `globeBlocks(level = LANDSCAPE, steps = [])` returns a fresh array of immutable block descriptions for the fixed model.
- `draftProgress(nodes, expected, finished, options)` derives a display snapshot from workflow-like job nodes; see [Progress](#progress-and-draftprogress).

### Sizing and styling

The component root has the class `hzk-globe`; compact mode adds `hzk-globe--compact`. The root is `position: relative`, has a `17 / 14` aspect ratio, is capped by `max-width: 100%`, does not accept pointer input, and never changes the host's layout flow unexpectedly beyond its own box.

The built stylesheet is `@holzyn/world-creation-globe/style.css`. The main customization hooks are CSS custom properties, which can be passed through the component's `style` attribute or set by a parent selector:

| Custom property | Default | Meaning |
| --- | --- | --- |
| `--hzk-globe-width` | `clamp(172px, 28vh, 274px)` | Normal width. Falls back to `172px` at viewport width ≤ 560px or height ≤ 700px. |
| `--hzk-globe-compact-width` | `126px` | Compact width. Falls back to `90px` at the same small-viewport breakpoints. |
| `--hzk-globe-shadow-color` | `rgba(30, 93, 125, 0.19)` | Color of the contact-shadow ellipse below the model; it is hidden at level `0`. |

```vue
<WorldCreationGlobe
  style="--hzk-globe-width: 380px; --hzk-globe-shadow-color: transparent"
/>
```

An explicit custom-property value continues to win at the responsive breakpoints because the breakpoint values are defaults for the same variables. Other visual adjustments can target `.hzk-globe`, while the component's private SVG/fallback structure should not be treated as a public API.

### Progress and `draftProgress`

The fixed landscape has 30 states, `0` through `29`. The host may drive `level` from any source; the component never polls, fetches, or advances progress.

| Level / trigger | Visible result |
| --- | --- |
| `0` | Only small floating particles are shown; the fixed solid model is empty. |
| Activation node succeeds | Particles converge into a single untextured base cube (`level 1`). |
| Second through fourth successes | Relief, water channels, and the first terrain colors appear; by `level 4` the coloured landscape base is present. |
| Remaining successes | Coast, waterfalls, ice, clouds, snowy peaks, forests, autumn trees, buildings, bridges, terraces, residents, and other details appear progressively through `level 29`. |
| `finished` is true | `draftProgress()` reports `level 29` and `percent 100`, regardless of node count. |

Parallel completions are allowed. The model catches up without delaying the host's progress indicator.

#### `draftProgress(nodes, expected, finished, options)`

`nodes` is an array of workflow-like objects with `nodeId` and `status`. Only the latest status for each truthy `nodeId` counts. Only `succeeded` counts as complete.

```js
const snapshot = draftProgress(nodes, 13, false)
// { done, total, percent, level }
```

- `expected` is the expected workflow-node count. `total` is `max(expected, number of unique nodeIds)`.
- `percent` is `0` when there are no nodes; otherwise it is capped at `99` until `finished` is true.
- If `done <= 4`, detail follows `done`; otherwise `detail = 4 + floor((done - 4) * 25 / (total - 4))`.
- By default, the fixed landscape only starts growing after a node with id `c0_charter` succeeds. For another workflow, pass its first-node id:

```js
const snapshot = draftProgress(nodes, expected, finished, {
  activationNodeId: 'my_first_node'
})
```

Pass `activationNodeId: null` to activate on any successful node. The fourth argument is optional, so previous three-argument calls remain compatible. The helper is optional convenience: hosts can compute `level` themselves or use `globeBlocks()` directly.

#### Fixed step details

`steps` adds illustration detail without changing `level` or `percent`. Codes are order-independent, duplicate-safe, and take effect once the solid model exists (`level >= 2`). The fixed model's optional details are:

| Step code | Added detail |
| --- | --- |
| `worldview` | A small pine near the village |
| `locations` | A blue-roofed house |
| `cast` | A resident in orange |
| `characters` | A resident in crimson |
| `npcs` | Two more residents |
| `relations` | A wooden footbridge |
| `family` | A family member |
| `world_map` | A landmark flag |
| `world_time` | An extra cloud |
| `macro` | Another building |
| `knowledge` | Another cloud |

Use `DETAIL_STEP_CODES` as the canonical order. These code names are optional hallmarks of the fixed landscape rather than a required project taxonomy.

### External map snapshots

`map` is the route to real generated-world data. The component accepts only finished, display-ready boxes; it does not parse map model text, read a save file, or subscribe to a task stream.

```vue
<WorldCreationGlobe :map="snapshot" :theme="appearance" />
```

```js
const snapshot = [
  { x: 0, y: 0, z: 0, w: 14, h: 14, d: 14, color: 0x247bc3 },
  { x: 2, y: 7.5, z: -1, w: 4, h: 1, d: 3, color: 0x68bc79 }
]
```

#### Block contract

| Field | Rule |
| --- | --- |
| `x`, `y`, `z` | Box center in local coordinates. Y points up; the full ocean base spans `[-7, 7]` on each axis. |
| `w`, `h`, `d` | Positive box extents along X, Y, and Z. |
| `color` | A 24-bit RGB integer, for example `0x68bc79`. |
| `wind` | Optional flag used internally for the fixed model's clouds. It is ignored for external snapshots. |

`map` replaces the fixed model completely. Replacing an array with `null` restores the fixed model; replacing it with `[]` clears the illustration. Treat snapshots as immutable and assign a new array rather than mutating one in place. The map adapter, not the renderer, is responsible for merging terrain, water, buildings, and residents into a display-ready snapshot and for validating finite numbers, positive extents, color range, and count limits.

Map data that is still loading should be `null`. Before supplying data, the host should associate it with a world ID, task ID, and revision, discard stale results, scale world coordinates into the local `[-7, 7]` base, merge adjacent same-colour cells when useful, and downsample to the display budget. Fixed-model clouds and particles are never mixed into an external snapshot. Large-map chunking, incremental updates, and non-WebGL previews of real maps are host responsibilities; the component intentionally leaves an external map blank without WebGL rather than substituting unrelated art.

### Rendering, performance, and fallbacks

- The fixed landscape uses a 42 × 42 top grid and four matching side faces with shared cell heights and colors across folds. Adjacent bands are merged before GPU upload.
- Three.js r188 renders one `InstancedMesh` of unit boxes with per-instance transforms and colors. Only the wind-driven tail of the instance buffer is updated while terrain is stable. The orthographic camera looks from roughly 37° above the horizon.
- Progress mode gates frames at 32 ms (about 31 fps) and rotates at `0.195 rad/s`; backdrop mode gates at 48 ms (about 21 fps) and rotates at `0.061 rad/s`, roughly one turn per 103 seconds. The shadow map is 512 × 512 in progress mode and 1024 × 1024 in backdrop mode.
- Canvas resolution is capped by a device-pixel-ratio target of 1.5–2 and a budget of 1.2 million pixels. This keeps render cost bounded on high-density screens while keeping edges crisp.
- Rendering pauses while the document is hidden or an `IntersectionObserver` reports the canvas offscreen. Resize is observed; hidden-frame schedules stop; unmount cancels animation frames, disconnects observers and listeners, and disposes the shadow map, geometry, material, instanced mesh, and renderer.
- The Three.js scene is imported dynamically only after mount, so it remains a separate lazy chunk.
- When `prefers-reduced-motion: reduce` is active, the current state is drawn once instead of starting the animation loop. A later prop change draws the new state once. The `transitionLayout()` animation is skipped.

WebGL failure handling is intentionally simple and deterministic:

| Situation | Progress mode | Backdrop mode | External `map` |
| --- | --- | --- | --- |
| WebGL 2 unavailable, context lost, scene init failure, or a draw exception | Inline SVG of the current detail state | Bundled `globe-still.webp` | Empty illustration |

The static fallback remains for that mounted instance; remount to retry WebGL. The SVG and image are decorative and `aria-hidden` like the WebGL canvas.

### Accessibility, SSR, and internationalization

- The root is always `aria-hidden="true"` and `pointer-events: none`. It is a decorative image; the host must expose the real status text, a labelled `<progress>`/progress bar, action buttons, and any error information in accessible DOM.
- The component contains no user-facing strings, so it has no i18n dependency and needs no language setup.
- `prefers-reduced-motion` and `prefers-color-scheme` are the only user-preference inputs. Both are read on the client and listened to while mounted.
- Module evaluation does not access `window`, `document`, or `matchMedia`. Server rendering can emit the component markup; WebGL, observers, and media-query listeners start in `onMounted`.
- The root accepts normal Vue fallthrough attributes such as `class` and `style`, which is the intended way to customize size or shadow color.

### Example

The runnable example is in [`examples/world-creation-globe`](../../examples/world-creation-globe/src/App.vue). From the repository root:

```sh
pnpm install
pnpm dev
```

Open the URL Vite prints (normally `http://localhost:5173/`). The demo includes:

- a slider and a play/replay control for the 0–29 detail levels;
- incremental setup-step details with repeat-safe codes;
- progress and backdrop presentations, including a backdrop-specific theme selector;
- compact mode, reduced-motion detection, and a simulated WebGL-unavailable path that shows the SVG and static-image fallbacks;
- the same illustrative rules documented above, with the progress readout kept in host DOM rather than inside the component.

The screenshot at the top of this document was captured from this example in production preview mode.

### Character motion in 0.1.1

Use `<WorldCreationGlobe :steps="['cast','characters','npcs','family']" people-motion="auto" />`. From level 2 the four steps add one, one, two and one villager respectively. Two pairs approach, greet and take turns speaking. The fifth explores the opposite bank. The example lets you isolate each action. The speech indicator is decorative and contains no text or audio.

| `peopleMotion` | Behavior |
| --- | --- |
| `auto` (default) | Staggered 12-second routines |
| `walk` | Follow short routes with opposing arm and leg swings |
| `wave` | Raise a hand and wave |
| `talk` | Face a partner, nod and alternate speech markers |
| `still` | Stand still while the globe orbits |

Reduced motion takes precedence. Custom maps and fallbacks keep their own content. The character batch is separate from terrain and clouds. Switching actions preserves the renderer, progress and static `globeBlocks()` API. Run `pnpm test` and `pnpm build` before packing.

### Verification and compatibility baseline (0.1.0)

The package and example were built and rendered on **2026-12-30**. The live npm `latest` dist-tags at that time were Vue **3.5.48** (Vue 3.6.0-rc.21 was a release candidate, not used), Three.js **0.188.0**, Vite **8.4.6**, and `@vitejs/plugin-vue` **6.1.2**. The peer ranges in [`package.json`](../../frontend/world-creation-globe/package.json) follow the supported lines `vue ^3.5.0` and `three ^0.188.0`.

Verification performed for this extraction:

- A block-for-block comparison against the upstream model passed for 3,327 fixed-model cases across all 30 levels and varied step sets, plus 40 progress-helper cases and edge-input checks.
- `pnpm build` succeeded with Vite 8.4.6 for both the library and example using the bundled Three.js and Vue versions.
- Headless Microsoft Edge produced a WebGL 2 canvas for the production example at the initial full landscape (29 / 29), performed detail changes, compact sizing, backdrop mode, dark/light/auto lighting, simulated WebGL loss, and reduced-motion behavior, with no console errors. The 390, 360, and 320 px mobile layouts were also checked for horizontal overflow.
- The Vite production preview screenshot in [`docs/assets/world-creation-globe-demo.png`](../assets/world-creation-globe-demo.png) shows the rendered square voxel landscape.
- The npm registry lists `latest` as `0.1.0`, the published tarball matches the preflight SHA-1 (`7d11c590405736dcb704c094b5faabe6be52a76d`), and installing the package from the registry resolved all 11 files and exposed the component, helper functions, types, and stylesheet.


Useful official references reviewed for this release:

- [Three.js InstancedMesh documentation](https://threejs.org/docs/pages/InstancedMesh.html) and [r188 InstancedMesh source](https://github.com/mrdoob/three.js/blob/r188/src/objects/InstancedMesh.js#L19-L24)
- [Vue.js releases and compatibility notes](https://vuejs.org/about/releases)
- [Vite library mode and dependency externalization](https://vite.dev/guide/build.html#library-mode)
- npm registry metadata: [Vue](https://www.npmjs.com/package/vue), [Three.js](https://www.npmjs.com/package/three), [Vite](https://www.npmjs.com/package/vite), and [@vitejs/plugin-vue](https://www.npmjs.com/package/@vitejs/plugin-vue)
- [MDN: prefers-reduced-motion](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion)
- [MDN: prefers-color-scheme](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-color-scheme)
- [Apache License 2.0](https://www.apache.org/licenses/LICENSE-2.0)

### Changes from the HolzynActor component

The implementation was extracted from HolzynActor revision [`7793158ec`](https://github.com/hongyun1312/HolzynActor/commit/7793158ecff571b1df3927b114ca9f67b9d1fad8) (2026-12-29). The fixed-model geometry, step details, framing, default look, and core prop semantics are unchanged. The following structural changes make the component standalone:

- Removed `@/shared/theme`, Vue i18n, HolzynActor paths, and global application styling. Backdrop lighting now comes from the explicit `theme` prop; `auto` uses the system color scheme.
- Moved browser setup and lifecycle out of the Vue SFC into `useGlobeRuntime.js`. `window`/`document` access is no longer performed during setup, so SSR is safe.
- Extended the progress helper with a configurable activation node while keeping the original three-argument call compatible, and exported `DETAIL_STEP_CODES` and `globeBlocks()`.
- Normalized level, steps, map, theme, and context inputs; added guarded observers; added initial sizing, dynamic backdrop shadow budget, and cleanup.
- Replaced the hard-coded asset path with a package-local asset, prefixed the root class as `hzk-globe`, and exposed width/compact-width/shadow-color custom properties.
- Removed the visible-app coupling: the component contains no language strings, API requests, polling, router access, or save-file access.
- Distributed the shared component under Apache-2.0 as part of HolzynKit; application code in HolzynActor retains its AGPL-3.0-only licensing.

---

## 简体中文

### 概述

`WorldCreationGlobe` 是一个可复用的 Vue 3 方形体素世界插画。同一套固定景观承担两种用途：世界生成过程的进度插画，以及转动更慢、随主题调整光照的界面背景。地球只表达结果的大致形态；真实世界始终以生成结果和宿主提供的地图数据为准。

该组件包有意与 HolzynActor 解耦：不导入应用主题状态、路由、国际化实例、全局 CSS 变量或后端客户端。包内导出 Vue 组件、与框架无关的地形模型和一个小型进度助手。Three.js 仅在浏览器挂载组件后才按需加载。

默认模型、`level`、`steps`、`compact`、`backdrop`、`map` 属性以及 `transitionLayout()` 方法保留 HolzynActor 原组件的行为。面向宿主的改动包括：新增 `theme` 属性、包内独立的样式与资源、SSR 安全的浏览器访问、更稳健的输入处理，以及进度助手的可选配置。

### 包结构

| 路径 | 职责 |
| --- | --- |
| [`src/WorldCreationGlobe.vue`](../../frontend/world-creation-globe/src/WorldCreationGlobe.vue) | Vue 封装、属性、主题解析、SVG 降级和尺寸样式 |
| [`src/useGlobeRuntime.js`](../../frontend/world-creation-globe/src/useGlobeRuntime.js) | 仅浏览器端的生命周期：WebGL 初始化、帧率节流、可见性、缩放与 FLIP 过渡 |
| [`src/worldGlobeScene.js`](../../frontend/world-creation-globe/src/worldGlobeScene.js) | 按需加载的 Three.js 场景、实例化、光照、云团旋转与资源释放 |
| [`src/worldGlobeModel.js`](../../frontend/world-creation-globe/src/worldGlobeModel.js) | 与框架无关的固定地形、步骤细节与进度助手 |
| [`src/assets/globe-still.webp`](../../frontend/world-creation-globe/src/assets/globe-still.webp) | WebGL 不可用时，背景模式使用的静态图 |
| [`index.d.ts`](../../frontend/world-creation-globe/index.d.ts) | 公共 TypeScript 类型声明 |
| [`examples/world-creation-globe`](../../examples/world-creation-globe/src/App.vue) | 可运行的 Vite 演示 |

### 运行要求与安装

- **运行时 peer dependencies：** Vue `^3.5.0` 与 Three.js `^0.188.0`。
- **本地构建：** Node.js 20.19 或更高版本，pnpm 11。仓库锁定 `pnpm@11.28.5` 和 Vite 8。
- **浏览器：** 支持 ES 模块的现代浏览器。WebGL 2 不是硬性要求；不可用时会使用下文所述的静态降级视图。

使用以下命令安装 npm 已发布版本和 peer dependencies。发布状态以 npm 为准。

```sh
pnpm add vue@^3.5 three@^0.188 @holzyn/world-creation-globe
```

在宿主入口或使用该组件的文件中引入一次样式：

```js
import '@holzyn/world-creation-globe/style.css'
```

若直接从本仓库开发，安装 workspace 依赖并启动示例：

```sh
pnpm install
pnpm dev
```

`pnpm dev` 会先重新构建 `frontend/world-creation-globe` 中的组件库，再启动 `examples/world-creation-globe` 中的 Vite 示例。`pnpm build` 会同时构建组件库和示例。

### 快速开始

```vue
<script setup>
import WorldCreationGlobe from '@holzyn/world-creation-globe'
import '@holzyn/world-creation-globe/style.css'
</script>

<template>
  <WorldCreationGlobe :steps="['worldview', 'locations', 'cast']" />
</template>
```

上面的示例使用默认的完整景观 `level="29"`。世界生成流程也可以传入自己计算出的细节层级与已完成步骤码：

```vue
<WorldCreationGlobe
  :level="snapshot.level"
  :steps="completedSteps"
  :theme="appearance"
  :backdrop="isBackground"
/>
```

### 公共 API

#### 属性

| 属性 | 类型 | 默认值 | 行为 |
| --- | --- | --- | --- |
| `level` | `number` | `29` | 固定模型的细节层级。数值会四舍五入并限制在 `0–29`；非数字输入回退到默认值。 |
| `steps` | `string[]` | `[]` | 已完成的步骤码。重复值和字符串以外的条目会被忽略。步骤只增加细节，不改变数值进度。 |
| `compact` | `boolean` | `false` | 使用更紧凑的展示；尚未揭示的细节直接跳到当前快照，而不等待常规的逐层显示间隔。 |
| `backdrop` | `boolean` | `false` | 使用更慢的自转、48 ms 帧间隔、随主题变化的光照和 1024 × 1024 阴影贴图。尺寸与背景景物由父容器负责。 |
| `map` | `GlobeBlock[] \| null` | `null` | 非空时用不可变方块快照替换固定模型；空数组清空画面，`null` 恢复固定模型。 |
| `theme` | `'light' \| 'dark' \| 'auto'` | `'auto'` | 控制背景模式的光照。`auto` 跟随 `prefers-color-scheme: dark`，并在挂载期间响应变化。进度模式下的固定模型不受它影响。 |

组件不触发事件，也不提供插槽。它是一幅插画，而不是表单控件。

#### 暴露的方法

`transitionLayout()` 围绕父级布局变化执行 FLIP 尺寸过渡：

```js
const globe = ref(null)

watch(phase, () => {
  // 不要在改变状态前 await：方法会先同步记录旧边界，
  // 然后在 nextTick 后测量新布局。
  globe.value?.transitionLayout()
})
```

请在会移动地球的状态变化同一轮调用它，常用方式是默认 pre-flush 的 `watch`。浏览器支持时它使用 Web Animations API；宽度未变或用户要求减少动态效果时直接返回；它不会阻塞宿主的状态更新。

#### 包导出

```js
import WorldCreationGlobe, {
  DETAIL_STEP_CODES,
  LANDSCAPE,
  draftProgress,
  globeBlocks
} from '@holzyn/world-creation-globe'
```

- 默认导出与具名 `WorldCreationGlobe` 是同一个组件。
- `LANDSCAPE` 为 `29`，是固定模型的最高细节层级。
- `DETAIL_STEP_CODES` 是固定模型支持的 11 个初始化步骤码的冻结列表。
- `globeBlocks(level = LANDSCAPE, steps = [])` 返回固定模型的一组全新不可变方块描述。
- `draftProgress(nodes, expected, finished, options)` 从类似工作流的任务节点得到展示快照，见 [进度与 draftProgress](#进度与-draftprogress)。

### 尺寸与样式

组件根节点带有 `hzk-globe` 类，紧凑模式额外带有 `hzk-globe--compact`。根节点使用 `position: relative`、`17 / 14` 宽高比，受 `max-width: 100%` 限制，不接收指针输入，并只按自身尺寸参与宿主布局。

构建后的样式文件是 `@holzyn/world-creation-globe/style.css`。主要自定义入口是 CSS 自定义属性，可以通过组件的 `style` 属性传入，也可以由父选择器设置：

| CSS 自定义属性 | 默认值 | 含义 |
| --- | --- | --- |
| `--hzk-globe-width` | `clamp(172px, 28vh, 274px)` | 常规宽度。视口宽度 ≤ 560px 或高度 ≤ 700px 时回退为 `172px`。 |
| `--hzk-globe-compact-width` | `126px` | 紧凑宽度。相同的小视口断点下回退为 `90px`。 |
| `--hzk-globe-shadow-color` | `rgba(30, 93, 125, 0.19)` | 模型下方接触阴影椭圆的颜色；`level` 为 `0` 时隐藏。 |

```vue
<WorldCreationGlobe
  style="--hzk-globe-width: 380px; --hzk-globe-shadow-color: transparent"
/>
```

显式设置的自定义属性值在响应式断点下仍会生效，因为断点值只是同名变量的默认回退。其他外观调整可以针对 `.hzk-globe`；组件内部的 SVG 与降级结构不属于公共 API。

### 进度与 `draftProgress`

固定景观有 `0` 到 `29` 共 30 个状态。宿主可以任意计算 `level`；组件从不轮询、请求数据或自行推进进度。

| 层级 / 触发条件 | 可见结果 |
| --- | --- |
| `0` | 只显示少量漂浮粒子，固定实体模型为空。 |
| 激活节点成功 | 粒子聚拢为一个无纹理的基础立方体（`level 1`）。 |
| 第 2 至第 4 个节点成功 | 依次出现地形起伏、水道和最初的地形颜色；到 `level 4` 时已有完整的彩色地形基底。 |
| 后续节点成功 | 海岸、瀑布、冰层、云团、雪山、森林、秋树、建筑、桥梁、梯田与居民等细节逐步出现，直至 `level 29`。 |
| `finished` 为 true | 无论节点数量如何，`draftProgress()` 都报告 `level 29` 与 `percent 100`。 |

允许并行节点同时完成；模型会追赶最新状态，不延迟宿主的进度显示。

#### `draftProgress(nodes, expected, finished, options)`

`nodes` 是由带有 `nodeId`、`status` 的对象组成的工作流式任务数组。每个为真的 `nodeId` 只取最新状态；只有 `succeeded` 计为完成。

```js
const snapshot = draftProgress(nodes, 13, false)
// { done, total, percent, level }
```

- `expected` 是预期的工作流节点总数；`total` 为 `max(expected, 去重后的 nodeId 数)`。
- 没有节点时 `percent` 为 `0`；其余情况下，在 `finished` 为 true 之前最多为 `99`。
- 当 `done <= 4` 时，细节数就是 `done`；否则 `detail = 4 + floor((done - 4) * 25 / (total - 4))`。
- 默认只有 id 为 `c0_charter` 的节点成功后，固定景观才开始生长。其他工作流可以传入自己的首节点 id：

```js
const snapshot = draftProgress(nodes, expected, finished, {
  activationNodeId: 'my_first_node'
})
```

传入 `activationNodeId: null` 表示任意成功节点均会激活。第四个参数可选，原来的三参数调用仍保持兼容。该助手只是便利函数：宿主完全可以自行计算 `level`，或直接使用 `globeBlocks()`。

#### 固定步骤细节

`steps` 只增加插画细节，不改变 `level` 或 `percent`。步骤码与顺序无关、可安全重复，并在实体模型出现后（`level >= 2`）生效。默认细节如下：

| 步骤码 | 增加的细节 |
| --- | --- |
| `worldview` | 村落附近的一棵小松树 |
| `locations` | 一座蓝顶小屋 |
| `cast` | 一位橙色衣着的居民 |
| `characters` | 一位深红色衣着的居民 |
| `npcs` | 再增加两位居民 |
| `relations` | 一座木桥 |
| `family` | 一位家庭成员 |
| `world_map` | 一面地标旗帜 |
| `world_time` | 一团云 |
| `macro` | 一座新建筑 |
| `knowledge` | 另一团云 |

请以 `DETAIL_STEP_CODES` 作为标准顺序。这些步骤码是固定景观的可选特征，并非宿主必须采用的项目分类。

### 外部地图快照

`map` 是接入真实生成世界数据的入口。组件只接收已经完成、可直接显示的方块；它不解析地图模型文本、不读取存档，也不订阅任务流。

```vue
<WorldCreationGlobe :map="snapshot" :theme="appearance" />
```

```js
const snapshot = [
  { x: 0, y: 0, z: 0, w: 14, h: 14, d: 14, color: 0x247bc3 },
  { x: 2, y: 7.5, z: -1, w: 4, h: 1, d: 3, color: 0x68bc79 }
]
```

#### 方块数据约定

| 字段 | 规则 |
| --- | --- |
| `x`、`y`、`z` | 局部坐标系中的方块中心。Y 轴向上；完整海洋基底在三个轴上的范围为 `[-7, 7]`。 |
| `w`、`h`、`d` | 沿 X、Y、Z 轴的正数尺寸。 |
| `color` | `0xRRGGBB` 形式的 24 位 RGB 整数，例如 `0x68bc79`。 |
| `wind` | 固定模型云团内部使用的可选标志；外部快照会忽略它。 |

`map` 会完整替换固定模型。用 `null` 替换数组可恢复固定模型；用 `[]` 替换则清空画面。请将快照视为不可变数据，替换为新数组，不要原地修改。合并地形、水系、建筑与居民图层、校验有限数值、正数尺寸、颜色范围与数量上限，以及降采样，均应由地图适配器负责，而不是渲染器负责。

地图数据尚未准备好时传入 `null`。传入前，宿主应为数据关联世界标识、任务标识和修订号，丢弃过期结果，将世界坐标缩放到局部 `[-7, 7]` 基底，必要时合并相邻同色单元，并按显示预算降采样。固定模型的云团和粒子不会混入外部快照。大地图分块、增量更新以及真实地图的无 WebGL 预览由宿主实现；组件在无 WebGL 时会刻意留空外部地图，而不会用无关的示意图替代。

### 渲染、性能与降级

- 固定景观使用 42 × 42 的顶面网格和四张匹配侧面；折角两侧共享单元高度与颜色。相邻同类单元在上传 GPU 前按带合并。
- Three.js r188 使用一个单位方块 `InstancedMesh`，通过每个实例的变换与颜色绘制。地形稳定后，仅更新实例缓冲区末尾受风驱动的云团。正交相机约从水平线上方 37° 观察。
- 进度模式以 32 ms 帧间隔（约 31 fps）绘制，自转速度 `0.195 rad/s`；背景模式以 48 ms 帧间隔（约 21 fps）绘制，自转速度 `0.061 rad/s`，约 103 秒一圈。进度模式的阴影贴图为 512 × 512，背景模式为 1024 × 1024。
- 画布分辨率受 1.5–2 的设备像素比目标和 120 万像素总量预算约束，在高密度屏幕上限制渲染成本，同时保持边缘清晰。
- 页面隐藏或 `IntersectionObserver` 判断画布离屏时暂停渲染；监听尺寸变化，停止隐藏帧的调度；卸载时取消动画帧、断开观察器和事件监听，并释放阴影贴图、几何体、材质、实例网格与渲染器。
- Three.js 场景只在挂载后动态导入，因此位于单独的懒加载代码块中。
- 当 `prefers-reduced-motion: reduce` 生效时，只绘制一次当前状态，不启动循环动画；之后的属性变化也只绘制一次。`transitionLayout()` 动画同样跳过。

WebGL 失败采用简单且确定的行为：

| 情况 | 进度模式 | 背景模式 | 外部 `map` |
| --- | --- | --- | --- |
| WebGL 2 不可用、上下文丢失、场景初始化失败或绘制异常 | 当前细节状态的内联 SVG | 包内 `globe-still.webp` 静态图 | 保持空白 |

降级视图在本次挂载周期内保持不变；重新挂载可再次尝试 WebGL。与 WebGL 画布一样，SVG 和静态图都只是装饰，并带有 `aria-hidden`。

### 无障碍、SSR 与国际化

- 根节点始终为 `aria-hidden="true"` 且 `pointer-events: none`。它是一幅装饰性图像；真实状态文字、带标签的 `<progress>` 或进度条、操作按钮与错误信息必须由宿主放在可访问的 DOM 中。
- 组件内部没有面向用户的文案，因此不依赖国际化库，也无需语言配置。
- 仅使用 `prefers-reduced-motion` 和 `prefers-color-scheme` 两个用户偏好输入；二者都在客户端读取，并在挂载期间监听变化。
- 模块求值阶段不访问 `window`、`document` 或 `matchMedia`。服务端渲染可以输出组件标记；WebGL、观察器和媒体查询监听都在 `onMounted` 后才启动。
- 根节点接受常规的 Vue 透传属性（如 `class` 与 `style`），这是调整尺寸和阴影颜色的推荐方式。

### 示例

可运行示例位于 [`examples/world-creation-globe`](../../examples/world-creation-globe/src/App.vue)。在仓库根目录执行：

```sh
pnpm install
pnpm dev
```

打开 Vite 输出的地址（通常为 `http://localhost:5173/`）。示例包含：

- 控制 0–29 级细节的滑块，以及播放/重播按钮；
- 可逐项增加、可安全重复的初始化步骤细节；
- 进度与背景两种展示方式，以及背景模式专用的主题选择器；
- 紧凑模式、减少动态效果检测，以及模拟 WebGL 不可用的入口，用于展示 SVG 与静态图降级；
- 与上文一致的插画规则；进度读数保持在宿主的 DOM 中，而不是放进组件。

本文档顶部的截图来自该示例的生产预览模式。

### 0.1.1 人物动作

使用 `<WorldCreationGlobe :steps="['cast','characters','npcs','family']" people-motion="auto" />`。从第 2 级起，这四个步骤分别添加 1、1、2、1 名村民。两组同伴相向问候并轮流交谈，另一人在对岸散步。气泡只作示意，无文字或音频。示例页可切换各项动作。

| `peopleMotion` | 行为 |
| --- | --- |
| `auto`（默认） | 以 12 秒为周期错开活动 |
| `walk` | 在短路线上往返，手臂与双腿交替摆动 |
| `wave` | 举手挥动 |
| `talk` | 朝向同伴，点头并轮流显示气泡 |
| `still` | 人物静止，地球仍可旋转 |

系统减少动态效果优先。自定义地图与降级图保留原内容。人物、地形与云层独立更新。切换动作不重建渲染器，进度与 `globeBlocks()` 静态输出不变。打包前运行 `pnpm test` 和 `pnpm build`。

### 验证与兼容性基线（0.1.0）

组件包与示例已于 **2026-12-30** 构建并完成真实渲染检查。当时 npm 的 `latest` dist-tag 为：Vue **3.5.48**（Vue 3.6.0-rc.21 仍是候选版本，未采用）、Three.js **0.188.0**、Vite **8.4.6**、`@vitejs/plugin-vue` **6.1.2**。[`package.json`](../../frontend/world-creation-globe/package.json) 中的 peer 范围对应受支持版本线 `vue ^3.5.0` 与 `three ^0.188.0`。

本次提取的验证结果：

- 与上游模型逐方块对比，3,327 个固定模型用例全部一致，覆盖全部 30 个层级和不同步骤集合；另有 40 个进度助手用例及边界输入检查通过。
- 使用 Vite 8.4.6 执行 `pnpm build`，组件库与示例均成功构建，Vue 和 Three.js 使用上文列出的版本。
- 在无头 Microsoft Edge 中，生产示例创建了 WebGL 2 画布，并验证初始完整景观（29 / 29）、细节调整、紧凑尺寸、背景模式、深色/浅色/自动光照、模拟 WebGL 丢失及减少动态效果行为；控制台无错误。另检查了 390、360 和 320 px 移动端布局，确认没有横向溢出。
- [`docs/assets/world-creation-globe-demo.png`](../assets/world-creation-globe-demo.png) 中的 Vite 生产预览截图展示了实际渲染的方形体素景观。
- npm registry 的 `latest` 为 `0.1.0`，发布 tarball 的 SHA-1 与预检值一致（`7d11c590405736dcb704c094b5faabe6be52a76d`）；从 registry 安装后可解析全部 11 个文件，并正确导出组件、助手函数、类型与样式。


本次发布核对过的官方资料：

- [Three.js InstancedMesh 文档](https://threejs.org/docs/pages/InstancedMesh.html)与 [r188 InstancedMesh 源码](https://github.com/mrdoob/three.js/blob/r188/src/objects/InstancedMesh.js#L19-L24)
- [Vue.js 发布与兼容性说明](https://vuejs.org/about/releases)
- [Vite 库模式与依赖外部化](https://vite.dev/guide/build.html#library-mode)
- npm registry 元数据：[Vue](https://www.npmjs.com/package/vue)、[Three.js](https://www.npmjs.com/package/three)、[Vite](https://www.npmjs.com/package/vite)、[@vitejs/plugin-vue](https://www.npmjs.com/package/@vitejs/plugin-vue)
- [MDN：prefers-reduced-motion](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion)
- [MDN：prefers-color-scheme](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-color-scheme)
- [Apache License 2.0](https://www.apache.org/licenses/LICENSE-2.0)

### 相对 HolzynActor 原组件的改动

实现提取自 HolzynActor 修订 [`7793158ec`](https://github.com/hongyun1312/HolzynActor/commit/7793158ecff571b1df3927b114ca9f67b9d1fad8)（2026-12-29）。固定模型的几何、步骤细节、取景、默认外观与核心属性语义保持不变；以下结构性改动使其可以独立使用：

- 移除 `@/shared/theme`、Vue i18n、HolzynActor 路径和全局应用样式。背景光照改由显式 `theme` 属性提供；`auto` 使用系统配色方案。
- 将浏览器初始化与生命周期从 Vue SFC 移入 `useGlobeRuntime.js`；`setup` 阶段不再访问 `window`/`document`，因此对 SSR 安全。
- 进度助手新增可配置的激活节点，同时保留原来的三参数调用；同时导出 `DETAIL_STEP_CODES` 与 `globeBlocks()`。
- 规范化 `level`、`steps`、`map`、`theme` 和图形上下文输入；为观察器增加能力检查；补充初始尺寸计算、背景阴影预算动态调整与清理逻辑。
- 将硬编码资源路径改为包内资源，根类名改为 `hzk-globe`，并暴露宽度、紧凑宽度和阴影颜色 CSS 变量。
- 去掉可见的应用耦合：组件不包含语言文案，不访问 API、不轮询、不访问路由或存档。
- 作为 HolzynKit 的公共组件按 Apache-2.0 分发；HolzynActor 的应用代码继续保留 AGPL-3.0-only 许可。
