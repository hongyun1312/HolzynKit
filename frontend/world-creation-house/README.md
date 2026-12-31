# @holzyn/world-creation-house

A Vue 3 and Three.js loading illustration. A three-bedroom apartment takes shape in seven stages. Three pixel residents walk, greet one another and chat. No network requests, accounts or external assets are needed.

**npm package:** [`@holzyn/world-creation-house`](https://www.npmjs.com/package/@holzyn/world-creation-house) · **Version:** 0.1.0 · **License:** Apache-2.0 · Vue `^3.5.0` · Three.js `^0.188.0`

Install with Vue and Three.js:

```sh
npm install @holzyn/world-creation-house vue@^3.5 three@^0.188
```

Import the stylesheet once alongside the component:

```vue
<script setup>
import { WorldCreationHouse } from '@holzyn/world-creation-house'
import '@holzyn/world-creation-house/style.css'
</script>

<template>
  <WorldCreationHouse :level="29" palette="honey" people-motion="auto" />
</template>
```

Use `level` (0–29) to control assembly. The component is decorative. Keep task progress and accessible status text in your application. Use `--hzk-house-width` to set the display width. [Full guide and API](https://github.com/hongyun1312/HolzynKit/blob/main/docs/components/WorldCreationHouse.md).

To review the demo from this repository, run `pnpm install` and `pnpm dev:house` from the workspace root.

## 简体中文

三室一厅的 3D 像素剖面屋按七个阶段搭建。三名住户会散步、挥手和交谈。模型由本地几何体组成，无需联网、账号或外部素材。

已[发布到 npm](https://www.npmjs.com/package/@holzyn/world-creation-house)，采用 Apache-2.0 许可，需要 Vue `^3.5.0` 与 Three.js `^0.188.0`。安装命令：

```sh
npm install @holzyn/world-creation-house vue@^3.5 three@^0.188
```

接入方式见上方示例。用 `level`（0–29）控制搭建阶段，使用 `--hzk-house-width` 调整宽度。宿主应用负责真实进度和无障碍状态文字。[完整文档与 API](https://github.com/hongyun1312/HolzynKit/blob/main/docs/components/WorldCreationHouse.md)。

如需从本仓库查看演示，在根目录运行 `pnpm install` 和 `pnpm dev:house`。
