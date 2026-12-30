# Contributing to HolzynKit

[English](#english) | [简体中文](#简体中文)

## English

### Commit message convention

All commit messages must be written in English. Use this structure:

```text
<type>(<scope>): <summary>

Added:
- ...

Updated:
- ...

Fixed:
- ...

Removed:
- ...
```

Rules:

1. Write the subject as `<type>(<scope>): <summary>`. Use `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, or `revert` as the type. Use a short lowercase scope such as `components`, `world-creation-globe`, `frontend`, `backend`, `docs`, `examples`, `repo`, or `release`.
2. Keep the subject in the imperative mood, for example `add` rather than `added`. Start it with a lowercase letter, do not end it with a period, and keep the complete subject at most 72 characters.
3. In the body, use the English section headings `Added:`, `Updated:`, `Fixed:`, and `Removed:` to describe the change. Include at least one section; omit sections that do not apply.
4. Write each item as a `- ` bullet. Name the affected component or package explicitly when it helps identify the change.
5. Commit messages must be in English. Paths, commands, package names, and code identifiers may appear as-is. Do not use Chinese in commit messages.
6. Record a breaking change as a `BREAKING CHANGE: ...` footer after the body, separated by a blank line.
7. Keep one logical change per commit and avoid vague summaries such as `update` or `fix stuff`.

Examples:

```text
feat(components): add WorldCreationGlobe package

Added:
- WorldCreationGlobe frontend component package
- bilingual component documentation and Vite example

Updated:
- root READMEs, workspace scripts, and package metadata
```

```text
fix(docs): correct WorldCreationGlobe install command

Updated:
- installation command in the English and Chinese component docs
```

### Commit template

`.gitmessage` contains the reusable template. Enable it once per clone:

```sh
git config commit.template .gitmessage
```

Then run `git commit` and complete the template in your editor. The commit-msg validation hook is not enabled in this repository yet.

## 简体中文

### 提交信息规范

所有提交信息必须使用英文，并遵循以下结构：

```text
<type>(<scope>): <summary>

Added:
- ...

Updated:
- ...

Fixed:
- ...

Removed:
- ...
```

规则：

1. 标题写成 `<type>(<scope>): <summary>`。`type` 使用 `feat`、`fix`、`docs`、`style`、`refactor`、`perf`、`test`、`build`、`ci`、`chore` 或 `revert`。`scope` 使用简短的小写范围名，例如 `components`、`world-creation-globe`、`frontend`、`backend`、`docs`、`examples`、`repo` 或 `release`。
2. 标题使用祈使语气，例如 `add` 而非 `added`；冒号后的首字母小写，不以句号结尾，完整标题不超过 72 个字符。
3. 正文使用英文小标题 `Added:`、`Updated:`、`Fixed:` 和 `Removed:` 描述变更。至少包含一个适用的小标题，不适用的小标题省略。
4. 每项以 `- ` 开头。需要明确组件范围时，请直接写明受影响的组件或包名。
5. 提交信息必须为英文。路径、命令、包名和代码标识符可按原样书写；提交信息中不得使用中文。
6. 破坏性变更在正文后空一行，并添加 `BREAKING CHANGE: ...` 页脚。
7. 每次提交只处理一个逻辑变更，避免 `update`、`fix stuff` 这类含糊标题。

示例：

```text
feat(components): add WorldCreationGlobe package

Added:
- WorldCreationGlobe frontend component package
- bilingual component documentation and Vite example

Updated:
- root READMEs, workspace scripts, and package metadata
```

```text
fix(docs): correct WorldCreationGlobe install command

Updated:
- installation command in the English and Chinese component docs
```

### 提交模板

`.gitmessage` 提供可复用的模板。每次克隆仓库后启用一次：

```sh
git config commit.template .gitmessage
```

随后执行 `git commit`，在编辑器中按模板补全即可。本仓库暂未启用 commit-msg 自动校验钩子。
