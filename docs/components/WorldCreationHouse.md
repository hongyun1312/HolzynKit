# WorldCreationHouse

[English](#english) · [简体中文](#简体中文) · [Source](../../frontend/world-creation-house/src/WorldCreationHouse.vue) · [Example](../../examples/world-creation-house/src/App.vue)

![Three bedrooms, central hallway, living and dining space, kitchen and bath](../assets/world-creation-house-demo.png)

## English

`@holzyn/world-creation-house` 0.1.0 is a Vue 3 loading illustration under Apache-2.0. The model uses a fixed three-bedroom layout. The angled camera moves gently to reveal the rooms. Three residents share the globe's walking, greeting and conversation animation.

### Local review

With Node.js 20.19+ and pnpm 11, run the following from the workspace root.

```sh
pnpm install --frozen-lockfile
pnpm test
pnpm dev:house
```

Open the demo on port 5177. Select **Replay build** to start with an empty shell. The seven milestone buttons can rewind the model. Try all three palettes, switch to **Backdrop**, and enable **Simulate WebGL unavailable** to test the alternate renderer.

### Using the package

The package is prepared for local review. Run `npm pack` in `frontend/world-creation-house` and install the resulting archive in a Vue project with `vue@^3.5.0` and `three@^0.188.0`. The default and named exports are the same component. Import the stylesheet once.

```vue
<script setup>
import { WorldCreationHouse, floorPlanStage } from '@holzyn/world-creation-house'
import '@holzyn/world-creation-house/style.css'
defineProps({ level: Number, steps: Array })
</script>

<template>
  <WorldCreationHouse
    :level="level"
    :steps="steps"
    palette="sage"
    people-motion="auto"
    style="--hzk-house-width: min(90vw, 560px)"
  />
  <p>Target stage {{ floorPlanStage(level, steps) }} of 7</p>
</template>
```

The host supplies real progress and accessible status text. The illustration has `aria-hidden="true"` and never starts or completes a task. Changing props requires no network request or application data.

### Milestones / 搭建阶段

| Level | Stage | Model layer | 模型层 | Optional step |
| --- | --- | --- | --- | --- |
| 0–3 | 1 | White shell and plinth | 白模和底座 | |
| 4–5 | 2 | Partitions | 隔墙 | |
| 6–7 | 3 | Timber and tiled floors | 木地板和地砖 | |
| 8 | 4 | Doors, windows and sills | 门窗和窗台 | |
| 9–21 | 5 | Beds, lounge, dining, kitchen and bath | 卧室、客餐厅、厨卫家具 | `worldview` |
| 22–28 | 6 | Planters and flower boxes | 盆栽和花箱 | `locations` |
| 29 | 7 | Residents | 住户入场 | `cast` |

### API

| Prop | Default | Behaviour |
| --- | --- | --- |
| `level` | `29` | Rounds and clamps to 0–29. Non-finite numbers use 29. |
| `steps` | `[]` | Completed milestones can raise the target. Unknown and repeated codes have no effect. |
| `palette` | `honey` | `honey`, `sage` or `marine` changes finishes without changing geometry. |
| `peopleMotion` | `auto` | `auto`, `walk`, `wave`, `talk` or `still`. Only affects residents at stage 7. |
| `compact` | `false` | Smaller width and immediate stage changes. |
| `backdrop` | `false` | Slower camera and a lower render frequency. |
| `theme` | `auto` | `light`, `dark` or system lighting via `auto`. |

`floorPlanStage(level, steps)` returns the target. The component's `data-stage` reports the displayed stage. New layers begin 700 ms apart when catching up. Lower the level and clear completed steps to restart. `HOUSE_LEVELS` lists the starting levels and `HOUSE_PALETTES` lists supported finishes.

Set `--hzk-house-width`, `--hzk-house-compact-width` and `--hzk-house-shadow-color` to customize appearance. A component ref exposes `transitionLayout()` for an animated size change. Call it in the same tick as the layout update.

The renderer is loaded after mounting. Reduced motion skips the build animation and freezes the camera and people. Selecting `still` freezes only the people. WebGL2 failure or context loss switches to a Canvas 2D projection with static people. Remount to retry WebGL2. The WebGL loop pauses outside the viewport or while the tab is hidden.

## 简体中文

`@holzyn/world-creation-house` 0.1.0 是基于 Vue 3 和 Three.js 的三室一厅 3D 像素剖面屋，采用 Apache-2.0 许可。模型、配色和住户路线全部在组件内生成。它与像素地球共享人物动画，独立安装时无需安装地球组件。

### 本地检查与接入

在仓库根目录运行 `pnpm install --frozen-lockfile`、`pnpm test` 和 `pnpm dev:house`。示例默认使用 5177 端口。点击 **Replay build** 观察七层搭建，选择不同阶段检查回退和重建，切换三套配色与人物动作。**Backdrop** 可检查背景模式和主题，**Simulate WebGL unavailable** 可验证降级效果。

当前提供本地审阅包。在 `frontend/world-creation-house` 执行 `npm pack`，将生成的压缩包安装到已有 `vue@^3.5.0` 和 `three@^0.188.0` 的项目中。默认导出与具名导出等价。样式需单独引入，示例见上方 Vue 代码。

### 参数和动画

- `level` 默认 29，四舍五入后限制在 0–29，非有限数按 29 处理。各阶段对应关系见上表。
- `steps` 默认空数组。已完成的步骤能提高目标阶段，重复或未知值会被忽略。重播时同时清空步骤和调低等级。
- `floorPlanStage(level, steps)` 返回目标阶段，`data-stage` 表示当前展示阶段。连续补建时每隔 700 毫秒开始下一层。`HOUSE_LEVELS` 与 `HOUSE_PALETTES` 分别列出各阶段起点和可用配色。
- `palette` 支持暖木 `honey`（默认）、草绿 `sage`、海蓝 `marine`。切换配色保留房间布局和走动路线。
- `people-motion` 默认为 `auto`。第七阶段两名住户走到走廊中央，挥手后轮流说话，再返回原处。第三名住户沿客餐厅过道散步。可用 `walk`、`wave`、`talk` 或 `still` 单独查看动作。
- `compact` 使用小尺寸并直接显示目标阶段。`backdrop` 放慢镜头并降低刷新频率。两项默认关闭。`theme` 支持 `light`、`dark` 和跟随系统的 `auto`（默认）。
- 使用 `--hzk-house-width`、`--hzk-house-compact-width` 和 `--hzk-house-shadow-color` 控制宽度与阴影。布局变化时，可在同一更新周期调用组件实例的 `transitionLayout()`。

### 可访问性与降级

组件是装饰性插图，宿主应用负责真实进度、错误状态和读屏提示。系统开启减少动态效果时直接显示目标阶段，人物和镜头保持静止。`still` 只冻结人物。WebGL2 不可用或上下文丢失时，组件用同一套几何数据绘制 Canvas 2D 静态投影，保留分层进度。重新挂载可重试 WebGL2。网页隐藏或组件移出视口时暂停 WebGL 渲染循环。
