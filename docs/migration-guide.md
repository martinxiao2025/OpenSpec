# 迁移到 OPSX

本指南帮你从旧版 OpenSpec 工作流过渡到 OPSX。迁移被设计得很平滑 —— 你现有的工作会保留，新系统提供更多灵活性。

## 什么变了？

OPSX 用流式、基于动作的方式取代旧的分阶段锁定工作流。关键转变如下：

| 方面 | 旧版 | OPSX |
|--------|--------|------|
| **命令** | `/openspec:proposal`、`/openspec:apply`、`/openspec:archive` | 默认：`/opsx:propose`、`/opsx:explore`、`/opsx:apply`、`/opsx:update`、`/opsx:sync`、`/opsx:archive`（扩展工作流命令可选） |
| **工作流** | 一次创建全部产物 | 增量创建或一次全建 —— 由你选 |
| **回退** | 别扭的阶段门 | 自然 —— 随时更新任何产物 |
| **定制** | 固定结构 | schema 驱动，完全可改 |
| **配置** | 带标记的 `CLAUDE.md` + `project.md` | `openspec/config.yaml` 里干净的配置 |

**理念之变：** 工作不是线性的。OPSX 不再假装它是。

---

## 开始之前

### 你现有的工作是安全的

迁移过程在设计上就考虑保留：

- **`openspec/changes/` 里的进行中 change** —— 完全保留。你可以用 OPSX 命令继续它们。
- **已归档的 change** —— 不受影响。你的历史完好。
- **`openspec/specs/` 里的主 specs** —— 不受影响。它们是你的真相来源。
- **你在 CLAUDE.md、AGENTS.md 等文件里的内容** —— 保留。只移除 OpenSpec 的标记块；你写的一切都留着。

### 什么会被移除

只移除正在被替换的、由 OpenSpec 管理的文件：

| 什么 | 为什么 |
|------|-----|
| 旧版斜杠命令目录/文件 | 被新的技能系统替换 |
| `openspec/AGENTS.md` | 过时的工作流触发器 |
| `CLAUDE.md`、`AGENTS.md` 等文件里的 OpenSpec 标记 | 不再需要 |

**按工具的旧版命令位置**（示例 —— 你的工具可能不同）：

- Claude Code：`.claude/commands/openspec/`
- Cursor：`.cursor/commands/openspec-*.md`
- Devin Desktop（原 Windsurf）：`.windsurf/workflows/openspec-*.md`
- Cline：`.clinerules/workflows/openspec-*.md`
- Roo：`.roo/commands/openspec-*.md`
- GitHub Copilot：`.github/prompts/openspec-*.prompt.md`（仅 IDE 扩展；Copilot CLI 不支持）
- Codex：OpenSpec 现在使用规范的 `.agents/skills/openspec-*` 路径。原 `.codex/skills` 路径下由 OpenSpec 管理的 `SKILL.md` 文件，仅在替代品存在之后才会被清理；自定义文件与已分叉的副本原地保留。若一棵未带标记的 `.agents` 树已包含 OpenSpec 技能，OpenSpec 保留其现有的 Codex（`$openspec-*`）或通用（`/openspec-*`）渲染，而不从旧目录猜测。用 `openspec init` 显式选择 `codex` 以切换归属。旧版提示清理仍只针对 `$CODEX_HOME/prompts` 或 `~/.codex/prompts` 中 OpenSpec 白名单内的文件名。
- 以及其他（Augment、Continue、Amazon Q 等）

迁移会检测你配置了哪些工具，并清理它们的旧版文件。

移除清单看起来可能很长，但这些全是 OpenSpec 当初创建的文件。你自己的内容永不被删除。

### 什么需要你注意

有一个文件需要手动迁移：

**`openspec/project.md`** —— 此文件不会被自动删除，因为它可能包含你写下的项目上下文。你需要：

1. 审阅其内容
2. 把有用的上下文移到 `openspec/config.yaml`（见下文的指导）
3. 就绪后删除该文件

**我们为什么做这个改动：**

旧的 `project.md` 是被动的 —— agent 可能读、可能不读、可能读了又忘。我们发现可靠性并不一致。

新的 `config.yaml` context 会被**主动注入每一个 OpenSpec 规划请求**。这意味着你的项目约定、技术栈和规则在 AI 创建产物时始终在场。可靠性更高。

**代价：**

因为 context 被注入每个请求，你需要写得精炼。聚焦真正重要的东西：

- 技术栈与关键约定
- AI 需要知道的不显然的约束
- 以前经常被忽略的规则

别追求完美。我们也在摸索这里什么最有效，并会在试验中改进 context 注入的方式。

---

## 运行迁移

`openspec init` 与 `openspec update` 都会检测旧版文件，并引导你走同一套清理过程。按你的情况任选其一：

- 全新安装默认使用 `core` 配置档（`propose`、`explore`、`apply`、`update`、`sync`、`archive`）。
- 迁移安装会保留你此前安装的工作流，必要时写入一个 `custom` 配置档。

### 用 `openspec init`

如果你想添加新工具或重设配置了哪些工具，运行它：

```bash
openspec init
```

init 命令检测旧版文件并引导清理：

```
Upgrading to the new OpenSpec

OpenSpec now uses agent skills, the emerging standard across coding
agents. This simplifies your setup while keeping everything working
as before.

Files to remove
No user content to preserve:
  • .claude/commands/openspec/
  • openspec/AGENTS.md

Files to update
OpenSpec markers will be removed, your content preserved:
  • CLAUDE.md
  • AGENTS.md

Needs your attention
  • openspec/project.md
    We won't delete this file. It may contain useful project context.

    The new openspec/config.yaml has a "context:" section for planning
    context. This is included in every OpenSpec request and works more
    reliably than the old project.md approach.

    Review project.md, move any useful content to config.yaml's context
    section, then delete the file when ready.

? Upgrade and clean up legacy files? (Y/n)
```

**你回答 yes 之后发生什么：**

1. 移除旧版斜杠命令目录
2. 从 `CLAUDE.md`、`AGENTS.md` 等文件剥除 OpenSpec 标记（你的内容留着）
3. 删除 `openspec/AGENTS.md`
4. 在 `.claude/skills/` 安装新技能
5. 以默认 schema 创建 `openspec/config.yaml`

### 用 `openspec update`

如果你只想迁移、并把现有工具刷新到最新版本，运行它：

```bash
openspec update
```

update 命令同样检测并清理旧版产物，然后刷新生成的技能/命令，以匹配你当前的配置档与投递设置。

### 非交互 / CI 环境

用于脚本化迁移：

```bash
openspec init --force --tools claude
```

`--force` 跳过提示并自动接受清理。

这包括清理全局 Codex 提示目录中由 OpenSpec 管理的 Codex 提示文件。清理只针对 OpenSpec 白名单内的旧版 Codex 提示文件名，仅在替代的 `.agents/skills/openspec-*` 技能存在之后才移除它们，并保留所有其他文件。

---

<a id="migrating-projectmd-to-configyaml"></a>
## 把 project.md 迁移到 config.yaml

旧的 `openspec/project.md` 是自由格式的项目上下文 markdown 文件。新的 `openspec/config.yaml` 是结构化的，而且关键的是 —— **被注入每一个规划请求**，所以 AI 工作时你的约定始终在场。

### 之前（project.md）

```markdown
# Project Context

This is a TypeScript monorepo using React and Node.js.
We use Jest for testing and follow strict ESLint rules.
Our API is RESTful and documented in docs/api.md.

## Conventions

- All public APIs must maintain backwards compatibility
- New features should include tests
- Use Given/When/Then format for specifications
```

### 之后（config.yaml）

```yaml
schema: spec-driven

context: |
  Tech stack: TypeScript, React, Node.js
  Testing: Jest with React Testing Library
  API: RESTful, documented in docs/api.md
  We maintain backwards compatibility for all public APIs

rules:
  proposal:
    - Include rollback plan for risky changes
  specs:
    - Use Given/When/Then format for scenarios
    - Reference existing patterns before inventing new ones
  design:
    - Include sequence diagrams for complex flows
```

### 关键差别

| project.md | config.yaml |
|------------|-------------|
| 自由格式 markdown | 结构化 YAML |
| 一坨文本 | 分离的 context 与按产物规则 |
| 何时被用不清楚 | context 出现在所有产物；rules 只出现在匹配的产物 |
| 无 schema 选择 | 显式 `schema:` 字段设定默认工作流 |

### 该留什么，该丢什么

迁移时要挑剔。问自己：「AI 在*每一个*规划请求里都需要这个吗？」

**`context:` 的好候选**
- 技术栈（语言、框架、数据库）
- 关键架构模式（monorepo、微服务等）
- 不显然的约束（「我们不能用库 X，因为……」）
- 经常被忽略的关键约定

**改为移到 `rules:`**
- 按产物的格式要求（「在 specs 里用 Given/When/Then」）
- 评审标准（「proposal 必须含回滚计划」）
- 这些只对匹配产物出现，让其他请求更轻

**完全不放**
- AI 早已知道的通用最佳实践
- 可以概括的冗长解释
- 不影响当前工作的历史背景

### 迁移步骤

1. **创建 config.yaml**（若 init 尚未创建）：
   ```yaml
   schema: spec-driven
   ```

2. **加入你的 context**（要精炼 —— 这会进入每个请求）：
   ```yaml
   context: |
     Your project background goes here.
     Focus on what the AI genuinely needs to know.
   ```

3. **加入按产物规则**（可选）：
   ```yaml
   rules:
     proposal:
       - Your proposal-specific guidance
     specs:
       - Your spec-writing rules
   ```

4. 把所有有用内容搬完后，**删除 project.md**。

**别过度思考。** 从要点开始再迭代。若发现 AI 漏了重要东西，就加。若 context 显得臃肿，就删。这是一份活文档。

### 需要帮助？用这个提示词

若你不确定如何提炼 project.md，问你的 AI 助手：

```
I'm migrating from OpenSpec's old project.md to the new config.yaml format.

Here's my current project.md:
[paste your project.md content]

Please help me create a config.yaml with:
1. A concise `context:` section (this gets injected into every planning request, so keep it tight—focus on tech stack, key constraints, and conventions that often get ignored)
2. `rules:` for specific artifacts if any content is artifact-specific (e.g., "use Given/When/Then" belongs in specs rules, not global context)

Leave out anything generic that AI models already know. Be ruthless about brevity.
```

AI 会帮你分辨什么是必要的、什么可以删。

---

## 新命令

命令可用性依配置档而定：

**默认（`core` 配置档）：**

| 命令 | 用途 |
|---------|---------|
| `/opsx:propose` | 一步创建 change 并生成规划产物 |
| `/opsx:explore` | 无结构地推敲想法 |
| `/opsx:apply` | 实施 tasks.md 中的任务 |
| `/opsx:update` | 修订 change 的规划产物并保持其自洽 |
| `/opsx:sync` | 把 delta specs 合并进主 specs |
| `/opsx:archive` | 收尾并归档该 change |

**扩展工作流（自定义选择）：**

| 命令 | 用途 |
|---------|---------|
| `/opsx:new` | 起一个新的 change 骨架 |
| `/opsx:continue` | 创建下一个产物（一次一个） |
| `/opsx:ff` | 快进 —— 一次创建规划产物 |
| `/opsx:verify` | 校验实现与 specs 一致 |
| `/opsx:bulk-archive` | 一次归档多个 change |
| `/opsx:onboard` | 引导式端到端上手工作流 |

用 `openspec config profile` 启用扩展命令，然后运行 `openspec update`。

### 从旧版的命令映射

| 旧版 | OPSX 对应 |
|--------|-----------------|
| `/openspec:proposal` | `/opsx:propose`（默认）或 `/opsx:new` 后 `/opsx:ff`（扩展） |
| `/openspec:apply` | `/opsx:apply` |
| `/openspec:archive` | `/opsx:archive` |

### 新能力

这些能力是扩展工作流命令集的一部分。

**细粒度产物创建：**
```
/opsx:continue
```
按依赖一次创建一个产物。想逐步评审时用它。

**探索模式：**
```
/opsx:explore
```
在下定一个 change 之前，与伙伴一起推敲想法。

---

## 理解新架构

### 从阶段锁定到流动

旧版工作流强制线性推进：

```
┌──────────────┐      ┌──────────────┐      ┌──────────────┐
│    规划阶段   │ ───► │    实施阶段   │ ───► │    归档阶段   │
│   PLANNING   │      │ IMPLEMENTING │      │  ARCHIVING   │
└──────────────┘      └──────────────┘      └──────────────┘

若你在实施时发现设计错了？
很遗憾。阶段门不让你轻易回头。
```

OPSX 用的是动作，不是阶段：

```
         ┌───────────────────────────────────────────────┐
         │           动作（而非阶段）ACTIONS              │
         │                                               │
         │     new ◄──► continue ◄──► apply ◄──► archive │
         │      │          │           │             │   │
         │      └──────────┴───────────┴─────────────┘   │
         │                    任意顺序                    │
         └───────────────────────────────────────────────┘
```

### 依赖图

产物构成一张有向图。依赖是使能者，不是门：

```
                        proposal
                        （根节点）
                            │
              ┌─────────────┴─────────────┐
              │                           │
              ▼                           ▼
           specs                       design
        （requires:                  （requires:
         proposal）                   proposal）
              │                           │
              └─────────────┬─────────────┘
                            │
                            ▼
                         tasks
                     （requires:
                     specs, design）
```

运行 `/opsx:continue` 时，它会检查什么已就绪，并给出下一个产物。你也可以按任意顺序创建多个已就绪的产物。

### 技能 vs 命令

旧版系统使用按工具的命令文件：

```
.claude/commands/openspec/
├── proposal.md
├── apply.md
└── archive.md
```

OPSX 使用新兴的**技能**标准：

```
.claude/skills/
├── openspec-explore/SKILL.md
├── openspec-new-change/SKILL.md
├── openspec-continue-change/SKILL.md
├── openspec-apply-change/SKILL.md
└── ...
```

技能被多个 AI 编码工具识别，并提供更丰富的元数据。

Codex 在 OPSX 中是仅技能模式。OpenSpec 不再生成 Codex 自定义提示文件；改用生成的 `.agents/skills/openspec-*` 目录。

---

## 继续已有的 change

进行中的 change 与 OPSX 命令无缝协作。

**有来自旧版工作流的进行中 change？**

```
/opsx:apply add-my-feature
```

OPSX 读取现有产物，从你停下的地方继续。

**想给已有 change 添加更多产物？**

```
/opsx:continue add-my-feature
```

基于已存在的内容显示什么可以创建。

**想看状态？**

```bash
openspec status --change add-my-feature
```

---

## 新配置系统

### config.yaml 结构

```yaml
# Required: Default schema for new changes
schema: spec-driven

# Optional: Project context (max 50KB)
# Injected into ALL artifact instructions
context: |
  Your project background, tech stack,
  conventions, and constraints.

# Optional: Per-artifact rules
# Only injected into matching artifacts
rules:
  proposal:
    - Include rollback plan
  specs:
    - Use Given/When/Then format
  design:
    - Document fallback strategies
  tasks:
    - Break into 2-hour maximum chunks
```

### Schema 解析

决定用哪个 schema 时，OPSX 按顺序检查：

1. **CLI 参数**：`--schema <name>`（最高优先级）
2. **Change 元数据**：change 目录里的 `.openspec.yaml`
3. **项目配置**：`openspec/config.yaml`
4. **默认**：`spec-driven`

### 可用 schema

| Schema | 产物 | 最适合 |
|--------|-----------|----------|
| `spec-driven` | proposal → specs → design → tasks | 多数项目 |

列出所有可用 schema：

```bash
openspec schemas
```

### 自定义 schema

创建你自己的工作流：

```bash
openspec schema init my-workflow
```

或复刻一个现有的：

```bash
openspec schema fork spec-driven my-workflow
```

详见[定制](customization.md)。

---

## 故障排查

### 「Legacy files detected in non-interactive mode」（非交互模式下检测到旧版文件）

你在 CI 或非交互环境里运行。用：

```bash
openspec init --force
```

### 迁移后命令不出现

重启你的 IDE。技能在启动时被检测。

### 「Unknown artifact ID in rules」（rules 中有未知产物 ID）

检查你的 `rules:` 键与 schema 的产物 ID 一致：

- **spec-driven**：`proposal`、`specs`、`design`、`tasks`

运行下面这条看有效的产物 ID：

```bash
openspec schemas --json
```

### 配置未生效

1. 确保文件在 `openspec/config.yaml`（不是 `.yml`）
2. 校验 YAML 语法
3. 配置改动立即生效 —— 无需重启

### project.md 未被迁移

系统有意保留 `project.md`，因为它可能含有你的自定义内容。手动审阅它，把有用的部分移到 `config.yaml`，然后删除它。

### 想看会清理什么？

运行 init 并拒绝清理提示 —— 你会看到完整的检测摘要，而不会做任何改动。

---

## 快速参考

### 迁移后的文件

```
project/
├── openspec/
│   ├── specs/                    # 未变
│   ├── changes/                  # 未变
│   │   └── archive/              # 未变
│   └── config.yaml               # 新增：项目配置
├── .claude/
│   └── skills/                   # 新增：OPSX 技能
│       ├── openspec-propose/     # 默认 core 配置档
│       ├── openspec-explore/
│       ├── openspec-apply-change/
│       ├── openspec-update-change/
│       ├── openspec-sync-specs/
│       ├── openspec-archive-change/
│       └── ...                   # 扩展配置档再加 new/continue/ff 等
├── CLAUDE.md                     # OpenSpec 标记已移除，你的内容保留
└── AGENTS.md                     # OpenSpec 标记已移除，你的内容保留
```

### 什么没了

- `.claude/commands/openspec/` —— 被 `.claude/skills/` 取代
- `openspec/AGENTS.md` —— 过时
- `openspec/project.md` —— 迁移到 `config.yaml` 后删除
- `CLAUDE.md`、`AGENTS.md` 等文件里的 OpenSpec 标记块

### 命令速查

```text
/opsx:propose      快速起步（默认 core 配置档）
/opsx:apply        实施任务
/opsx:archive      收尾并归档

# 扩展工作流（若已启用）：
/opsx:new          搭建 change 骨架
/opsx:continue     创建下一个产物
/opsx:ff           创建规划产物
```

---

## 获取帮助

- **Discord**：[discord.gg/YctCnvvshC](https://discord.gg/YctCnvvshC)
- **GitHub Issues**：[github.com/Fission-AI/OpenSpec/issues](https://github.com/Fission-AI/OpenSpec/issues)
- **文档**：[docs/opsx.md](opsx.md) 看完整 OPSX 参考
