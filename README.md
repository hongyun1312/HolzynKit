# HolzynKit

Reusable frontend and backend components, utilities, and libraries for the Holzyn ecosystem.

[Website](https://holzyn.com/) · [HolzynActor](https://github.com/hongyun1312/HolzynActor) · [简体中文](README.zh-CN.md)

## Overview

HolzynKit is a shared component library for building applications, simulation tools, and services across the Holzyn ecosystem. It brings reusable code developed during the evolution of Holzyn and HolzynActor into a dedicated, independently maintained repository.

The goal is to make useful components available to both the Holzyn projects and independent developers, without requiring them to adopt the entire simulation engine.

## Scope

HolzynKit is intended to host the following categories of components as they are extracted, documented, and released:

| Area | Scope |
| --- | --- |
| Frontend | Reusable UI components, visualization and rendering utilities, interaction patterns, and shared frontend tooling |
| Backend | Reusable Java libraries, framework-independent utilities, common infrastructure abstractions, and adapters |
| Documentation | Component references, integration guides, and design notes |
| Examples | Small, reproducible demonstrations of individual components |

HolzynKit is not a world simulation engine or a game. World-specific business logic and simulation rules belong in the corresponding Holzyn projects.

### Components

Both components are available on npm: [`@holzyn/world-creation-globe`](https://www.npmjs.com/package/@holzyn/world-creation-globe) and [`@holzyn/world-creation-house`](https://www.npmjs.com/package/@holzyn/world-creation-house).

| Component | Documentation | Example | Source |
| --- | --- | --- | --- |
| WorldCreationGlobe | [English and 简体中文](docs/components/WorldCreationGlobe.md) | [Interactive Vite demo](examples/world-creation-globe/src/App.vue) | [Package](frontend/world-creation-globe/README.md) |
| WorldCreationHouse | [English and 简体中文](docs/components/WorldCreationHouse.md) | [Interactive Vite demo](examples/world-creation-house/src/App.vue) | [Package](frontend/world-creation-house/README.md) |

## Design principles

- **Modularity:** Each component should have a clearly defined responsibility and public interface.
- **Independent reuse:** Components should avoid unnecessary dependencies on HolzynActor or other applications.
- **Predictability:** Public APIs should be documented, testable, and consistent.
- **Maintainability:** Shared code should have clear ownership, minimal dependencies, and meaningful tests.
- **Accessibility and internationalization:** User-facing components should support accessible interaction and localization where applicable.
- **Open collaboration:** Components suitable for general reuse should be documented and made available for the wider developer community.

## Project structure

The following is the intended repository layout as components are migrated:

```text
HolzynKit/
├── frontend/      # Frontend components, rendering and interaction utilities
├── backend/       # Backend libraries and shared utilities
├── docs/          # Component and integration documentation
├── examples/      # Runnable examples
├── CONTRIBUTING.md
├── .gitmessage
├── README.md
├── README.zh-CN.md
└── LICENSE
```

## Getting started

HolzynKit is in its initial development stage. Components are being extracted and published independently. Stable package coordinates and installation commands are documented on each released component's page.

To obtain the repository:

```sh
git clone https://github.com/hongyun1312/HolzynKit.git
cd HolzynKit
```

To preview the WorldCreationGlobe component example from this checkout (Node.js 20.19+ and pnpm 11):

```sh
pnpm install
pnpm dev
```

Use `pnpm dev:house` to preview WorldCreationHouse. Run `pnpm test` to check both models and `pnpm build` to build both packages and examples.

Each component will provide its own requirements, integration instructions, usage examples, and compatibility information.

## Ecosystem

| Project | Description |
| --- | --- |
| [Holzyn](https://holzyn.com/) | The long-term vision of a world platform where people can create, explore, and participate in persistent virtual worlds |
| [HolzynActor](https://github.com/hongyun1312/HolzynActor) | An open-source AI world simulation engine |
| HolzynKit | Shared, independently reusable components and development libraries |

## Contributing

Contributions, bug reports, and suggestions are welcome. When proposing a component or change:

Commit messages must follow the English convention in [CONTRIBUTING.md](CONTRIBUTING.md).

1. Describe its purpose, intended users, and reuse scenarios.
2. Keep the interface independent of application-specific implementation details.
3. Document prerequisites, dependencies, and usage.
4. Include tests and examples where applicable.
5. Respect existing source-code licenses and third-party attribution requirements.

For substantial changes, open an issue to discuss the design before submitting a pull request.

## License

HolzynKit is licensed under the [Apache License, Version 2.0](LICENSE), unless otherwise noted. Third-party code and assets remain subject to their respective licenses.

Copyright © 2026 HONGYUN and contributors.
