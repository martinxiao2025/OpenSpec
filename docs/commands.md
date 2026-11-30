# 命令

这是 OpenSpec 斜杠命令的参考。这些命令在你的 AI 编码助手聊天界面里调用（例如 Claude Code、Cursor、Devin Desktop）。

工作流模式与各命令的适用时机，见[工作流](workflows.md)。CLI 命令见 [CLI](cli.md)。

本系列页面用 `/opsx:<command>` 作为规范名。有些工具写法不同 —— Cursor 与 GitHub Copilot 注册为 `/opsx-propose`，Codex 用 `$openspec-propose` —— 所以请到[如何调用](supported-tools.md#how-to-invoke)查看你的工具。OpenSpec 生成的文件本身已经用对了形式。

## 快速参考

### 默认快捷路径（`core` 配置档）

| 命令 | 用途 |
|---------|---------|
| `/opsx:propose` | 一步创建 change 并生成规划产物 |
| `/opsx:explore` | 在下定一个 change 之前推敲想法 |
| `/opsx:apply` | 实施 change 中的任务 |
| `/opsx:update` | 修订 change 的规划产物并保持其自洽 |
| `/opsx:sync` | 把 delta specs 合并进主 specs |
| `/opsx:archive` | 归档一个已完成的 change |

### 扩展工作流命令（自定义工作流选择）

| 命令 | 用途 |
|---------|---------|
| `/opsx:new` | 起一个新的 change 骨架 |
| `/opsx:continue` | 按依赖创建下一个产物 |
| `/opsx:ff` | 快进：一次创建全部规划产物 |
| `/opsx:verify` | 校验实现与产物一致 |
| `/opsx:bulk-archive` | 一次归档多个 change |
| `/opsx:onboard` | 走完整工作流的引导式教程 |

默认全局配置档是 `core`。要启用扩展工作流命令，运行 `openspec config profile`，选择工作流，然后在项目里运行 `openspec update`。

---

## 命令参考

### `/opsx:propose`

一步创建新 change 并生成规划产物。这是 `core` 配置档里的默认起步命令。

**语法：**
```text
/opsx:propose [change-name-or-description]
```

**参数：**
| 参数 | 必填 | 说明 |
|----------|----------|-------------|
| `change-name-or-description` | 否 | kebab-case 名称，或自然语言的 change 描述 |

**它做什么：**
- 创建 `openspec/changes/<change-name>/`
- 生成实施前所需的产物（对 `spec-driven`：proposal、specs、design、tasks）
- 当 change 已可供 `/opsx:apply` 使用时停下

**示例：**
```text
You: /opsx:propose add-dark-mode

AI:  Created openspec/changes/add-dark-mode/
     ✓ proposal.md
     ✓ specs/ui/spec.md
     ✓ design.md
     ✓ tasks.md
     Ready for implementation. Run /opsx:apply.
```

**提示：**
- 需要最快的端到端路径时用它
- 若想要逐产物的精细控制，启用扩展工作流并用 `/opsx:new` + `/opsx:continue`

---

### `/opsx:explore`

> **不确定时就从这里开始。** Explore 是一个零风险的思考伙伴：它读你的代码库、比较选项，在任何代码写出之前把一个模糊想法磨成具体计划。它随默认配置档提供。完整来由与更多例子见[先探索](explore.md)指南。

在下定一个 change 之前，推敲想法、调查问题、澄清需求。

**语法：**
```
/opsx:explore [topic]
```

**参数：**
| 参数 | 必填 | 说明 |
|----------|----------|-------------|
| `topic` | 否 | 你想探索或调查的内容 |

**它做什么：**
- 打开一场不需要结构的探索式对话
- 调查代码库以回答问题
- 比较选项与路径
- 画可视化图以澄清思路
- 在你要求、或你对它的提议说 yes 时，把探索收口：用 `openspec new change` 搭一个 change，并写出你点名的规划产物，或更新已有 change 的产物
- 当洞察成形时可以转入 `/opsx:propose`（默认）或 `/opsx:new`（扩展工作流）

**示例：**
```text
You: /opsx:explore

AI:  What would you like to explore?

You: How should we handle authentication for the mobile app?

AI:  Let me investigate your current auth setup...
     [Analyzes codebase]

     I see you're using session-based auth for the web app.
     For mobile, we have three main options:

     1. JWT tokens (stateless, works offline)
     2. OAuth2 (if you need third-party login)
     3. Extend current sessions (simpler, but requires connectivity)

     Your API already has CORS configured. Which direction interests you?

You: Let's go with JWT.

AI:  That's a decision worth keeping. Want me to start a change called
     add-jwt-auth? Just the change folder, nothing else yet.

You: Yes.

AI:  Started openspec/changes/add-jwt-auth/. Say the word and I'll
     write the proposal, specs, and tasks from what we just worked out.
```

**提示：**
- 需求不清或需要调查时用它
- 它从不写代码，也不会写别的东西 —— 除非你要求，或它在提议时你说了 yes
- 适合在决定前比较多种路径
- 可以读文件、搜代码库

---

### `/opsx:new`

起一个新的 change 骨架。创建 change 文件夹，然后等你用 `/opsx:continue` 或 `/opsx:ff` 生成产物。

此命令属于扩展工作流命令集（不在默认 `core` 配置档内）。

**语法：**
```
/opsx:new [change-name] [--schema <schema-name>]
```

**参数：**
| 参数 | 必填 | 说明 |
|----------|----------|-------------|
| `change-name` | 否 | change 文件夹的名字（未提供则提示输入） |
| `--schema` | 否 | 要用的工作流 schema（默认：取自配置或 `spec-driven`） |

**它做什么：**
- 创建 `openspec/changes/<change-name>/` 目录
- 在 change 文件夹里创建 `.openspec.yaml` 元数据文件
- 显示第一个待创建的产物模板
- 未提供时提示输入 change 名与 schema

**它创建什么：**
```
openspec/changes/<change-name>/
└── .openspec.yaml    # change 元数据（schema、创建日期）
```

**示例：**
```
You: /opsx:new add-dark-mode

AI:  Created openspec/changes/add-dark-mode/
     Schema: spec-driven

     Ready to create: proposal
     Use /opsx:continue to create it, or /opsx:ff to create all artifacts.
```

**提示：**
- 用有描述性的名字：`add-feature`、`fix-bug`、`refactor-module`
- 避免 `update`、`changes`、`wip` 这类泛名
- schema 也可在项目配置里设定（`openspec/config.yaml`）

---

### `/opsx:continue`

在依赖链中创建下一个产物。一次一个，用于增量推进。

**语法：**
```
/opsx:continue [change-name]
```

**参数：**
| 参数 | 必填 | 说明 |
|----------|----------|-------------|
| `change-name` | 否 | 继续哪个 change（未提供则从上下文推断） |

**它做什么：**
- 查询产物依赖图
- 显示哪些产物就绪、哪些被挡
- 创建第一个就绪的产物
- 读取依赖文件以取得上下文
- 显示创建之后什么变为可用

**示例：**
```
You: /opsx:continue

AI:  Change: add-dark-mode

     Artifact status:
     ✓ proposal    (done)
     ◆ specs       (ready)
     ◆ design      (ready)
     ○ tasks       (blocked - needs: specs, design)

     Creating specs...

     [Reads proposal.md, creates specs based on requirements]

     ✓ Created openspec/changes/add-dark-mode/specs/ui/spec.md

     Now available: design
     Run /opsx:continue to create the next artifact.
```

**提示：**
- 想在推进前逐个评审产物时用它
- 适合你想要掌控的复杂 change
- 可能同时有多个产物变为就绪
- 继续之前可以先编辑已创建的产物

---

### `/opsx:ff`

快进产物创建。一次创建全部规划产物。

**语法：**
```
/opsx:ff [change-name]
```

**参数：**
| 参数 | 必填 | 说明 |
|----------|----------|-------------|
| `change-name` | 否 | 快进哪个 change（未提供则从上下文推断） |

**它做什么：**
- 按依赖顺序创建全部产物
- 通过 todo 列表跟踪进度
- 当所有 `apply-required` 产物完成时停下
- 创建下一个之前先读各自的依赖

**示例：**
```
You: /opsx:ff add-dark-mode

AI:  Fast-forwarding add-dark-mode...

     ✓ Creating proposal.md
     ✓ Creating specs/ui/spec.md
     ✓ Creating design.md
     ✓ Creating tasks.md

     All planning artifacts complete!
     Ready for implementation. Run /opsx:apply to begin.
```

**提示：**
- 当你要建什么已很清楚时用它
- 对直白的 change 比 `/opsx:continue` 更快
- 之后仍可编辑产物
- 适合中小特性

---

### `/opsx:apply`

实施 change 中的任务。挨个处理任务清单，写代码并勾选条目。

**语法：**
```
/opsx:apply [change-name]
```

**参数：**
| 参数 | 必填 | 说明 |
|----------|----------|-------------|
| `change-name` | 否 | 实施哪个 change（未提供则从上下文推断） |

**它做什么：**
- 读 `tasks.md` 并识别未完成任务
- 逐个处理任务
- 按需写代码、创建文件、跑测试
- 用复选框 `[x]` 标记任务完成

**示例：**
```
You: /opsx:apply

AI:  Implementing add-dark-mode...

     Reading tasks.md:
     - [ ] 1.1 Create ThemeContext
     - [ ] 1.2 Add CSS custom properties
     - [ ] 1.3 Implement localStorage persistence

     Working on 1.1: Create ThemeContext...
     [Creates src/context/ThemeContext.tsx]

     ✓ 1.1 Complete

     Working on 1.2: Add CSS custom properties...
     [Updates src/styles/globals.css]

     ✓ 1.2 Complete
     ...
```

**提示：**
- 中断后可从中断处继续
- 指定 change 名可并行处理多个 change
- 完成状态记录在 `tasks.md` 的复选框里

---

### `/opsx:update`

修订 change 已有的规划产物，并让它们彼此自洽。只管规划产物 —— 它从不编辑代码。

**语法：**

```text
/opsx:update [change-name]
```

**参数：**

| 参数 | 必填 | 说明 |
|----------|----------|-------------|
| `change-name` | 否 | 更新哪个 change（未提供则从上下文推断） |

**它做什么：**

- 通过 `openspec status --change <name> --json` 读取该 change 的产物
- 应用你要求的修订；若你没点名，则审阅产物找矛盾
- 向任意方向调和其他已有产物（一次 design 改动可能反向波及 proposal）
- 写入前逐产物与你确认每一处编辑
- 收尾时推荐下一步：`/opsx:continue`（有未开始的产物）、`/opsx:apply`（把修订后的计划带进代码）、`/opsx:archive`（全部完成）

**缺失文件：**

- 对 `specs/**/*.md` 这类 glob 产物，若至少已有一个文件，update 可以提议补一个缺失的伴随文件。它用 schema 的指令，并在创建前请你确认具体路径。
- 尚无文件的产物仍留给 `/opsx:continue`。刻意跳过的产物保持不动。
- 新文件必须留在 change 目录内。若在创建之前该确认路径上冒出了文件，update 会停下而不是覆盖它。

**示例：**

```text
You: /opsx:update add-dark-mode - we're storing the theme in a cookie now, not localStorage

AI:  Reading add-dark-mode artifacts...

     The design references localStorage in two places; tasks 1.3 covers
     localStorage persistence; the proposal doesn't mention storage.

     Proposed revisions:
     1. design.md - swap localStorage decision for cookie storage
     2. tasks.md - reword task 1.3 to cookie persistence

     Apply revision 1? (design.md)
```

**提示：**

- 它不会从零开始一个没有文件的产物。为此启用 `/opsx:continue`，或若那套可选工作流没装，就用 `openspec status` 与 `openspec instructions`。
- 若该 change 已实施完，随后用 `/opsx:apply` 让代码与修订后的计划一致
- 若你的修订改变了该 change 的*意图*，改为从头起一个新 change（见[何时更新 vs 从头开始](opsx.md#when-to-update-vs-start-fresh)）

---

### `/opsx:verify`

校验实现与你的 change 产物一致。检查完整性、正确性与自洽性。

**语法：**
```
/opsx:verify [change-name]
```

**参数：**
| 参数 | 必填 | 说明 |
|----------|----------|-------------|
| `change-name` | 否 | 校验哪个 change（未提供则从上下文推断） |

**它做什么：**
- 检查实现质量的三个维度
- 在代码库里搜实现证据
- 把问题分为 CRITICAL、WARNING、SUGGESTION 报告
- 不阻止归档，但会把问题摆出来

**校验维度：**

| 维度 | 校验什么 |
|-----------|-------------------|
| **完整性** | 所有任务已完成、所有需求已实现、场景已覆盖 |
| **正确性** | 实现符合 spec 意图、边界情况已处理 |
| **自洽性** | 设计决策体现于代码、模式一致 |

**示例：**
```
You: /opsx:verify

AI:  Verifying add-dark-mode...

     COMPLETENESS
     ✓ All 8 tasks in tasks.md are checked
     ✓ All requirements in specs have corresponding code
     ⚠ Scenario "System preference detection" has no test coverage

     CORRECTNESS
     ✓ Implementation matches spec intent
     ✓ Edge cases from scenarios are handled
     ✓ Error states match spec definitions

     COHERENCE
     ✓ Design decisions reflected in code structure
     ✓ Naming conventions consistent with design.md
     ⚠ Design mentions "CSS variables" but implementation uses Tailwind classes

     SUMMARY
     ─────────────────────────────
     Critical issues: 0
     Warnings: 2
     Ready to archive: Yes (with warnings)

     Recommendations:
     1. Add test for system preference detection
     2. Update design.md to reflect Tailwind usage, or refactor to use CSS variables
```

**提示：**
- 归档前运行，尽早抓住不一致
- 警告不阻止归档，但指示潜在问题
- 适合提交前评审 AI 的工作
- 能暴露产物与实现之间的漂移

---

### `/opsx:sync`

**可选命令。** 把 change 的 delta specs 合并进主 specs。需要时 archive 会提示同步，所以通常不必手动跑它。

**语法：**
```
/opsx:sync [change-name]
```

**参数：**
| 参数 | 必填 | 说明 |
|----------|----------|-------------|
| `change-name` | 否 | 同步哪个 change（未提供则从上下文推断） |

**它做什么：**
- 从 change 文件夹读取 delta specs
- 解析 ADDED/MODIFIED/REMOVED/RENAMED 段
- 把改动合并进主 `openspec/specs/` 目录
- 保留 delta 未提及的现有内容
- 不归档该 change（它保持进行中）

**示例：**
```text
You: /opsx:sync

AI:  Syncing add-dark-mode delta specs...

     Reading: openspec/changes/add-dark-mode/specs/ui/spec.md
     Target:  openspec/specs/ui/spec.md

     Changes to apply:
     ✓ ADDED: Theme Selection requirement (2 scenarios)
     ✓ ADDED: Accessibility requirement (1 scenario)

     Merging...
     ✓ openspec/specs/ui/spec.md updated

     Change remains active. Run /opsx:archive when ready to complete.
```

**何时手动使用：**

| 情形 | 用 sync？ |
|----------|-----------|
| 长跑的 change，想在归档前让 specs 进主库 | 是 |
| 多个并行 change 需要更新后的基础 specs | 是 |
| 想单独预览/评审这次合并 | 是 |
| 快速 change，直接归档 | 否（archive 会处理） |

**提示：**
- Sync 是智能的，不是复制粘贴
- 能给已有需求追加场景而不重复
- 同步后 change 仍进行中（未归档）
- 多数用户永远不必直接调用 —— 需要时 archive 会提示

---

### `/opsx:archive`

归档一个已完成的 change。收尾该 change 并移到归档文件夹。

**语法：**
```
/opsx:archive [change-name]
```

**参数：**
| 参数 | 必填 | 说明 |
|----------|----------|-------------|
| `change-name` | 否 | 归档哪个 change（未提供则从上下文推断） |

**它做什么：**
- 检查产物完成状态
- 检查任务完成（未完成则警告）
- 若 delta specs 尚未同步，提议同步
- 把 change 文件夹移到 `openspec/changes/archive/YYYY-MM-DD-<name>/`
- 保留全部产物以供审计追溯

**示例：**
```text
You: /opsx:archive

AI:  Archiving add-dark-mode...

     Artifact status:
     ✓ proposal.md exists
     ✓ specs/ exists
     ✓ design.md exists
     ✓ tasks.md exists (8/8 tasks complete)

     Delta specs: Not yet synced
     → Sync now? (recommended)

You: Yes

AI:  ✓ Synced specs to openspec/specs/ui/spec.md
     ✓ Moved to openspec/changes/archive/2025-01-24-add-dark-mode/

     Change archived successfully.
```

**提示：**
- archive 不会因任务未完成而阻止，但会警告
- delta specs 可在归档时同步，也可提前同步
- 已归档的 change 为历史保留
- 先用 `/opsx:verify` 抓问题

---

### `/opsx:bulk-archive`

一次归档多个已完成的 change。处理 change 之间的 spec 冲突。

**语法：**
```
/opsx:bulk-archive [change-names...]
```

**参数：**
| 参数 | 必填 | 说明 |
|----------|----------|-------------|
| `change-names` | 否 | 要归档的具体 change（未提供则提示选择） |

**它做什么：**
- 列出所有已完成的 change
- 归档前逐个校验
- 检测跨 change 的 spec 冲突
- 通过检查实际实现了什么来解决冲突
- 按时间顺序归档

**示例：**
```
You: /opsx:bulk-archive

AI:  Found 3 completed changes:
     - add-dark-mode (8/8 tasks complete)
     - fix-login-bug (3/3 tasks complete)
     - update-footer (2/2 tasks complete)

     Checking for spec conflicts...
     ⚠ add-dark-mode and update-footer both touch specs/ui/

     Inspecting codebase to resolve...
     Both changes are implemented. Will merge in chronological order:
     1. add-dark-mode (created Jan 20)
     2. update-footer (created Jan 22)

     Archive all 3 changes?

You: Yes

AI:  ✓ Archived add-dark-mode
     ✓ Archived fix-login-bug
     ✓ Archived update-footer
     Specs merged: add-dark-mode → update-footer
```

**提示：**
- 适合并行的工作流
- 冲突解决是 agentic 的（检查代码库）
- change 按创建顺序归档
- 覆盖 spec 内容之前会提示

---

### `/opsx:onboard`

走完整 OpenSpec 工作流的引导式上手。用你真实代码库的交互式教程。

**语法：**
```
/opsx:onboard
```

**它做什么：**
- 带讲解地走完整一轮工作流
- 扫描你的代码库找真实改进机会
- 创建一个真正有产物的 change
- 实施真正的工作（小而安全的改动）
- 归档已完成的 change
- 随发生逐解释每一步

**阶段：**
1. 欢迎与代码库分析
2. 找一个改进机会
3. 创建 change（`/opsx:new`）
4. 写 proposal
5. 创建 specs
6. 写 design
7. 创建 tasks
8. 实施任务（`/opsx:apply`）
9. 校验实现
10. 归档该 change
11. 总结与下一步

**示例：**
```
You: /opsx:onboard

AI:  Welcome to OpenSpec!

     I'll walk you through the complete workflow using your actual codebase.
     We'll find something small to improve, create a proper change for it,
     implement it, and archive it.

     Let me scan your codebase for opportunities...

     [Analyzes codebase]

     I found a few things we could work on:
     1. Add input validation to the contact form
     2. Improve error messages in the auth flow
     3. Add loading states to async buttons

     Which interests you? (or suggest something else)
```

**提示：**
- 最适合要学习工作流的新用户
- 用真实代码，不是玩具例子
- 创建一个你可以保留或丢弃的真实 change
- 完成需 15–30 分钟

---

## 按 AI 工具的命令语法

不同 AI 工具用略有差别的命令语法。用与你工具匹配的形式：

| 你工具的命令文件 | 语法示例 | 示例工具 |
|--------------------------|----------------|---------------|
| `.../commands/opsx/<id>.*` | `/opsx:propose`、`/opsx:apply` | Claude Code、Gemini CLI、Crush |
| `.../opsx-<id>.*` | `/opsx-propose`、`/opsx-apply` | Cursor、Devin Desktop、Copilot（IDE）、Trae、Oh My Pi |
| 无 —— 仅技能 | `/openspec-propose`、`/openspec-apply-change` | CodeArts、ForgeCode、Hermes、MiniMax Code、Mistral Vibe、Zed Agent、共享 `.agents` |
| 无 —— Kimi Code | `/skill:openspec-propose` | Kimi Code |
| 无 —— Codex CLI | `$openspec-propose` | Codex |

> **Devin Desktop vs Devin Local：** `.devin/workflows/opsx-*.md` 文件给 Devin Desktop 提供 `/opsx-propose`。Devin Local 没有 workflows —— 用 OpenSpec 写到 `.devin/skills/` 的技能，例如 `/openspec-propose`，它对两种 agent 都可用。

意图在各工具间相同，但命令的呈现方式可能因集成而异。[如何调用](supported-tools.md#how-to-invoke)列出了每个受支持的工具；本表只展示每种形态的示例。

> **注意：** GitHub Copilot 命令（`.github/prompts/*.prompt.md`）只在 IDE 扩展（VS Code、JetBrains、Visual Studio）里可用。GitHub Copilot CLI 目前不支持自定义提示文件 —— 详见[受支持的工具](supported-tools.md)。

---

## 旧版命令

这些命令使用较旧的「一次全给」工作流。它们仍可用，但推荐 OPSX 命令。

| 命令 | 它做什么 |
|---------|--------------|
| `/openspec:proposal` | 一次创建全部产物（proposal、specs、design、tasks） |
| `/openspec:apply` | 实施该 change |
| `/openspec:archive` | 归档该 change |

**何时用旧版命令：**
- 使用旧工作流的现有项目
- 不需要增量创建产物的简单 change
- 偏好全有或全无的方式

**迁移到 OPSX：**
旧版 change 可以用 OPSX 命令继续。产物结构是兼容的。

---

## 故障排查

### 「Change not found」（找不到 change）

命令无法确定要处理哪个 change。

**解决办法：**
- 显式指定 change 名：`/opsx:apply add-dark-mode`
- 检查 change 文件夹是否存在：`openspec list`
- 确认你在正确的项目目录里

### 「No artifacts ready」（没有就绪的产物）

所有产物要么已完成，要么被缺失的依赖挡住。

**解决办法：**
- 运行 `openspec status --change <name>` 看是什么在挡
- 检查所需产物是否存在
- 先创建缺失的依赖产物

### 「Schema not found」（找不到 schema）

指定的 schema 不存在。

**解决办法：**
- 列出可用 schema：`openspec schemas`
- 检查 schema 名拼写
- 若是自定义 schema，就创建它：`openspec schema init <name>`

### 命令不被识别

AI 工具不认识 OpenSpec 命令。

**解决办法：**
- 确保 OpenSpec 已初始化：`openspec init`
- 重新生成技能：`openspec update`
- 检查 `.claude/skills/` 目录是否存在（对 Claude Code）
- 重启你的 AI 工具以拾取新技能

### 产物生成不正确

AI 创建了不完整或错误的产物。

**解决办法：**
- 在 `openspec/config.yaml` 里加入项目上下文
- 加入按产物的规则以给出具体指导
- 在 change 描述里提供更多细节
- 用 `/opsx:continue` 而非 `/opsx:ff`，以获得更多控制

---

## 下一步

- [工作流](workflows.md) —— 常见模式与各命令的适用时机
- [CLI](cli.md) —— 用于管理与校验的终端命令
- [定制](customization.md) —— 创建自定义 schema 与工作流
