# @holzyn/world-creation-globe

[English](#english) | [简体中文](#简体中文)

## English

A reusable square voxel globe for Vue 3. It renders a fixed, detailed landscape at an integer detail level from `0` to `29`, adds optional detail for completed steps, supports a slower theme-aware backdrop mode, and accepts immutable external block snapshots through `map`.

The component has no dependency on a host router, i18n setup, or theme store. `vue` (`^3.5.0`) and `three` (`^0.188.0`) are peer dependencies; Three.js is loaded only after a browser mounts the component.

### Character motion in 0.1.1

Use `people-motion="auto"` (default) for a loop of walking, waving and alternating speech. Select `walk`, `wave`, `talk` or `still` to isolate a behavior. Include `cast`, `characters`, `npcs` or `family` in `steps` to populate the built-in landscape. Reduced motion freezes the scene. Custom maps receive no additional characters.

### Install

Install:

```sh
pnpm add @holzyn/world-creation-globe vue@^3.5 three@^0.188
```

### Use

```vue
<script setup>
import WorldCreationGlobe from '@holzyn/world-creation-globe'
import '@holzyn/world-creation-globe/style.css'
</script>

<template>
  <WorldCreationGlobe :steps="['worldview', 'locations', 'cast', 'characters', 'npcs']" />
</template>
```

`theme` accepts `light`, `dark`, or `auto` and affects backdrop lighting. Without WebGL 2, progress mode falls back to an inline SVG and backdrop mode falls back to a static image; an external `map` intentionally stays blank.

- [Full documentation](https://github.com/hongyun1312/HolzynKit/blob/main/docs/components/WorldCreationGlobe.md)
- [Interactive example](https://github.com/hongyun1312/HolzynKit/tree/main/examples/world-creation-globe)
- [Source](https://github.com/hongyun1312/HolzynKit/tree/main/frontend/world-creation-globe)
- License: [Apache-2.0](LICENSE)

## 简体中文

面向 Vue 3 的可复用方形体素地球。它可以在 `0` 到 `29` 的整数细节层级上渲染固定景观，根据已完成步骤增加可选细节，支持较慢且随主题变化的光照背景模式，也可以通过 `map` 接收不可变的外部方块快照。

组件不依赖宿主应用的路由、国际化配置或主题状态。`vue`（`^3.5.0`）与 `three`（`^0.188.0`）是 peer dependencies；Three.js 仅在浏览器挂载组件后才按需加载。

### 0.1.1 人物动作

默认 `people-motion="auto"` 会循环展示走动、挥手和轮流交谈，也可指定 `walk`、`wave`、`talk` 或 `still`。在 `steps` 中加入 `cast`、`characters`、`npcs` 或 `family` 可在内置地球上显示人物。系统减少动态效果时场景静止，自定义地图不额外添加人物。

### 安装

安装：

```sh
pnpm add @holzyn/world-creation-globe vue@^3.5 three@^0.188
```

### 使用

```vue
<script setup>
import WorldCreationGlobe from '@holzyn/world-creation-globe'
import '@holzyn/world-creation-globe/style.css'
</script>

<template>
  <WorldCreationGlobe :steps="['worldview', 'locations', 'cast', 'characters', 'npcs']" />
</template>
```

`theme` 可选 `light`、`dark` 或 `auto`，用于控制背景模式的光照。WebGL 2 不可用时，进度模式降级为内联 SVG，背景模式降级为静态图片；外部 `map` 没有可用 WebGL 时有意保持空白。

- [完整文档](https://github.com/hongyun1312/HolzynKit/blob/main/docs/components/WorldCreationGlobe.md)
- [交互示例](https://github.com/hongyun1312/HolzynKit/tree/main/examples/world-creation-globe)
- [源码](https://github.com/hongyun1312/HolzynKit/tree/main/frontend/world-creation-globe)
- 许可：[Apache-2.0](LICENSE)
