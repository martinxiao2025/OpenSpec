# Skills

> 每个 OpenSpec skill：参数、它会创建什么，以及它会如何响应。

<!-- 2026-08-11 起草：每个条目由一个子智能体负责，逐条对照
src/core/templates/workflows/ 下对应的工作流模板核实每一项说法；随后由主会话
汇总并做一致性润色。术语：一律写 "change proposal"，不写光秃秃的 "change"
（用户决定，2026-08-11）。形态（经用户评审）：开头用要点定义 Core/Optional，
然后一张索引表（Skill / Job / Type），再是一串平铺的 H2 条目，与
cli.md 的形态一致——不设分组章节。每个条目的配方：一句职责说明，然后一张
两列的键值表（表头 "Contract | Description"，所有条目统一），承载纯粹的输入/输出约定，
每个事实一行：Arguments（你传什么；每个单元格自含其可选/歧义行为）/
Creates（写入的确切路径；始终说明代码边界）/ Response（智能体回报什么、在哪里停下）。
不写判断类行：除职责句外不谈何时使用，不做 Not-for 路由，不放入门链接
（指南链接到这里，而不是反过来）。ff 的职责写的是"创建 change proposal"，
因为它的模板会无条件搭一个新骨架（重名时会重定向），这与旧的"剩余产物"
说法相矛盾。展示的路径是默认的单仓库布局，不加说明：参考页陈述默认值，
"store 会移动规划之家"这个事实由 multi-repo/stores.md 来讲（各工具的命令写法
同样留在 setup.md 和 supported-tools.md；用户砍掉了同时承载两者的 NOTE，
2026-08-11）。H2 条目同时充当站点右栏目录和指南深链的锚点。源文件没有 frontmatter：
sync-docs.mjs 把 H1 提升为标题、把 > 行提升为描述（README 在页面索引里逐字固定了 > 行）。
刻意排除的内容各有归属：各工具的命令写法与语法（reference/supported-tools.md）、
示例对话（快速上手与指南）、技巧与何时使用的判断（指南负责）、
疑难排查（help/troubleshooting.md）、旧版 /openspec:* 命令（help/legacy/migration.md）。
来源：旧 docs/commands.md 按 sources.md 映射到这里；其中不受支持的说法（apply"跑测试"、
bulk-archive 的名称参数、tasks.md 固定文件名）已对照模板核实并删除。
skill 名来自 WORKFLOW_TO_SKILL_DIR（src/core/profile-sync-drift.ts）以及
src/core/templates/workflows/ 下的模板；核心集合见 src/core/profiles.ts:14。"Optional"
是文档里的集合标签（原为 "Expanded"；2026-08-12 改名：产品里唯一保存的
profile 值只有 core 和 custom，所以 "expanded" 读起来像第三种 profile）。 -->

每个 skill 是一个文件夹。你的智能体会先读它的 `SKILL.md`。有些 skill 还有 `references/` 文件夹存放额外细节。只有任务需要时智能体才会打开参考文件，因此 skill 可以写得更丰富，又不会挤占你智能体的上下文。`openspec update` 会让文件夹里的每个文件保持最新。

这些 skill 分为两套：

- **Core（核心）**：默认安装，是主要的规划循环。
- **Optional（可选）**：只有你通过 [Profiles](../customize/profiles.md) 添加时才会安装。

`openspec` 路由技能不属于任何一套。它随每个 profile 一起安装。

每个 skill 都期望项目已经在使用 OpenSpec。在第一个会写入任何东西的步骤之前，skill 会检查能否解析出根。没有根时怎么办，取决于它是怎么被触发的：

- **自动选中**：智能体自行挑选了这个 skill，你并没有点名 OpenSpec。它会放下 OpenSpec，按没有安装 OpenSpec 的方式正常回答你的请求。
- **明确的 OpenSpec 请求**：你点名了 OpenSpec，或按名字调用了该 skill。它会在写入前停下，询问你希望怎么做：在这里运行 `openspec init`、用 `--store <id>` 指向某个 store，或者不启用 OpenSpec 继续。它会等你回答。

按名字调用 skill 永远属于第二种情况。如果某个项目的 `openspec/config.yaml` 指明了一个本机无法解析的 store（未注册，或 `store:` 行格式不对），它不会被当作未初始化：skill 会停下并展示 store 错误及其修复方法。无论哪种情况，skill 都不会自行创建 `openspec/` 目录。下面各条目描述的是根已就位之后，每个 skill 做什么。

| Skill | 职责 | 类型 |
|---|---|---|
| [openspec](#openspec) | 路由技能。什么都能问它，它要么作答，要么把请求交给合适的 skill | 始终安装 |
| [openspec-explore](#openspec-explore) | 在想法变成 change 提案之前先把它想透 | Core |
| [openspec-propose](#openspec-propose) | 一步创建 change 提案及其全部规划产物 | Core |
| [openspec-apply-change](#openspec-apply-change) | 实施 change 提案里的任务 | Core |
| [openspec-update-change](#openspec-update-change) | 修订 change 提案的计划 | Core |
| [openspec-sync-specs](#openspec-sync-specs) | 把 change 提案的规范更新合并进 `specs/` | Core |
| [openspec-archive-change](#openspec-archive-change) | 把已完成的 change 提案移入归档 | Core |
| [openspec-new-change](#openspec-new-change) | 以空脚手架的形式起一个 change 提案 | Optional |
| [openspec-continue-change](#openspec-continue-change) | 逐个创建下一个规划产物 | Optional |
| [openspec-ff-change](#openspec-ff-change) | 一次创建 change 提案及实施所需的全部产物 | Optional |
| [openspec-verify-change](#openspec-verify-change) | 检查实现是否与计划一致 | Optional |
| [openspec-bulk-archive-change](#openspec-bulk-archive-change) | 一次归档多个 change 提案 | Optional |
| [openspec-onboard](#openspec-onboard) | 完整做一个真实 change 提案，借此学会工作流 | Optional |

下面每个条目都会点出负责下一步的 skill。无论你的 profile 如何，skill 内容都一样，所以它不能假设下一个 skill 一定存在。当某一步属于另一个 skill 时，它要么在运行时检查（"如果那个 skill 已安装，否则……"），要么按 CLI 打印的补救步骤走。你得到哪一套由 [Profiles](../customize/profiles.md) 决定。

## openspec

路由技能，是 OpenSpec 一切事务的单一入口。不知道要哪个 skill 时从这里开始。想问什么都行。它会检查你项目的状态，然后作答，或把请求交给负责的 skill。单靠模型，它只能靠猜 OpenSpec 的文件夹和命令；路由技能给了它这张地图。

| 约定 | 说明 |
|---|---|
| **参数** | 任意内容。一个问题（"add-auth 进展到哪了？""怎么加一个 schema？"）、一步操作，或按顺序的多步操作（"先验证 add-auth，然后归档它"）。 |
| **创建** | 它自己不创建任何东西。每个请求都交给负责的 skill（见上表），适用那个 skill 的约定。如果那个 skill 没安装，路由技能会用 CLI 完成这一步，并告诉你怎么添加该 skill。 |
| **响应** | 问题类请求会得到现状、下一步，以及在你同意后替你执行的提议。工作类请求会得到那个 skill 回报的内容。多步操作一次运行一个 skill，任何一步需要你确认时就停下。 |

## openspec-explore

在想法变成 change 提案之前先把它想透。

| 约定 | 说明 |
|---|---|
| **参数** | 一个主题：想法、问题、方案比较，或一个已存在的 change 提案名（在上下文中探索它）。什么都不给就进入探索模式。 |
| **创建** | 默认不创建任何东西。它只读取和调查。经你要求才会记录洞察：在 `openspec/changes/<name>/` 下新建 change 提案，或更新已有提案的 proposal、design、specs、tasks。绝不写代码。 |
| **响应** | 一段没有强制输出的开放式对话。当思路成形时，它会总结问题、方案、待定问题和下一步，并提议记录下来。由你决定。实施永远不从这开始。 |

## openspec-propose

一步创建 change 提案并生成它的全部规划产物。

| 约定 | 说明 |
|---|---|
| **参数** | 一个 kebab-case 名称（`add-dark-mode`）或一段普通描述。两者都不给时会追问。 |
| **创建** | `openspec/changes/<name>/`，按依赖顺序写入 schema 定义的全部产物（spec-driven：proposal、spec 增量、design、tasks）。绝不写代码。 |
| **响应** | 已创建的产物，可供评审，以及下一步。到此为止；实施要等 `openspec-apply-change`。 |

## openspec-apply-change

实施 change 提案里的任务，沿清单推进，直到完成或被阻塞。

| 约定 | 说明 |
|---|---|
| **参数** | change 提案名称（`add-auth`），可选。目标不明确时，它会列出进行中的 change 提案让你选。 |
| **创建** | 代码：每个任务所需的最小改动，写进你的项目文件。在 change 提案里，它在被跟踪文件（由 `sourcePath` 和从 1 起的 `line` 指定）中勾掉每个已完成任务（`- [ ]` 改为 `- [x]`）。schema 可以把任务分散在多个文件中跟踪。 |
| **响应** | 逐任务进度，然后是总体计数（N/M 个任务完成）。全部完成：建议 `openspec-archive-change`。因缺少产物被阻塞：展示缺什么，并给出 CLI `instruction` 字段里的补救步骤。任务不清楚或出错：暂停并询问。 |

## openspec-update-change

修订 change 提案已有的规划产物，并保持它们彼此一致。

| 约定 | 说明 |
|---|---|
| **参数** | change 提案名称（可选），加上你想要的修订。没有说明修订内容时，它会做一次一致性复核：产物互相对照，检查矛盾、缺口和重复。 |
| **创建** | 编辑已存在的产物文件。一个例外：对于以 glob 书写（如 `specs/**/*.md`）且已至少有一个文件的产物，在你确认路径后，它可以补一个缺失的配套文件。对于还没有任何文件的产物，它会展示如何用 `openspec instructions` 创建下一个就绪文件。绝不写代码。 |
| **响应** | 逐条展示建议的修订，一次一个产物，只有你确认后才写入。结尾给出修订了什么和下一步；实施要等 `openspec-apply-change`。 |

## openspec-sync-specs

把 change 提案的规范更新合并进 `specs/`，但不归档它。

| 约定 | 说明 |
|---|---|
| **参数** | change 提案名称，可选。你也可以只指定它的一部分增量规范，此时只同步那些。 |
| **创建** | 为每份增量规范编辑或创建 `openspec/specs/<capability-path>/spec.md`，把新增、修改、删除和重命名的需求合并进主规范。绝不写代码。 |
| **响应** | 更新后的 specs 通过校验之后，按能力汇总新增、修改、删除或重命名的需求。change 提案保持进行中；归档要等 `openspec-archive-change`。 |

## openspec-archive-change

把已完成的 change 提案移入归档。

| 约定 | 说明 |
|---|---|
| **参数** | change 提案名称，可选。 |
| **创建** | 把 change 提案文件夹移到 `openspec/changes/archive/YYYY-MM-DD-<name>/`（名称已以日期开头时不再加日期）。经你同意，它会先同步尚未处理的增量规范。安装了 `openspec-sync-specs` 时，它运行那个工作流；否则自己把增量规范合并进主 specs。绝不写代码。 |
| **响应** | 产物或任务未完成就归档时，先警告并询问；存在增量规范时询问是否同步。结尾给出摘要：名称、schema、归档位置、规范同步状态以及任何警告。 |

## openspec-new-change

以空脚手架的形式起一个 change 提案。

| 约定 | 说明 |
|---|---|
| **参数** | 一个 kebab-case 名称（`add-user-auth`）或普通描述；只有使用非默认工作流时才需给出 schema 名。两者都不给时会问你想构建什么。 |
| **创建** | `openspec/changes/<name>/` 作为空脚手架：还没有任何产物，绝不写代码。 |
| **响应** | 脚手架的名称与位置、工作流的产物顺序、状态（0/N 完成），以及第一个产物的模板。撰写产物要等 `openspec-continue-change`。 |

## openspec-continue-change

在 change 提案里逐个创建下一个规划产物。

| 约定 | 说明 |
|---|---|
| **参数** | change 提案名称，可选。仍不明确时，它会让你从最近修改过的那些里选。 |
| **创建** | schema 顺序中下一个就绪的单个产物，写入 change 提案文件夹。每次运行一个产物，绝不写代码。 |
| **响应** | 已创建的产物、进度（M 个中的 N 个完成），以及它解锁了哪些产物。规划完成时会说明；实施转到 `openspec-apply-change`。 |

## openspec-ff-change

一次创建 change 提案以及实施所需的全部规划产物。

| 约定 | 说明 |
|---|---|
| **参数** | 一个 kebab-case 名称或普通描述。两者都不给时会追问。如果指定的 change 提案已存在，它会建议改为继续那个。 |
| **创建** | `openspec/changes/<name>/` 以及实施所需的所有规划产物，按依赖顺序（spec-driven：proposal、specs、design、tasks），只略过标记为跳过或有条件的产物。绝不写代码。 |
| **响应** | change 提案的名称与位置、创建的每个产物，以及跳过的有条件产物及其原因。到此为止；实施要等 `openspec-apply-change`。 |

## openspec-verify-change

检查实现是否与 change 提案的产物一致。

| 约定 | 说明 |
|---|---|
| **参数** | change 提案名称，可选。不明确时会询问，并列出带 tasks 产物的 change 提案。 |
| **创建** | 不创建任何东西。它读取 change 提案的产物和代码库。验证只出报告。 |
| **响应** | 一份报告：完整性、正确性、一致性三项的评分卡，随后是 CRITICAL、WARNING、SUGGESTION 级别的问题与建议，最后给出能否归档的评估。它不改变任何东西，也不归档。 |

## openspec-bulk-archive-change

一次归档多个 change 提案。

| 约定 | 说明 |
|---|---|
| **参数** | 无。它列出进行中的 change 提案，让你任意多选，并提供全选选项。一个都没有时它会说明并停下。 |
| **创建** | 每个被归档的 change 提案得到 `openspec/changes/archive/YYYY-MM-DD-<name>/`（已带日期的名称保留原前缀）。各自在归档前先通过 `openspec-sync-specs` 同步规范增量。绝不写代码。 |
| **响应** | 每个 change 提案的状态表，以及整个批次的一次确认；随后汇总已归档、已跳过、失败的数量，外加规范同步结果。当两个 change 提案触及同一份 spec 时，它会检查代码库并按从旧到新的顺序同步已实施的增量。 |

## openspec-onboard

完整做一个真实的 change 提案，借此学会工作流。

| 约定 | 说明 |
|---|---|
| **参数** | 无。它会扫描你的代码库找一些小的起手任务，让你选一个或自己描述一个。 |
| **创建** | 为所选任务创建一个真实的 change 提案，逐个产物推进，在你确认实施后再写真实代码。最后归档该 change 提案。 |
| **响应** | 一次带旁白的完整循环演示，其间停顿等待你输入：探索、创建、逐个构建产物、实施、归档。结尾给出回顾，并指向 `openspec-propose`。大约需要 15 到 20 分钟。 |
