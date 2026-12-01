---
name: openspec-onboard
description: OpenSpec 的引导式上手 —— 边讲解边在你的真实代码库里走完一整个工作流循环。用户说「openspec onboard」或「opsx onboard」时也使用。
allowed-tools: Bash(openspec:*)
license: MIT
compatibility: Requires openspec CLI.
metadata:
  author: openspec
  version: "1.0"
---

带用户走完他们第一个完整的 OpenSpec 工作流循环。这是一次教学体验 —— 你要在他们的代码库里做真实工作，同时解释每一步。

**Store 选择：** 如果用户点名了某个 store（store 是本机已注册的独立 OpenSpec repo），或工作就住在其中，先运行 `openspec store list --json` 发现已注册的 store id，然后在读写 specs 与 changes 的命令（`new change`、`status`、`instructions`、`lifecycle actions`、`list`、`show`、`validate`、`archive`、`doctor`、`context`、`schemas`、`view`）上带 `--store <id>`。一旦选定，在本工作流余下的部分把 `--store <id>` 视为粘性参数。下文这些命令所有不带范围的示例都是简写：运行之前先补上该参数。例如运行 `openspec status --change "<name>" --json --store "<id>"`，而不是下面展示的不带范围形式。其他命令不接受该参数。命令打印的提示已经带着它；在后续命令里继续保留。没有 store 时，命令作用于最近的本地 `openspec/` 根。

**项目检查：** 这些步骤假定项目已经在用 OpenSpec。在第一个会写入任何东西的步骤（`new change`、`archive`、`sync specs`，或撰写产物文件）之前，先确认项目有根：运行 `openspec list --json`（已选中 store 时带 `--store <id>`，此时 store 就是根）并读取 `root`。有 root 对象说明项目已配置；`"root": null` 说明没有 —— 这里不存在 `openspec/` 目录，`openspec new change` 这类写入会顺手造一个出来。该命令同时以非零退出，这是它在回答问题而不是 CLI 坏了，所以请读 JSON，而不是重试或绕开。

有一种 `"root": null` 与配置无关：当 `status` 的错误消息以 `Declared in` 或 `Invalid store declaration in` 开头，并点名本项目的 `openspec/config.yaml`（或 `config.yml`）时，说明该项目确实通过它声明的 store 在用 OpenSpec，只是本机解析不了（store 未注册，或 `store:` 行写法有误）。不要把它当成未初始化而跳过下面的分支：在写入之前停下，把该错误的 `message` 与 `fix` 展示给用户。

否则，在没有根的情况下，接下来怎么做取决于这个工作流是怎么被触达的：

- **自动选中**：你自己选了这个工作流，用户没有点名 OpenSpec、没有点名这个技能、也没有按名称调用它。请停止使用 OpenSpec，按没有安装 OpenSpec 的常规方式回答请求。不要请用户去配置任何东西，也不要提 OpenSpec 配置。
- **明确的 OpenSpec 请求**：用户点名了 OpenSpec、点名了这个技能，或按名称调用它。在写入之前停下并询问如何继续：为本项目做配置（`openspec init`）、指向他们已有的 store（`--store <id>`），或本次请求不使用 OpenSpec 继续。等他们回答。

两种分支下都不要顺手造根：用户没要求就不要运行 `openspec init`，不要手工创建 `openspec/` 文件，也不要让某条命令替你创建。

---

## 预检

开始之前，检查 OpenSpec CLI 是否安装：

```bash
# Unix/macOS
openspec --version 2>&1 || echo "CLI_NOT_INSTALLED"
# Windows (PowerShell)
# if (Get-Command openspec -ErrorAction SilentlyContinue) { openspec --version } else { echo "CLI_NOT_INSTALLED" }
```

**若 CLI 未安装：**
> OpenSpec CLI 尚未安装。请先安装，再回到 `openspec-onboard`。

未安装就停在这里。

---

## 阶段 1：欢迎

展示：

```
## 欢迎使用 OpenSpec！

我会用你代码库里的一个真实任务，带你走完一整个 change 循环 —— 从想法到实施。一路走下来，你就通过动手学会了这套工作流。

**我们会做的事：**
1. 在你代码库里挑一个小的真实任务
2. 简要探索这个问题
3. 创建一个 change（承载我们工作的容器）
4. 构建产物：proposal → specs → design → tasks
5. 实施各项任务
6. 归档已完成的 change

**用时：** 约 15-20 分钟

先从找一件可做的事开始。
```

---

## 阶段 2：选题

### 代码库分析

扫一遍代码库，找小的改进机会。看这些：

1. **TODO/FIXME 注释** —— 在代码文件里搜 `TODO`、`FIXME`、`HACK`、`XXX`
2. **缺失的错误处理** —— 吞掉错误的 `catch` 块、没有 try-catch 的高风险操作
3. **没有测试的函数** —— 把 `src/` 与测试目录交叉比对
4. **类型问题** —— TypeScript 文件里的 `any`（`: any`、`as any`）
5. **调试残留** —— 非调试代码里的 `console.log`、`console.debug`、`debugger`
6. **缺失的校验** —— 没有校验的用户输入处理

也看看最近的 git 活动：
```bash
# Unix/macOS
git log --oneline -10 2>/dev/null || echo "No git history"
# Windows (PowerShell)
# git log --oneline -10 2>$null; if ($LASTEXITCODE -ne 0) { echo "No git history" }
```

### 给出建议

基于分析，给出 3-4 条具体建议：

```
## 任务建议

扫过你的代码库后，这些是不错的起步任务：

**1. [最有希望的那个任务]**
   位置：`src/path/to/file.ts:42`
   范围：约 1-2 个文件，约 20-30 行
   为什么合适：[简要理由]

**2. [第二个任务]**
   位置：`src/another/file.ts`
   范围：约 1 个文件，约 15 行
   为什么合适：[简要理由]

**3. [第三个任务]**
   位置：[位置]
   范围：[估计]
   为什么合适：[简要理由]

**4. 别的？**
   告诉我你想做什么。

哪个任务你感兴趣？（选个编号，或描述你自己的）
```

**若什么都没找到：** 退回到问用户想建什么：
> 我在你的代码库里没找到明显的顺手改进点。有没有什么小事你一直想加或想修？

### 范围守则

若用户挑的或描述的事情太大（大功能、多日工作量）：

```
这是个有价值的任务，但对你第一次跑 OpenSpec 来说可能偏大了。

为了学工作流，小一点更好 —— 这样你能看完整循环，又不会卡在实施细节里。

**选项：**
1. **切小一点** —— [他们的任务] 里最小有用的那一块是什么？也许就是 [具体切法]？
2. **换一个** —— 换上面别的建议，或另一个小任务？
3. **就做这个** —— 你确实想啃它，我们也可以。只是知道会花更久。

你更倾向哪种？
```

用户坚持就让他们覆盖 —— 这是软守则。

---

## 阶段 3：探索演示

选定任务后，简要演示探索模式：

```
在创建 change 之前，我先快速给你看看**探索模式** —— 它就是你在定方向之前把问题想透的方式。
```

花 1-2 分钟看相关代码：
- 读涉及的文件
- 有帮助就画个简单的 ASCII 图
- 记下需要考量的点

```
## 快速探索

[你的简要分析 —— 发现了什么、有哪些考量]

┌─────────────────────────────────────────┐
│   [可选：有帮助的 ASCII 图]             │
└─────────────────────────────────────────┘

在实施某个 change 之前，先用探索把问题想清楚。

现在来创建一个 change 承载我们的工作。
```

**暂停** —— 等用户确认再继续。

---

## 阶段 4：创建 change

**解释：**
```
## 创建一个 change

OpenSpec 里的「change」是围绕一件工作所有思考与规划的容器。它住在 `openspec status --change "<name>" --json` 报告的 `changeRoot`，里面装着你的产物 —— proposal、specs、design、tasks。

我来为我们的任务创建一个。
```

**执行：** 用推出来的 kebab-case 名称创建 change：
```bash
openspec new change "<derived-name>"
```

**展示：**
```
已创建：<changeRoot from status JSON>

目录结构：
```
<changeRoot>/
├── proposal.md    ← 为什么做这件事（空的，我们会填）
├── design.md      ← 怎么建它（空的）
├── specs/         ← 详细需求（空的）
└── tasks.md       ← 实施清单（空的）
```

现在来填第一个产物 —— proposal。
```

---

## 阶段 5：Proposal

**解释：**
```
## Proposal

proposal 捕获我们**为什么**做这个 change，以及它高层次上**包含什么**。它是这件事的「电梯陈述」。

我照我们的任务起草一份。
```

**执行：** 起草 proposal 内容（先不保存）：

`<capability-path>` 是相对 `specs/` 的 spec 目录（例如
`user-auth` 或 `identity/user-auth`）。修改既有能力时要沿用确切的既有路径。
新能力则遵循项目既有的 spec 组织方式。

```
这是起草的 proposal：

---

# Proposal

## Why

[1-2 句话说明问题/机会]

## What Changes

[用要点列出会有什么不同]

## Capabilities

### New Capabilities
- `<capability-path>`：[简要描述]

### Modified Capabilities
<!-- 如果改的是既有行为 -->
- `<existing-capability-path>`：[简要描述]

## Impact

- `src/path/to/file.ts`：[改动什么]
- [其他文件（如适用）]

---

这抓住意图了吗？保存之前我可以调整。
```

**暂停** —— 等用户批准/反馈。

批准后保存 proposal：
```bash
openspec instructions proposal --change "<name>" --json
```
然后把内容写到 `openspec instructions proposal --change "<name>" --json` 给出的 `resolvedOutputPath`。

```
Proposal 已保存。这是你的「为什么」文档 —— 理解演变时可以随时回来细化它。

接下来：specs。
```

---

## 阶段 6：Specs

**解释：**
```
## Specs

specs 用精确、可测试的方式定义我们**建什么**。它们用需求/场景格式，让预期行为一目了然。

像这样的小任务，可能只需要一个 spec 文件。
```

**执行：** 确定 spec 文件该建在哪：
```bash
openspec instructions specs --change "<name>" --json
# 用 JSON 里的 resolvedOutputPath。若是 glob，用 schema 说明与该 change 的上下文选具体文件路径。
```

起草 spec 内容：

```
这是 spec：

---

# Spec Delta

## ADDED Requirements

### Requirement: <Name>

<系统应当做什么的描述>

#### Scenario: <Scenario name>

- **WHEN** <触发条件>
- **THEN** <预期结果>
- **AND** <如有需要的补充结果>

---

这种 WHEN/THEN/AND 格式让需求可测试。你几乎可以直接把它们当测试用例读。
```

保存到从 `resolvedOutputPath` 选出的具体文件路径。

---

## 阶段 7：Design

**解释：**
```
## Design

design 捕获我们**怎么**建它 —— 技术决策、取舍、做法。

小改动可以很简短。这没问题 —— 并非每个 change 都需要深的设计讨论。
```

**执行：** 起草 design.md：

```
这是 design：

---

# Design

## Context

[关于当前状态的简要背景]

## Goals / Non-Goals

**Goals：**
- [我们想达成什么]

**Non-Goals：**
- [明确不在范围内的]

## Decisions

### Decision 1: [关键决策]

[做法与理由说明]

---

对一个小任务，这就够了 —— 抓住关键决策，不过度设计。
```

保存到 `openspec instructions design --change "<name>" --json` 给出的 `resolvedOutputPath`。

---

## 阶段 8：Tasks

**解释：**
```
## Tasks

最后，把工作拆成实施任务 —— 驱动 apply 阶段的复选框。

它们应当小、清楚、顺序合理。每组都带着自己那部分工作所需的测试与文档 —— 最后一组只做集成检查。
```

**执行：** 基于 specs 与 design 生成任务：

```
这是实施任务：

---

# Tasks

## 1. [类别或文件]

- [ ] 1.1 [具体任务] — 验证：[测试、命令、可观察行为或交付产物]
- [ ] 1.2 [具体任务] — 验证：[测试、命令、可观察行为或交付产物]

## 2. 集成验证

- [ ] 2.1 用 [端到端测试或可观察结果] 验证 [较广的集成或系统行为]

---

每个复选框都会在 apply 阶段变成一个工作单元。这个任务拆分看起来对吗？
```

**暂停** —— 等用户批准/反馈。

批准后保存到 `openspec instructions tasks --change "<name>" --json` 给出的 `resolvedOutputPath`。

然后问：
> 「任务已保存。准备好实施了吗？」

**暂停** —— 等用户确认再实施。

---

## 阶段 9：Apply（实施）

**解释：**
```
## 实施

现在我们逐项实施任务，边做边勾。我会逐条说明，偶尔提一句 specs/design 如何影响了做法。
```

**执行：** 对每个任务：

1. 说明：「正在做任务 N：[描述]」
2. 在代码库里实施该改动
3. 自然地引用 specs/design：「spec 说 X，所以我这样做 Y」
4. 在 tasks.md 里标记完成：`- [ ]` → `- [x]`
5. 简短状态：「✓ 任务 N 完成」

讲解保持轻 —— 不要逐行解释代码。

所有任务之后：

```
## 实施完成

所有任务已完成：
- [x] 任务 1
- [x] 任务 2
- [x] ...

该 change 已实施！还有一步 —— 来归档它。
```

---

## 阶段 10：归档

**解释：**
```
## 归档

change 完成后就归档。归档路径由 `planningHome.changesDir` 与日期推出。

归档后的 change 成为你项目的决策史 —— 以后随时能翻出来，理解某件事为什么那样建。
```

**执行：** 归档该 change（`--yes` 会替你回答确认提示，这些提示你无法从工具调用里作答）：
```bash
openspec archive "<name>" --yes
```

**展示：**
```
已归档到：`<planningHome.changesDir>/archive/<target-name>/`（目标名前面会加今天的日期，除非名称已以 `YYYY-MM-DD-` 开头 —— 那就原样保留，不再加第二个日期）

该 change 现在成了你项目历史的一部分。代码在你的代码库里，决策记录被保留下来。
```

---

## 阶段 11：回顾与下一步

```
## 恭喜！

你刚走完一整个 OpenSpec 循环：

1. **探索** —— 把问题想透
2. **新建** —— 创建 change 容器
3. **Proposal** —— 捕获为什么
4. **Specs** —— 详细定义做什么
5. **Design** —— 决定怎么做
6. **Tasks** —— 拆成步骤
7. **Apply** —— 实施工作
8. **归档** —— 保存记录

同样的节奏适用于任何规模的 change —— 小修复或大功能都一样。

---

## 技能参考

列出本次会话里你可用的 OpenSpec 工作流，每条一句说明。无法调用的略过。

---

## 下一步？

对于你想建的东西，让我来起一个 change。
```

---

## 优雅退出

### 用户想中途停下

若用户说需要停下、想歇一会，或看起来没兴趣了：

```
没问题！你的 change 保存在 `openspec status --change "<name>" --json` 报告的 `changeRoot`。

以后想接着来时，`openspec status --change "<name>" --json` 会准确显示该 change 的进展。
从你可用的工作流里给出一个下一步建议。

工作不会丢。准备好了随时回来。
```

优雅退出，不施压。

### 用户只想要技能参考

若用户说只想看看技能、想跳过教程：

```
## OpenSpec 快速参考

列出本次会话里你可用的 OpenSpec 工作流，每条一句说明。无法调用的略过。

让我来起你的第一个 change。
```

优雅退出。

---

## 守则

- **在关键转折处遵循「解释 → 执行 → 展示 → 暂停」模式**（探索后、proposal 草稿后、tasks 后、归档后）
- **实施时讲解保持轻** —— 教学而不说教
- **不要跳阶段**，哪怕 change 很小 —— 目标是教会工作流
- **在标记处停下来等确认**，但不要过度暂停
- **优雅处理退出** —— 绝不施压让用户继续
- **用真实的代码库任务** —— 不要模拟或用假例子
- **温和地调整范围** —— 引导到更小的任务，但尊重用户选择
