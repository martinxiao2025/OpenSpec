# 术语表

OpenSpec 的所有术语集中一处，用平实语言定义。通读一遍，其余文档会读得更快。

术语先按主题分组，组内按字母顺序排列。

## 核心名词

**Spec（规范）。** 描述系统某部分如何行为的文档。specs 住在 `openspec/specs/`，按领域组织，由需求和场景构成。spec 是对「这个软件做什么」公认的答案。见[概念](concepts.md#specs)。

**真相源（Source of truth）。** 整体指 `openspec/specs/` 目录。它承载你系统当前公认的行为。change 提出对它的编辑，归档时应用这些编辑。

**Change（变更）。** 一个工作单元，打包为 `openspec/changes/<name>/` 下的文件夹。一个 change 装着那件工作的一切：它的 proposal、design、tasks，以及它引入的 spec 编辑。一个 change，一个特性或修复。

**Artifact（产物）。** change 内的一份文档。标准产物是 proposal、增量 specs、design 和 tasks。它们按依赖顺序创建，并彼此喂养。

**Delta spec（增量规范）。** change 内的一份 spec，只描述变的是什么，使用 `ADDED`、`MODIFIED`、`REMOVED` 各节，而不重述整份 spec。这正是 OpenSpec 能干净地编辑既有系统的原因。见[概念](concepts.md#delta-specs)。

**Domain（领域）。** specs 的逻辑分组，如 `auth/`、`payments/`、`ui/`。领域由你按自己理解系统的方式来选。

## spec 内部

**Requirement（需求）。** 系统必须具备的单项行为，通常用 RFC 2119 关键词书写：「系统 SHALL 在 30 分钟后使会话过期」。需求陈述*做什么*，而非*怎么做*。

**Scenario（场景）。** 需求落地时的具体、可测示例，通常采用 Given/When/Then 形式。场景让需求可验证：你可以据此写出自动化测试。

**RFC 2119 关键词。** MUST、SHALL、SHOULD、MAY，它们携带标准化含义，表明需求的严格程度。MUST 与 SHALL 是绝对的。SHOULD 是推荐，留有例外空间。MAY 是可选的。这个名字来自定义它们的互联网标准文档。

## 产物

**Proposal（`proposal.md`）。** change 的*为什么*与*做什么*：意图、范围和高层做法。你创建的第一个产物。

**Design（`design.md`）。** *怎么做*：技术做法、架构决策，以及你预计会碰的文件。简单 change 可省略。

**Tasks（`tasks.md`）。** 实施清单，带复选框。AI 在 `/opsx:apply` 期间逐项推进并勾掉。

## 生命周期

**Archive（归档）。** 完成一个 change 的动作。它的增量 specs 并入主 specs，change 文件夹移到 `openspec/changes/archive/YYYY-MM-DD-<name>/`。归档之后，你的 specs 描述新的现实。见[概念](concepts.md#archive)。

**Sync（同步）。** 把 change 的增量 specs 并入主 specs，但*不*归档该 change。通常自动进行（archive 会提议做），也可单独作为 `/opsx:sync` 用于长期运行的 change。见[命令](commands.md#opsxsync)。

## 工作流与命令

**OPSX。** OpenSpec 当前的标准工作流，围绕流动的动作而非僵硬的阶段构建。它的斜杠命令都以 `/opsx:` 开头。见 [OPSX 工作流](opsx.md)。

**Slash command（斜杠命令）。** 你在 AI 助手对话里输入的命令，如 `/opsx:propose`。斜杠命令驱动工作流。它们不是终端命令。见[命令如何工作](how-commands-work.md)。

**Explore（`/opsx:explore`）。** 思考伙伴命令。它读你的代码库、比较选项，把模糊想法理清为具体计划。它从不写代码，也不写别的，除非你让它把这次探索记录成一个 change，或它提议时你答应。有题目但还没计划时的推荐起点。见[先探索](explore.md)。

**CLI。** 你在终端运行的 `openspec` 程序。它设置项目、列出并校验 change、打开 dashboard、执行归档。OpenSpec 的终端半边。见 [CLI](cli.md)。

**Skill。** 一个指令文件夹（`.../skills/openspec-*/SKILL.md`），你的 AI 助手会自动检测并遵循。skills 是把 OpenSpec 工作流交付给助手的、正在形成的跨工具标准。

**Command file（命令文件）。** 按工具生成的斜杠命令文件（`.../commands/opsx-*`）。更早的交付机制，与 skills 并存仍受支持。你很少直接碰它们。

**Profile（配置档）。** 装进你项目的那组斜杠命令。**Core**（默认）是 `propose`、`explore`、`apply`、`update`、`sync`、`archive`。**expanded** 集合另加 `new`、`continue`、`ff`、`verify`、`bulk-archive`、`onboard`。用 `openspec config profile` 切换。

**Delivery（交付方式）。** OpenSpec 为你的工具安装 skills、命令文件，还是两者都装。全局配置，通过 `openspec update` 生效。

## 定制

**Schema（模式）。** 定义一个工作流有哪些产物、它们彼此如何依赖。内置默认是 `spec-driven`（proposal → specs → design → tasks）。你可以复刻它或自己写。见[定制](customization.md#custom-schemas)。

**Template（模板）。** schema 内的 Markdown 文件，塑造 AI 为某个产物生成什么。编辑模板会立刻改变 AI 的输出，无需重建。

**项目配置（`openspec/config.yaml`）。** 逐项目设置：默认 schema、注入每个规划请求的 `context:`，以及逐产物的 `rules:`。让 OpenSpec 了解你的技术栈与约定最省事的办法。见[定制](customization.md#project-configuration)。

**上下文注入（Context injection）。** 把项目背景放进 `config.yaml` 的 `context:` 字段，使它自动加到 AI 生成的每个产物里。比指望 AI 去读另一个文件更可靠。

**依赖图（Dependency graph）。** 由产物 `requires:` 关系形成的有向图。它是 DAG（有向无环图：箭头只向前，不成环），OpenSpec 靠它知道接下来你能创建什么。

**助推器，不是闸门（Enablers, not gates）。** 这一原则：产物依赖展示的是接下来*可能*做什么，而不是接下来*必须*做什么。你随时可以回头改任何产物。见[核心概念速览](overview.md#enablers-not-gates)。

## 跨仓库协作（beta）

这些术语仅当你的规划横跨多个 repo 时适用。它们处于 beta。多数用户可忽略。见 [Stores 用户指南](stores-beta/user-guide.md)。

**Store（存储仓）。** 一个独立 repo，其全部职责就是规划。它有你已经熟悉的 `openspec/` 形态（specs 与 changes），外加一个小身份文件。你在自己机器上按名称注册一次，此后任何 OpenSpec 命令都能从任何地方在其中工作。

**Reference（引用）。** 在代码 repo 的 `openspec/config.yaml` 里声明它借用的某个 store。引用是只读的：repos 保留自己的根，而 `openspec instructions` 会多出一份被引用 store 的 specs 索引，每条附带取用它的确切命令。

**Working context（工作上下文）。** `openspec context` 为当前 repo 汇总的东西：它的 OpenSpec 根，加上它引用的每个 store，各自附带取用方式。「我正在和什么一起工作？」的答案。

**Workset（工作集）。** 一份个人、机器本地的文件夹集合，供你一起打开（一个 store 加上你正在做的代码 repos）。用 `openspec workset create` 显式创建；这些本地路径不会被提交到共享的规划 repo。

## 另见

- [核心概念速览](overview.md)：五个想法，一页讲完
- [概念](concepts.md)：长版解释
- [命令如何工作](how-commands-work.md)：斜杠命令与 CLI 之别
