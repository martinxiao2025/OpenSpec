# 定制

OpenSpec 提供三个层级的定制：

| 层级 | 作用 | 最适合 |
|-------|--------------|----------|
| **项目配置** | 设默认、注入 context/rules | 多数团队 |
| **自定义 schema** | 定义自己的工作流产物 | 流程独特的团队 |
| **全局覆盖** | 跨所有项目共享 schema | 高阶用户 |

---

<a id="project-configuration"></a>
## 项目配置

`openspec/config.yaml` 文件是为团队定制 OpenSpec 最省事的方式。它让你：

- **设置默认 schema** —— 每条命令都不必再写 `--schema`
- **注入项目上下文** —— AI 看得到你的技术栈、约定等
- **加逐产物规则** —— 为特定产物定制规则
- **加逐操作指引** —— 对 apply 与 archive 工作的建议性偏好
- **记住集成选择** —— 例如 [GitHub Copilot 云端编码 agent](supported-tools.md#github-copilot-cloud-coding-agent)的选用

### 快速设置

```bash
openspec init
```

这会以交互方式带你创建一份配置。也可以手工创建：

```yaml
# openspec/config.yaml
schema: spec-driven

context: |
  Tech stack: TypeScript, React, Node.js, PostgreSQL
  API style: RESTful, documented in docs/api.md
  Testing: Jest + React Testing Library
  We value backwards compatibility for all public APIs

rules:
  proposal:
    - Include rollback plan
    - Identify affected teams
  specs:
    - Use Given/When/Then format
    - Reference existing patterns before inventing new ones

operations:
  apply:
    guidance:
      - Run focused tests before the full suite
  archive:
    guidance:
      - Keep the completion summary concise

# Set by `openspec init` when you choose (or decline) the GitHub Copilot
# cloud coding agent; controls whether `init`/`update` generate its files.
githubCopilot:
  cloudAgent: false
```

### 它如何工作

**默认 schema：**

```bash
# 无配置
openspec new change my-feature --schema spec-driven

# 有配置 —— schema 自动生效
openspec new change my-feature
```

**上下文与规则的注入：**

生成任何产物时，你的 context 与 rules 都会被注入 AI 提示词：

```xml
<context>
Tech stack: TypeScript, React, Node.js, PostgreSQL
...
</context>

<rules>
- Include rollback plan
- Identify affected teams
</rules>

<template>
[Schema's built-in template]
</template>
```

- **Context** 出现在所有产物中
- **Rules** 只出现在匹配的产物中

**操作指引：**

`operations.apply.guidance` 与 `operations.archive.guidance` 是可选的数组，给出 agent 应如何开展这些操作的建议性指令。它们与 `rules` 分开：操作指引不约束产物内容，产物规则也绝不会被改标为操作指引。

apply 与 archive 在执行时取这些输入：

```bash
openspec instructions apply --change my-feature --json
openspec instructions archive --change my-feature --json
```

两个接口都返回当前项目的 `context` 与匹配的 `operationGuidance`，作为独立的可选字段。每次调用都从解析出的根读取一份新快照。选用 `--store <id>` 时，change、context 与 guidance 都来自那个 store，而不是当前仓库。archive 的 instruction 命令是只读的：它不检查也不合并增量 specs、不写主 specs、不移动 change，也不运行静态归档工作流。

项目上下文是必需的提示词级输入。生成的工作流会读取它，并应用相关的项目事实、约定与约束。操作指引是可选的增量建议：工作流会考虑每一条，并遵循那些适用且与内置工作流兼容的条目。

两个字段都与 CLI 控制的状态、解析出的路径、内置步骤、用户明确选择以及产物规则保持分离。工作流会报告上下文冲突，同时保留控制值。它不遵循不适用或冲突的指引，并说明原因。两个字段都不是可强制的检查，工作流也不会把它们的文本抄进实现文件、specs、change 产物或摘要，除非用户另行要求。

**归档与 spec 同步的输入安全：**

archive、批量归档与独立 sync 只使用 `openspec status --json` 的 `artifactPaths.specs.existingOutputPaths` 作为增量 spec 来源。没有 `specs` 产物的 schema，或其具体输出列表为空的 change，没有东西可同步；不会用其他产物来推断增量 specs。

在语义合并写入主 spec 之前，工作流会消费当前的 `openspec instructions specs --change <name> --json` 输出。返回的 `specs` 规则只约束那次合并产出的主 specs。单次 archive 把该快照传进内联 sync，独立 sync 直接取用，批量归档会在第一次写 spec 前取得所有必需的快照。非零或无效的 archive/specs instruction 响应是查找失败，而不是空输入：工作流在受影响的 spec 写入或 change 移动之前停下（批量归档则在任何批次写入或移动之前）。

这项配置不改变 archive 的执行阶段、用户提示、文件系统操作、语义合并归属、直接的 `openspec archive` 命令，也不改变产物 `rules` 的结构与输出。

### schema 解析顺序

OpenSpec 需要 schema 时，按这个顺序检查：

1. CLI 参数：`--schema <name>`
2. change 元数据（change 文件夹里的 `.openspec.yaml`）
3. 项目配置（`openspec/config.yaml`）
4. 默认（`spec-driven`）

---

<a id="custom-schemas"></a>
## 自定义 schema

当项目配置不够用时，用完全自定义的工作流创建你自己的 schema。自定义 schema 住在你项目的 `openspec/schemas/` 目录里，随代码一起版本管理。

```text
your-project/
├── openspec/
│   ├── config.yaml        # 项目配置
│   ├── schemas/           # 自定义 schema 住这里
│   │   └── my-workflow/
│   │       ├── schema.yaml
│   │       └── templates/
│   └── changes/           # 你的 change
└── src/
```

### 复刻已有 schema

定制最快的路是复刻一个内置 schema：

```bash
openspec schema fork spec-driven my-workflow
```

这把整个 `spec-driven` schema 复制到 `openspec/schemas/my-workflow/`，你可以随意编辑。

**你会得到：**

```text
openspec/schemas/my-workflow/
├── schema.yaml           # 工作流定义
└── templates/
    ├── proposal.md       # proposal 产物的模板
    ├── spec.md           # specs 的模板
    ├── design.md         # design 的模板
    └── tasks.md          # tasks 的模板
```

现在编辑 `schema.yaml` 改工作流，或编辑模板改 AI 生成的东西。

### 从零创建 schema

完全全新的工作流：

```bash
# 交互式
openspec schema init research-first

# 非交互式
openspec schema init rapid \
  --description "Rapid iteration workflow" \
  --artifacts "proposal,tasks" \
  --default
```

### schema 结构

schema 定义工作流里的产物，以及它们如何互相依赖：

```yaml
# openspec/schemas/my-workflow/schema.yaml
name: my-workflow
version: 1
description: My team's custom workflow

artifacts:
  - id: proposal
    generates: proposal.md
    description: Initial proposal document
    template: proposal.md
    instruction: |
      Create a proposal that explains WHY this change is needed.
      Focus on the problem, not the solution.
    requires: []

  - id: design
    generates: design.md
    description: Technical design
    template: design.md
    instruction: |
      Create a design document explaining HOW to implement.
    requires:
      - proposal    # proposal 存在之前不能创建 design

  - id: tasks
    generates: tasks.md
    description: Implementation checklist
    template: tasks.md
    requires:
      - design

apply:
  requires: [tasks]
  tracks: tasks.md
```

**关键字段：**

| 字段 | 用途 |
|-------|---------|
| `id` | 唯一标识，用于命令与规则 |
| `generates` | 输出文件名（支持 `specs/**/*.md` 这类 glob） |
| `template` | `templates/` 目录里的模板文件 |
| `instruction` | 创建该产物的 AI 指令 |
| `requires` | 依赖 —— 必须先存在哪些产物 |

按你希望被写出的顺序列出产物。`requires` 决定什么可能；当多个产物同时就绪时，`artifacts:` 列表的顺序决定谁先来。

### 模板

模板是引导 AI 的 markdown 文件。创建该产物时它们被注入提示词。

```markdown
<!-- templates/proposal.md -->
## Why

<!-- Explain the motivation for this change. What problem does this solve? -->

## What Changes

<!-- Describe what will change. Be specific about new capabilities or modifications. -->

## Impact

<!-- Affected code, APIs, dependencies, systems -->
```

模板可以包含：
- AI 应填写的章节标题
- 给 AI 的 HTML 注释指引
- 展示期望结构的格式示例

### 校验你的 schema

使用自定义 schema 之前先校验它：

```bash
openspec schema validate my-workflow
```

它检查：
- `schema.yaml` 语法正确
- 所有引用的模板存在
- 没有循环依赖
- 产物 ID 有效

### 使用你的自定义 schema

创建之后这样使用：

```bash
# 在命令上指定
openspec new change feature --schema my-workflow

# 或在 config.yaml 里设为默认
schema: my-workflow
```

### 调试 schema 解析

不确定用的是哪个 schema？这样查：

```bash
# 看某个 schema 从哪解析
openspec schema which my-workflow

# 列出所有可用 schema
openspec schema which --all
```

输出显示它来自你的项目、用户目录还是包：

```text
Schema: my-workflow
Source: project
Path: /path/to/project/openspec/schemas/my-workflow
```

---

> **注意：** OpenSpec 也支持用户级 schema（`~/.local/share/openspec/schemas/`）以便跨项目共享，但推荐项目级 schema（`openspec/schemas/`），因为它们随代码一起版本管理。

---

## 示例

### 快速迭代工作流

用于快速迭代的最小工作流：

```yaml
# openspec/schemas/rapid/schema.yaml
name: rapid
version: 1
description: Fast iteration with minimal overhead

artifacts:
  - id: proposal
    generates: proposal.md
    description: Quick proposal
    template: proposal.md
    instruction: |
      Create a brief proposal for this change.
      Focus on what and why, skip detailed specs.
    requires: []

  - id: tasks
    generates: tasks.md
    description: Implementation checklist
    template: tasks.md
    requires: [proposal]

apply:
  requires: [tasks]
  tracks: tasks.md
```

### 增加一个评审产物

复刻默认的并加一个评审步骤：

```bash
openspec schema fork spec-driven with-review
```

然后编辑 `schema.yaml` 加入：

```yaml
  - id: review
    generates: review.md
    description: Pre-implementation review checklist
    template: review.md
    instruction: |
      Create a review checklist based on the design.
      Include security, performance, and testing considerations.
    requires:
      - design

  - id: tasks
    # ... 既有的 tasks 配置 ...
    requires:
      - specs
      - design
      - review    # 现在 tasks 也依赖 review
```

---

<a id="community-schemas"></a>
## 社区 schema

OpenSpec 也支持通过独立仓库分发的社区维护 schema。它们提供有主张的工作流，把 OpenSpec 与其他工具或系统集成，方式类似于 [github/spec-kit 的社区扩展目录](https://github.com/github/spec-kit/tree/main/extensions)之于 spec-kit。

社区 schema 不会并入 OpenSpec 核心 —— 它们住在自己的仓库里、有自己的发布节奏。要用其中一个，把 schema 包复制进你项目的 `openspec/schemas/<schema-name>/` 目录（各仓库 README 有安装说明）。

| schema | 维护者 | 仓库 | 说明 |
|--------|-----------|-----------|-------------|
| `intent-driven` | @harikrishnan83 | [intent-driven-dev/openspec-schemas](https://github.com/intent-driven-dev/openspec-schemas/tree/main/openspec/schemas/intent-driven) | 在实施前捕获变更意图、可观察行为、技术设计与持久的架构决策。加入一份 change 本地的 ADR 评审清单，并把合格的长久决策写为不可变、可被取代的 ADR。 |
| `superpowers-bridge` | @JiangWay | [JiangWay/openspec-schemas](https://github.com/JiangWay/openspec-schemas/tree/main/superpowers-bridge) | 把 OpenSpec 的产物治理与 [obra/superpowers](https://github.com/obra/superpowers) 的执行技能（头脑风暴、写计划、经 subagent 的 TDD、代码评审、收尾）集成。加一个证据优先的 `retrospective` 产物，补上 Superpowers 原生未覆盖的缺口。 |
| `nanopm` | @nmrtn | [nmrtn/nanopm](https://github.com/nmrtn/nanopm/tree/main/openspec-schema) | 产品经理优先的工作流。在实施上游运行 [nanopm](https://github.com/nmrtn/nanopm) 的规划流水线（audit → strategy → roadmap → PRD）。把产品规划桥接到 OpenSpec 的 spec 驱动工程工作流。产物在存在时从 `.nanopm/` 读取 —— proposal 取自 audit，design 取自 strategy，tasks 取自 PRD 拆解。 |
| `e2e-runbooks` | @Lukk17 | [Lukk17/openspec-schemas](https://github.com/Lukk17/openspec-schemas/tree/master/openspec/schemas/e2e-runbooks) | 能力级端到端测试运行手册。每项能力得到一份不可变 spec、一份不可变 tasks-template，以及每次执行一条带时间戳的运行记录。断言只针对可观察行为（HTTP 状态、响应体、持久化状态 —— 绝不用日志子串）；每次运行记录 UTC 起止、耗时与最佳估算的 LLM token 消耗。 |
| `anvil` | @jikkujoyce | [jikkujoyce/openspec-schemas](https://github.com/jikkujoyce/openspec-schemas/tree/main/schemas/anvil) | 带 TDD 纪律与对抗式评审的 spec 驱动工作流。流程：`proposal` → `specs` → `design` → `review` → `test-plan` → `tasks` → `apply` → `verify`。`review` 由全新上下文、只读的评审者（有第二个模型时用第二个模型）写出，并输出一行 `VERDICT:` 告诉 agent 是否放行 `test-plan`、`tasks` 与 `apply`；OpenSpec 只检查产物是否存在，所以要用你自己的 CI 或 hook 来强制这道闸。`test-plan` 把每个 spec 场景映射到具名测试，并兼作红/绿账本供 `verify` 审计。 |
| `ml-research` | @tsenst | [idealo/openspec-schemas](https://github.com/idealo/openspec-schemas/tree/main/openspec/schemas/ml-research) | 机器学习实验工作流。流程：`proposal` → `design` → `evaluation` → `tasks` → `apply` → `specs`。`evaluation` 在运行前钉住指标、成功标准与证伪条件；`apply` 写 `results.md`；`specs` 只记录有证据支撑的发现（含被推翻的假设），以 `Finding:` 需求加链接的 `Evidence:` 块形式。 |
| `epic-driven` | @ivanferic| [IvanFeric/openspec-epic-driven](https://github.com/IvanFeric/openspec-epic-driven/tree/main/openspec/schemas/epic-driven) | Epic 驱动工作流。流程：`explore`（可选）→ `epic-propose` → `epic-next` 选出子故事 → 子故事 `apply` → 子故事 `archive` → `epic-sync`。epic 没有 `apply` 阶段，只有在其故事全部完成后才归档。`epic-propose` 创建愿景、故事与路线图；`epic-next` 推荐一个子故事，`epic-next <story> start` 把子规划交给常规的 `openspec-propose` 工作流；`epic-status` 显示 epic 中所有故事的当前状态；`epic-replan` 可以改变计划而保留当前进行中或已完成的故事；`epic-sync` 更新故事完成标识。 |

> 想贡献一个社区 schema？开一个 issue，附上你仓库的链接和一行说明，维护者会加上这一行。

---

## 另见

- [CLI 参考：schema 命令](cli.md#schema-commands) —— 完整命令文档
