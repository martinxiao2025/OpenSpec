# OPSX 工作流

> 欢迎到 [Discord](https://discord.gg/YctCnvvshC) 提反馈。

## 它是什么？

OPSX 现在是 OpenSpec 的标准工作流。

它是用于 OpenSpec change 的**流动、迭代式工作流**。不再有僵化的阶段 —— 只有你随时能做的动作。

## 为什么要有它

旧版 OpenSpec 工作流能用，但它是**锁死的**：

- **指令是硬编码的** —— 埋在 TypeScript 里，你改不了
- **全有或全无** —— 一条大命令造出一切，无法单独试某一块
- **结构固定** —— 所有人同一套工作流，无法定制
- **黑盒** —— AI 输出不好时，你没法调提示词

**OPSX 把它打开。** 现在任何人都能：

1. **试验指令** —— 改一个模板，看 AI 是否做得更好
2. **细粒度测试** —— 独立校验每个产物的指令
3. **定制工作流** —— 定义你自己的产物与依赖
4. **快速迭代** —— 改模板，立刻测，无需重建

```
旧版工作流：                           OPSX：
┌────────────────────────┐           ┌────────────────────────┐
│  硬编码在包内           │           │  schema.yaml           │◄── 改这个
│  （改不了）             │           │  templates/*.md        │◄── 或这个
│        ↓               │           │        ↓               │
│  等新版本发布           │           │  立即生效              │
│        ↓               │           │        ↓               │
│  指望它更好             │           │  自己试                │
└────────────────────────┘           └────────────────────────┘
```

**它是给所有人的：**
- **团队** —— 造出贴合你实际工作方式的工作流
- **高阶用户** —— 调提示词，为你的代码库拿到更好的 AI 输出
- **OpenSpec 贡献者** —— 不发版也能试验新路径

我们都还在摸索什么最有效。OPSX 让我们能一起学。

## 用户体验

**线性工作流的问题：**
你先「在规划阶段」，然后「在实施阶段」，然后「完成」。但真实工作不是这样。你实施了一点，发现设计错了，需要更新 specs，继续实施。线性阶段在和工作实际发生的方式对着干。

**OPSX 的做法：**
- **动作，而非阶段** —— 创建、实施、更新、归档 —— 随时做任何一个
- **依赖是使能者** —— 它们显示什么可能，而非下一步必须什么

```
  proposal ──→ specs ──→ design ──→ tasks ──→ 实施
```

## 设置

```bash
# 确认已安装 openspec —— 技能会自动生成
openspec init
```

这会在 `.claude/skills/`（或等价位置）创建 AI 编码助手能自动检测的技能。

默认情况下 OpenSpec 使用 `core` 工作流配置档（`propose`、`explore`、`apply`、`update`、`sync`、`archive`）。若想要扩展工作流命令（`new`、`continue`、`ff`、`verify`、`bulk-archive`、`onboard`），用 `openspec config profile` 配置它们，再用 `openspec update` 应用。

设置期间会提示你创建 **项目配置**（`openspec/config.yaml`）。这是可选的，但推荐。

## 项目配置

项目配置让你设定默认值，并把项目特有的上下文注入所有产物。

### 创建配置

配置在 `openspec init` 期间创建，或手动创建：

```yaml
# openspec/config.yaml
schema: spec-driven

context: |
  Tech stack: TypeScript, React, Node.js
  API conventions: RESTful, JSON responses
  Testing: Vitest for unit tests, Playwright for e2e
  Style: ESLint with Prettier, strict TypeScript

rules:
  proposal:
    - Include rollback plan
    - Identify affected teams
  specs:
    - Use Given/When/Then format for scenarios
  design:
    - Include sequence diagrams for complex flows
```

### 配置字段

| 字段 | 类型 | 说明 |
|-------|------|-------------|
| `schema` | string | 新 change 的默认 schema（例如 `spec-driven`） |
| `context` | string | 注入所有产物指令的项目上下文 |
| `rules` | object | 按产物的规则，以产物 ID 为键 |

### 它如何工作

**Schema 优先级**（从高到低）：
1. CLI 参数（`--schema <name>`）
2. Change 元数据（change 目录里的 `.openspec.yaml`）
3. 项目配置（`openspec/config.yaml`）
4. 默认（`spec-driven`）

**上下文注入：**
- context 被前置到每个产物的指令里
- 包在 `<context>...</context>` 标签中
- 帮 AI 理解你项目的约定

**规则注入：**
- 规则只为匹配的产物注入
- 包在 `<rules>...</rules>` 标签中
- 出现在 context 之后、模板之前

### 各 schema 的产物 ID

**spec-driven**（默认）：
- `proposal` —— Change 提案
- `specs` —— 规格
- `design` —— 技术设计
- `tasks` —— 实施任务

### 配置校验

- `rules` 中未知的产物 ID 会产生警告
- schema 名会对照可用 schema 校验
- context 有 50KB 大小限制
- 无效 YAML 会带行号报告

### 故障排查

**「Unknown artifact ID in rules: X」（rules 中有未知产物 ID）**
- 检查产物 ID 是否与你的 schema 匹配（见上面的列表）
- 运行 `openspec schemas --json` 看每个 schema 的产物 ID

**配置未生效：**
- 确保文件在 `openspec/config.yaml`（不是 `.yml`）
- 用校验器检查 YAML 语法
- 配置改动立即生效（无需重启）

**上下文过大：**
- context 上限 50KB
- 改为概括，或链接到外部文档

## 命令

| 命令 | 它做什么 |
|---------|--------------|
| `/opsx:propose` | 一步创建 change 并生成规划产物（默认快捷路径） |
| `/opsx:explore` | 推敲想法、调查问题、澄清需求 |
| `/opsx:new` | 起一个新的 change 骨架（扩展工作流） |
| `/opsx:continue` | 创建下一个产物（扩展工作流） |
| `/opsx:ff` | 快进规划产物（扩展工作流） |
| `/opsx:apply` | 实施任务，按需更新产物 |
| `/opsx:update` | 修订 change 的规划产物并保持其自洽 |
| `/opsx:verify` | 校验实现与产物一致（扩展工作流） |
| `/opsx:sync` | 把 delta specs 合并进主 specs（可选） |
| `/opsx:archive` | 完成时归档 |
| `/opsx:bulk-archive` | 归档多个已完成的 change（扩展工作流） |
| `/opsx:onboard` | 端到端 change 的引导式走查（扩展工作流） |

## 用法

### 探索一个想法
```
/opsx:explore
```
推敲想法、调查问题、比较选项。不需要结构 —— 就是个思考伙伴。当洞察成形，转入 `/opsx:propose`（默认）或 `/opsx:new`/`/opsx:ff`（扩展）。

### 起一个新 change
```
/opsx:propose
```
创建 change 并生成实施前所需的规划产物。

若已启用扩展工作流，也可以改用：

```text
/opsx:new        # 仅骨架
/opsx:continue   # 一次一个产物
/opsx:ff         # 一次创建全部规划产物
```

### 创建产物
```
/opsx:continue
```
按依赖显示什么可以创建，然后创建一个产物。反复使用可增量搭建你的 change。

```
/opsx:ff add-dark-mode
```
一次创建全部规划产物。当你要建什么已很清楚时用它。

### 实施（流动的部分）
```
/opsx:apply
```
挨个完成任务并勾选。若你在同时处理多个 change，可以运行 `/opsx:apply <name>`；否则它应从对话推断，判断不出时提示你选择。

### 更新一个 change
```
/opsx:update add-dark-mode - we're storing the theme in a cookie now
```
修订该 change 已有的规划产物，并向任意方向保持自洽（一次 design 编辑可能反向波及 proposal）。它从不编辑代码。每处编辑都先与你确认。它如何处理缺失文件而不另起产物，见 [update 参考](commands.md#opsxupdate)。

若该 change 已实施，它推荐 `/opsx:apply`，让代码追上修订后的计划。若你的修订改变了该 change 的*意图*，改为从头起。见[何时更新 vs 从头开始](#when-to-update-vs-start-fresh)。

### 同步 delta specs
```text
/opsx:sync
```
把当前 change 的 delta specs 合并进你的主 `openspec/specs/`，而不归档 —— change 保持进行中。它应用整个 delta：`## REMOVED` 下的需求从主 spec 删除，被改名的就地改标题，而 delta 未提及的内容保持不动。同步是可选的 —— 若你尚未同步，archive 会先提示你同步。想要在归档前更新主 specs、需要让并行 change 基于本 change 刚加的 specs，或想在归档前评审合并后的主 spec 时，就用它。

### 收尾
```
/opsx:archive   # 完成时移到归档（需要时会提示同步 specs）
```

<a id="when-to-update-vs-start-fresh"></a>
## 何时更新 vs 从头开始

你总能在实施前编辑 proposal 或 specs。但精修到什么时候就变成「这是另一份工作」？

### proposal 捕捉什么

proposal 定义三件事：
1. **意图** —— 你在解决什么问题？
2. **范围** —— 什么在内/在外？
3. **路径** —— 你打算怎么解决？

问题是：哪一个变了，变了多少？

### 在这些情况下更新已有 change：

**同一意图，精修执行**
- 你发现了没想到的边界情况
- 路径需要微调但目标没变
- 实施显示设计略有偏差

**范围收窄**
- 你意识到完整范围太大，想先发 MVP
- 「加大暗色模式」 → 「加大暗色模式开关（系统偏好留到 v2）」

**由学习驱动的修正**
- 代码库的结构不是你以为的那样
- 某个依赖表现不如预期
- 「用 CSS 变量」 → 「改用 Tailwind 的 `dark:` 前缀」

### 在这些情况下起新 change：

**意图根本性改变**
- 问题本身现在不一样了
- 「加大暗色模式」 → 「加一套含自定义颜色、字体、间距的完整主题系统」

**范围爆炸**
- change 长得实质上已是另一份工作
- 原 proposal 经更新后会面目全非
- 「修登录 bug」 → 「重写认证系统」

**原来那个可以完结**
- 原 change 可以被标记为「完成」
- 新工作是独立的，不是精修
- 完成「大暗色模式 MVP」 → 归档 → 新 change「增强暗色模式」

### 启发式判断

```
                        ┌─────────────────────────────────────┐
                        │     这是同一份工作吗？               │
                        └──────────────┬──────────────────────┘
                                       │
                    ┌──────────────────┼──────────────────┐
                    │                  │                  │
                    ▼                  ▼                  ▼
             同一意图？          重叠 >50%？        原来那个能
             同一问题？          同一范围？        在没有这些改动
                    │                  │          的情况下「完成」？
                    │                  │                  │
          ┌────────┴────────┐  ┌──────┴──────┐   ┌───────┴───────┐
          │                 │  │             │   │               │
         是               否  是           否   否              是
          │                 │  │             │   │               │
          ▼                 ▼  ▼             ▼   ▼               ▼
       更新             新建  更新          新建 更新            新建
```

| 检验 | 更新 | 新 change |
|------|--------|------------|
| **同一性** | 「同一件事，精修」 | 「另一份工作」 |
| **范围重叠** | 重叠 >50% | 重叠 <50% |
| **完结性** | 不改就没法「完成」 | 能完成原来那个，新工作独立 |
| **叙事** | 更新链讲得出一致的故事 | 打补丁会让人更困惑而非更清楚 |

### 原则

> **更新保上下文。新 change 给清晰。**
>
> 当你的思考历史有价值时选更新。
> 当从头开始比打补丁更清楚时选新建。

把它想成 git 分支：
- 做同一特性时继续提交
- 当它真的是新工作时起新分支
- 有时合入一个部分完成的特性，再为第二阶段起新分支

## 差别在哪？

| | 旧版（`/openspec:proposal`） | OPSX（`/opsx:*`） |
|---|---|---|
| **结构** | 一份大 proposal 文档 | 带依赖的离散产物 |
| **工作流** | 线性阶段：规划 → 实施 → 归档 | 流动动作 —— 随时做任何事 |
| **迭代** | 回退很别扭 | 随学习更新产物 |
| **定制** | 固定结构 | schema 驱动（定义你自己的产物） |

**关键洞察：** 工作不是线性的。OPSX 不再假装它是。

## 架构深入

本节解释 OPSX 在底层如何运作，以及它与旧版工作流比较。本节例子使用扩展命令集（`new`、`continue` 等）；默认 `core` 用户可把同一流程映射为 `propose → apply → sync → archive`。

### 哲学：阶段 vs 动作

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         旧版工作流                                           │
│                     （阶段锁定，全有或全无）                                  │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│   ┌──────────────┐      ┌──────────────┐      ┌──────────────┐             │
│   │    规划阶段   │ ───► │   实施阶段    │ ───► │   归档阶段    │             │
│   │   PLANNING   │      │ IMPLEMENTING │      │  ARCHIVING   │             │
│   └──────────────┘      └──────────────┘      └──────────────┘             │
│         │                     │                     │                       │
│         ▼                     ▼                     ▼                       │
│   /openspec:proposal   /openspec:apply      /openspec:archive              │
│                                                                             │
│   • 一次造出所有产物                                                        │
│   • 实施中无法回去更新 specs                                                │
│   • 阶段门强制线性推进                                                      │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘


┌─────────────────────────────────────────────────────────────────────────────┐
│                            OPSX 工作流                                       │
│                       （流动动作，迭代式）                                    │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│              ┌────────────────────────────────────────────┐                 │
│              │            动作（而非阶段）ACTIONS           │                 │
│              │                                            │                 │
│              │   new ◄──► continue ◄──► apply ◄──► archive │                 │
│              │    │          │           │           │    │                 │
│              │    └──────────┴───────────┴───────────┘    │                 │
│              │              任意顺序                       │                 │
│              └────────────────────────────────────────────┘                 │
│                                                                             │
│   • 一次一个产物，或快进                                                    │
│   • 实施中可更新 specs/design/tasks                                        │
│   • 依赖使能推进，阶段不存在                                                │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 组件架构

**旧版工作流**在 TypeScript 里用硬编码模板：

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                      旧版工作流的组件                                        │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│   硬编码模板（TypeScript 字符串）                                            │
│                    │                                                        │
│                    ▼                                                        │
│   按工具的配置器/适配器                                                     │
│                    │                                                        │
│                    ▼                                                        │
│   生成的命令文件（.claude/commands/openspec/*.md）                           │
│                                                                             │
│   • 固定结构，无产物意识                                                    │
│   • 改动需要改代码 + 重建                                                   │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

**OPSX** 使用外部 schema 与依赖图引擎：

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         OPSX 的组件                                          │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│   Schema 定义（YAML）                                                       │
│   ┌─────────────────────────────────────────────────────────────────────┐   │
│   │  name: spec-driven                                                  │   │
│   │  artifacts:                                                         │   │
│   │    - id: proposal                                                   │   │
│   │      generates: proposal.md                                         │   │
│   │      requires: []              ◄── 依赖                             │   │
│   │    - id: specs                                                      │   │
│   │      generates: specs/**/*.md  ◄── glob 模式                        │   │
│   │      requires: [proposal]      ◄── proposal 之后可用                 │   │
│   └─────────────────────────────────────────────────────────────────────┘   │
│                    │                                                        │
│                    ▼                                                        │
│   产物图引擎                                                                │
│   ┌─────────────────────────────────────────────────────────────────────┐   │
│   │  • 拓扑排序（依赖定序）                                             │   │
│   │  • 状态检测（文件系统存在性）                                        │   │
│   │  • 丰富指令生成（模板 + 上下文）                                     │   │
│   └─────────────────────────────────────────────────────────────────────┘   │
│                    │                                                        │
│                    ▼                                                        │
│   技能文件（.claude/skills/openspec-*/SKILL.md）                             │
│                                                                             │
│   • 跨编辑器兼容（Claude Code、Cursor、Devin）                              │
│   • 技能向 CLI 查询结构化数据                                               │
│   • 通过 schema 文件完全可定制                                              │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 依赖图模型

产物构成一张有向无环图（DAG）。依赖是**使能者**，不是门：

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
                                  │
                                  ▼
                          ┌──────────────┐
                          │  应用阶段     │
                          │ （requires:  │
                          │  tasks）     │
                          └──────────────┘
```

**状态迁移：**

```
   被挡 BLOCKED ──────────► 就绪 READY ──────────► 完成 DONE
      │                        │                       │
   缺依赖                  全部依赖                文件已在
                           已完成                  文件系统上
```

### 信息流

**旧版工作流** —— agent 收到静态指令：

```
  用户："/openspec:proposal"
           │
           ▼
  ┌─────────────────────────────────────────┐
  │  静态指令：                             │
  │  • 创建 proposal.md                     │
  │  • 创建 tasks.md                        │
  │  • 创建 design.md                       │
  │  • 创建 delta spec 文件                 │
  │                                         │
  │  不知道什么已存在，也不知道              │
  │  产物之间的依赖                          │
  └─────────────────────────────────────────┘
           │
           ▼
  Agent 一次造出所有产物
```

**OPSX** —— agent 查询丰富上下文：

```
  用户："/opsx:continue"
           │
           ▼
  ┌──────────────────────────────────────────────────────────────────────────┐
  │  第 1 步：查询当前状态                                                   │
  │  ┌────────────────────────────────────────────────────────────────────┐  │
  │  │  $ openspec status --change "add-auth" --json                      │  │
  │  │                                                                    │  │
  │  │  {                                                                 │  │
  │  │    "artifacts": [                                                  │  │
  │  │      {"id": "proposal", "status": "done"},                         │  │
  │  │      {"id": "specs", "status": "ready"},      ◄── 第一个就绪的      │  │
  │  │      {"id": "design", "status": "ready"},                          │  │
  │  │      {"id": "tasks", "status": "blocked",                          │  │
  │  │       "missingDeps": ["specs", "design"]}                          │  │
  │  │    ]                                                               │  │
  │  │  }                                                                 │  │
  │  └────────────────────────────────────────────────────────────────────┘  │
  │                                                                          │
  │  第 2 步：为就绪产物取得丰富指令                                         │
  │  ┌────────────────────────────────────────────────────────────────────┐  │
  │  │  $ openspec instructions specs --change "add-auth" --json          │  │
  │  │                                                                    │  │
  │  │  {                                                                 │  │
  │  │    "template": "# Specification\n\n## ADDED Requirements...",      │  │
  │  │    "dependencies": [{"id": "proposal", "path": "...", "done": true}│  │
  │  │    "unlocks": ["tasks"]                                            │  │
  │  │  }                                                                 │  │
  │  └────────────────────────────────────────────────────────────────────┘  │
  │                                                                          │
  │  第 3 步：读依赖 → 只创建一个产物 → 展示解锁了什么                        │
  └──────────────────────────────────────────────────────────────────────────┘
```

### 迭代模型

**旧版工作流** —— 迭代别扭：

```
  ┌─────────┐     ┌─────────┐     ┌─────────┐
  │/proposal│ ──► │ /apply  │ ──► │/archive │
  └─────────┘     └─────────┘     └─────────┘
       │               │
       │               ├── 「等等，设计错了」
       │               │
       │               ├── 选项：
       │               │   • 手动改文件（破坏上下文）
       │               │   • 放弃重来
       │               │   • 硬推过去之后再补
       │               │
       │               └── 没有官方的「回去」机制
       │
       └── 一次造出所有产物
```

**OPSX** —— 自然的迭代：

```
  /opsx:new ───► /opsx:continue ───► /opsx:apply ───► /opsx:archive
      │                │                  │
      │                │                  ├── 「设计错了」
      │                │                  │
      │                │                  ▼
      │                │             直接改 design.md
      │                │             然后继续！
      │                │                  │
      │                │                  ▼
      │                │         /opsx:apply 从你
      │                │         停下的地方接着做
      │                │
      │                └── 只创建一个产物，展示解锁了什么
      │
      └── 搭 change 骨架，等待方向
```

### 自定义 schema

用 schema 管理命令创建自定义工作流：

```bash
# 从零创建新 schema（交互式）
openspec schema init my-workflow

# 或复刻一个现有 schema 作为起点
openspec schema fork spec-driven my-workflow

# 校验你的 schema 结构
openspec schema validate my-workflow

# 看某个 schema 从哪解析（调试时有用）
openspec schema which my-workflow
```

schema 存放在 `openspec/schemas/`（项目本地，可版本控制）或 `~/.local/share/openspec/schemas/`（用户全局）。

**Schema 结构：**
```
openspec/schemas/research-first/
├── schema.yaml
└── templates/
    ├── research.md
    ├── proposal.md
    └── tasks.md
```

**schema.yaml 示例：**
```yaml
name: research-first
artifacts:
  - id: research        # 加在 proposal 之前
    generates: research.md
    requires: []

  - id: proposal
    generates: proposal.md
    requires: [research]  # 现在依赖 research

  - id: tasks
    generates: tasks.md
    requires: [proposal]
```

**依赖图：**
```
   research ──► proposal ──► tasks
```

### 小结

| 方面 | 旧版 | OPSX |
|--------|----------|------|
| **模板** | 硬编码 TypeScript | 外部 YAML + Markdown |
| **依赖** | 无（一次全给） | 带拓扑排序的 DAG |
| **状态** | 基于阶段的心智模型 | 文件系统存在性 |
| **定制** | 改源码、重建 | 创建 schema.yaml |
| **迭代** | 阶段锁定 | 流动，改任何东西 |
| **编辑器支持** | 按工具的配置器/适配器 | 单一技能目录 |

## Schemas

schema 定义存在哪些产物及其依赖。当前可用：

- **spec-driven**（默认）：proposal → specs → design → tasks

```bash
# 列出可用 schema
openspec schemas

# 看所有 schema 及其解析来源
openspec schema which --all

# 交互式创建新 schema
openspec schema init my-workflow

# 复刻现有 schema 以定制
openspec schema fork spec-driven my-workflow

# 使用前校验 schema 结构
openspec schema validate my-workflow
```

## 提示

- 在下定一个 change 之前，用 `/opsx:explore` 推敲想法
- 知道要什么时用 `/opsx:ff`，探索时用 `/opsx:continue`
- `/opsx:apply` 期间若有不对 —— 修产物，然后继续
- tasks 通过 `tasks.md` 里的复选框跟踪进度
- 随时查状态：`openspec status --change "name"`

## 反馈

这还很粗。这是有意的 —— 我们在摸索什么有效。

发现 bug？有好想法？来 [Discord](https://discord.gg/YctCnvvshC)，或在 [GitHub](https://github.com/Fission-AI/openspec/issues) 提 issue。
