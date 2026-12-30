# @holzyn/world-creation-house

A Vue 3 and Three.js loading illustration. A three-bedroom apartment takes shape in seven stages. Three pixel residents walk, greet one another and chat. No network requests, accounts or external assets are needed.

**Local review · 0.1.0** · Apache-2.0 · Vue `^3.5.0` · Three.js `^0.188.0`

From the repository root, run `pnpm install` and `pnpm dev:house`. To test in a separate project before publication, run `npm pack` in this package directory and install the resulting tarball in your Vue project.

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

## 简体中文

三室一厅的 3D 像素剖面屋按七个阶段搭建。三名住户会散步、挥手和交谈。模型由本地几何体组成，无需联网、账号或外部素材。

当前为 0.1.0 本地审阅版，使用 Apache-2.0 许可。需要 Vue `^3.5.0` 与 Three.js `^0.188.0`。在仓库根目录运行 `pnpm install` 和 `pnpm dev:house`。独立项目可先在组件目录运行 `npm pack`，再安装生成的压缩包。

接入方式见上方示例。用 `level`（0–29）控制搭建阶段，使用 `--hzk-house-width` 调整宽度。宿主应用负责真实进度和无障碍状态文字。[完整文档与 API](https://github.com/hongyun1312/HolzynKit/blob/main/docs/components/WorldCreationHouse.md)。
