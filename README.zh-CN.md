# HolzynKit

面向 Holzyn 生态的可复用前端与后端组件、工具及开发类库。

[官方网站](https://holzyn.com/) · [HolzynActor](https://github.com/hongyun1312/HolzynActor) · [English](README.md)

## 项目简介

HolzynKit 是面向 Holzyn 生态中应用程序、模拟工具和服务的公共组件库。项目将 Holzyn 与 HolzynActor 开发过程中沉淀的可复用代码集中到一个独立维护的仓库。

其目标是让 Holzyn 生态中的各个项目和其他开发者能够独立使用这些组件，而无需引入完整的世界模拟引擎。

## 项目范围

随着组件的提取、文档完善与独立发布，HolzynKit 计划涵盖以下内容：

| 类别 | 内容 |
| --- | --- |
| 前端 | 可复用 UI 组件、可视化与渲染工具、交互模式及前端公共工具 |
| 后端 | 可复用 Java 类库、与框架解耦的工具、公共基础设施抽象及适配器 |
| 文档 | 组件参考文档、集成指南及设计说明 |
| 示例 | 独立组件的小型可复现演示 |

HolzynKit 本身不是世界模拟引擎，也不是游戏。特定世界的业务逻辑及模拟规则归属对应的 Holzyn 项目。

### 已包含组件

两个组件均已发布到 npm：[`@holzyn/world-creation-globe`](https://www.npmjs.com/package/@holzyn/world-creation-globe) 与 [`@holzyn/world-creation-house`](https://www.npmjs.com/package/@holzyn/world-creation-house)。

| 组件 | 文档 | 示例 | 源码 |
| --- | --- | --- | --- |
| WorldCreationGlobe | [English 与简体中文](docs/components/WorldCreationGlobe.md) | [交互式 Vite 演示](examples/world-creation-globe/src/App.vue) | [组件包](frontend/world-creation-globe/README.md) |
| WorldCreationHouse | [English 与简体中文](docs/components/WorldCreationHouse.md) | [交互式 Vite 演示](examples/world-creation-house/src/App.vue) | [组件包](frontend/world-creation-house/README.md) |

## 设计原则

- **模块化：** 每个组件都应具备明确的职责与公开接口。
- **独立复用：** 避免组件对 HolzynActor 或其他应用形成不必要的依赖。
- **可预期性：** 公开 API 应具备明确文档、可测试性和一致的行为。
- **可维护性：** 明确公共代码的维护责任，控制依赖并编写有效测试。
- **无障碍与国际化：** 面向用户的组件应在适用场景下支持无障碍交互及本地化。
- **开放协作：** 完善公共组件的文档，支持更广泛的开发者社区使用与贡献。

## 项目结构

随着组件逐步迁移，预计采用以下仓库结构：

```text
HolzynKit/
├── frontend/      # 前端组件、渲染与交互工具
├── backend/       # 后端类库与公共工具
├── docs/          # 组件及集成文档
├── examples/      # 可运行示例
├── CONTRIBUTING.md
├── .gitmessage
├── README.md
├── README.zh-CN.md
└── LICENSE
```

## 快速开始

HolzynKit 目前处于初始开发阶段，公共组件正在逐步提取并独立发布。已发布组件的稳定软件包标识及安装方式记录在各自的文档中。

获取仓库：

```sh
git clone https://github.com/hongyun1312/HolzynKit.git
cd HolzynKit
```

要在此仓库中预览 WorldCreationGlobe 示例（需要 Node.js 20.19+ 和 pnpm 11）：

```sh
pnpm install
pnpm dev
```

使用 `pnpm dev:house` 预览 WorldCreationHouse，`pnpm test` 测试两个模型，`pnpm build` 构建两个组件包与示例。

各组件将分别提供运行要求、集成说明、使用示例及兼容性信息。

## 生态项目

| 项目 | 定位 |
| --- | --- |
| [Holzyn（全境）](https://holzyn.com/) | 面向未来的世界平台，致力于让用户创建、探索并参与持续演化的虚拟世界 |
| [HolzynActor](https://github.com/hongyun1312/HolzynActor) | 开源 AI 世界模拟引擎 |
| HolzynKit | 可独立复用的公共组件与开发类库 |

## 参与贡献

欢迎提交代码贡献、问题反馈及改进建议。提出新组件或修改时，建议遵循以下原则：

提交信息必须遵循 [CONTRIBUTING.md](CONTRIBUTING.md) 中的英文规范。

1. 说明组件用途、目标用户及复用场景。
2. 保持接口与特定应用的实现细节相互独立。
3. 完善运行要求、依赖及使用说明。
4. 在适用场景下提供测试及示例。
5. 遵守现有源码许可证及第三方署名要求。

对于重大改动，建议先创建 Issue 讨论设计，再提交 Pull Request。

## 开源许可

除另有说明外，HolzynKit 采用 [Apache License, Version 2.0](LICENSE) 开源许可证。第三方代码与资源遵循其各自的许可证。

Copyright © 2026 HONGYUN and contributors.
