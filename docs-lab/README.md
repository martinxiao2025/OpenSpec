# docs-lab：OpenSpec 文档的并行重建

**状态：正文逐页落地中，其余仍是骨架**（真实标题加上一句 `>` 职责说明，网站会把它提取为页面描述）。线上站点从这棵树构建：`website/docs.sync.config.mjs` 把这些文件映射到已发布的页面，旧的 `docs/` 树站点已不再使用。

本 README 负责结构：有哪些页面，哪一页教什么。反向视角——从某件职责或某条消息指向负责它的页面——见 [message-map.md](message-map.md)。怎么写（风格、语气、格式）见 `write-openspec-docs` skill 的 [writing.md](../.agents/skills/write-openspec-docs/writing.md)。

## 每一页的标准

docs-lab 里每一页都从零手写。旧的 `docs/` 树只是事实的素材来源，绝不是可以搬过来的文本。

我们要的是读者能真正理解：每一页都读得顺、任何人都看得懂，不论其技能水平如何，最重要的是简单。我们能发布的最糟的东西，是理解起来认知成本很高的文档，而这种成本来自复杂的措辞、讲不通的比喻、未加解释的随机术语，以及妨碍阅读的排版。每句话都要有目的，且易于阅读和理解。一句话过不了这个标准，就重写或删掉。

## 结构规则

**文件夹即领域。** 每页都放在其领域的文件夹里（`start/`、`guides/`、`customize/`、`multi-repo/`、`reference/`、`help/`）；根目录只放本 README、`message-map.md` 和 `sources.md`。多数文件夹作为一个侧边栏分组发布；`guides/` 作为 Guides 组发布，含三个可折叠子组（Understanding OpenSpec、Using OpenSpec、Adopting OpenSpec），默认全部展开（在页面草拟完成前不上海站：整个章节在 `website/docs.sync.config.mjs` 里被注释掉，指向某个 guide 的链接在重新列入前会回落到它在 GitHub 上的源文件）。Reference 含三个嵌套文件夹（`reference/architecture/`、`reference/schemas/` 和 `reference/configuration/`），各自作为一个可折叠组发布，以 `index.md` 为落地页；spec-driven schema 在 Schemas 组内作为单页发布（`reference/schemas/spec-driven/index.md`）。标签与 URL 来自 `website/docs.sync.config.mjs`，因此移动文件从不移动 URL。

**只教一次。** 循环（propose、review、apply、archive）只有一个讲授者；其他页面一律链接，绝不重复讲授：

- `start/quickstart.md` 以 UX 角度讲授它：人如何让一个 change 走完生命周期，包括 archive 在磁盘上做了什么。
- `start/overview.md` 以宣传角度展示它：只有文案，不做解释。
- `guides/concepts.md` 不涉入：该页讲产物（specs、changes、delta），循环则链接到 quickstart。磁盘路径随拥有它的概念就地出现，绝不作为一个排版章节。
- `start/installation.md` 负责安装；`start/setup.md` 负责 init 及它会写什么。quickstart 开头只有一条前置条件行，链接这两处，然后从 explore 开始。

**Guides 与 reference。** `reference/skills.md` 承载每个 skill 的契约：参数、它创建什么、它回应什么。Guide 页面（Using 与 Adopting 子组）负责某项任务上的人类判断，包括何时该用哪个 skill，可以横跨多个 skill，且绝不重述 skill 机制。`reference/architecture/` 是 Reference「查得到」标准的唯一例外：它是解释性内容，在只有三页的当下暂住于此。若它扩张（比如吸收贡献者内部机制），考虑给它独立文件夹和独立页签。

**Reference 是查阅，且据此命名。** `reference/schemas/` 与 `reference/configuration/` 是契约：键、值、类型、默认值和位置，放在表格和代码围栏里。任何解释性的东西（schema 是什么、config.yaml 里该放什么）住在 Customize 或 Guides 并链接过去，绝不重述。命名遵循三条规则。reference 文件夹的落地页标题为「Overview」；文件夹标签已经命名了该组，重复会双层嵌套侧边栏。记录单个文件的页面在标题里带上概念与文件名，概念在前，且概念命名该文件的用途，绝不只写其范围（「Project configuration (config.yaml)」、「CLI settings (config.json)」）：侧边栏里人眼靠左边界消歧，文件名则让标题匹配读者会搜索、会在磁盘上看到的词。名称本身就是读者所用术语的文件，标题只留文件名（`schema.yaml`）；拥有一项产品术语的页面以该术语为标题（`spec-driven`）；覆盖多个文件的页面只取概念（Stores），并在职责行里点名它的文件。

**FAQ 是一句话。** 每条 FAQ 都是简短回答，最多几行，或是指向拥有该主题页面的路由链接。How-to 内容绝不住在 FAQ 里：当一个回答超出「一句话」，它移到 guide 或 reference 页面，FAQ 条目变成指针。

## 页面索引：每一页的职责

下面每个目标都是该页 `>` 引用块的原文，因此此处的承诺就是读者看到的承诺。每页只交付它的目标：内容超出目标意味着拆分页面，或在两处同时改写目标，绝不让二者漂移。

### Start：从「这是什么？」到你的第一个已归档 change

| 页面 | 目标 |
|---|---|
| [Overview](start/overview.md) | _TODO：2026-08-21 为从零重写而清空，并已从站点撤下（其间 `/docs` 重定向到 Installation）；旧的目标行因宣传力太弱被删除。简述见 Notes.md。_ |
| [Installation](start/installation.md) | 在你的机器上安装 `openspec` CLI、更新它并卸载它。 |
| [Set up your project](start/setup.md) | 把 OpenSpec 加入项目：运行 init，看它写了什么，并调整它。 |
| [Quickstart](start/quickstart.md) | 在新项目或既有项目里做你的第一个 change，从想法到归档。 |

### Guides：理解这套系统，用好它，把它带到你的代码库与团队

| 页面 | 目标 |
|---|---|
| [Understanding › Concepts](guides/concepts.md) | 两种产物是什么，以及一个 change 如何描述相对当前 specs 的差异。 |
| [Using › Explore an idea](guides/explore.md) | 在决定写 proposal 之前，先和 agent 把它想透。 |
| [Using › Review the plan](guides/review-the-plan.md) | 那两分钟的过一遍，在错误变成代码前抓住它。 |
| [Using › Apply a change](guides/apply.md) | 执行计划：节奏、上下文窗口，以及如何从上次离开处接着做。 |
| [Using › Change course](guides/change-course.md) | 在途中修正一个 change，或判定重来更干净。 |
| [Adopting › Existing codebases](guides/existing-codebases.md) | 把 OpenSpec 带到代码很多、specs 没有的代码库：从哪开始、补哪些、specs 如何从那里长起来。 |
| [Adopting › Teams](guides/teams.md) | 以团队方式运行 OpenSpec：提交什么，change 如何搭它的 PR，何时归档。 |

### Customize：让工作流适配你的项目

| 页面 | 目标 |
|---|---|
| [Overview](customize/overview.md) | 定制 OpenSpec 的几种选择。 |
| [Profiles](customize/profiles.md) | 选择安装哪些工作流。 |
| [Project configuration](customize/project-config.md) | 用 config.yaml 里几行配置，让工作流按你想要的方式规划 change。 |
| [Schemas](customize/schemas.md) | 改变 OpenSpec 产出什么：产物、它们的顺序和它们的模板。 |

### Multi-repo（beta）：跨仓库边界规划

| 页面 | 目标 |
|---|---|
| [Stores (beta)](multi-repo/stores.md) | 规划跨仓库的 change：一个 store，多个 repo。 |
| [Worksets (beta)](multi-repo/worksets.md) | 在一个编辑器窗口里打开该 store 及使用它的各 repo，让你的 agent 同时看到两边。 |

### Reference：查阅，准确且完整

| 页面 | 目标 |
|---|---|
| [Skills](reference/skills.md) | 每个 OpenSpec skill：参数、它创建什么、它回应什么。 |
| [CLI](reference/cli.md) | `openspec` 终端命令。 |
| [Schemas](reference/schemas/index.md) | 每个可用的工作流 schema 及其定义的产物。 |
| [Schemas › schema.yaml](reference/schemas/schema-yaml.md) | schema 定义的每个字段，供阅读或编写。 |
| [Schemas › spec-driven](reference/schemas/spec-driven/index.md) | 默认工作流的产物：顺序、格式，以及它们产生的 change 文件夹。 |
| [Configuration](reference/configuration/index.md) | 改变 OpenSpec 行为的每个文件与设置，以及各自的位置。 |
| [Configuration › Project configuration (config.yaml)](reference/configuration/config-yaml.md) | openspec/config.yaml 的每个字段：本项目规划所用的 schema、context 和 rules。 |
| [Configuration › Change metadata (.openspec.yaml)](reference/configuration/change-metadata.md) | 随每个 change 存储的元数据所支持的字段与校验规则。 |
| [Configuration › CLI settings (config.json)](reference/configuration/config-json.md) | config.json 的每个字段：openspec CLI 在你机器上的行为方式。 |
| [Configuration › Environment variables](reference/configuration/environment-variables.md) | OpenSpec 读取的每个环境变量。 |
| [Configuration › Stores](reference/configuration/stores.md) | 多 repo store 背后的文件：registry.yaml 与 store.yaml，以及命令用哪个根。 |
| [Supported tools](reference/supported-tools.md) | OpenSpec 支持哪些 AI 编码工具，以及各自的命令语法。 |
| [Glossary](reference/glossary.md) | 每个 OpenSpec 术语，一行一个。 |
| [Architecture](reference/architecture/index.md)（草拟完成前不上海站） | OPSX 如何构建：给好奇者的内部机制。 |
| [Architecture › Workflow runs](reference/architecture/workflow-runs.md) | 一次工作流运行如何执行，从调用到写出产物。 |
| [Architecture › Design decisions](reference/architecture/design-decisions.md) | OPSX 为什么这样工作。 |

### Help：摆脱困境（草拟完成前不上海站，见 Open TODOs）

| 页面 | 目标 |
|---|---|
| [FAQ](help/faq.md) | 给那些不需要一整页的问题的简短回答。 |
| [Troubleshooting](help/troubleshooting.md) | 当 OpenSpec 没按你的预期工作：症状与修复办法。 |
| [Upgrade to 2.1](help/upgrade-to-2-1.md)（现已发布，位于 Upgrading，先于 Help 其余部分） | OpenSpec 2.1 支持编码 agent 的全局 skills。有什么变化，该怎么做。 |
| [Upgrade to 2.0](help/upgrade-to-2.md)（现已发布，位于 Upgrading，先于 Help 其余部分） | 2.0 有什么变化，以及如何迁移一个项目。 |

### Legacy：安全落地旧工作流（草拟完成前不上海站，见 Open TODOs）

| 页面 | 目标 |
|---|---|
| [Migrating from the legacy workflow](help/legacy/migration.md) | 从旧的 `/openspec:*` 命令迁移到 OPSX。 |

## 旧文档

`docs/` 树是 legacy，计划在 docs-lab 覆盖其职责后移除。它已经有点 AI 堆砌的混乱，因此其中任何内容都不作为文本搬过来（见「每一页的标准」）。在移除之前它保持原样：修复落在 docs-lab，绝不落在 `docs/`。

[`sources.md`](sources.md) 把当前每个 `docs/` 页面映射到这里的目的地：草拟阶段是素材来源，切换时是重定向清单。切换步骤见该文件的 [Cutover](sources.md#cutover) 一节。

## Open TODOs

- 未开始：Architecture 页面（`reference/architecture/index.md`、`workflow-runs.md`、`design-decisions.md`）。三页都只有标题，所以 2026-08-21 我们把该组从站点隐藏（文件夹条目在 `website/docs.sync.config.mjs` 中被注释）。文件留在磁盘上并带 WIP 注释。链接它们的已发布页面（`reference/glossary.md` 指向 Overview、`customize/project-config.md` 指向 Workflow runs）在该组重新列入前回落到 GitHub 源。
- 未开始：Help 与 Legacy 页面（`help/faq.md`、`help/troubleshooting.md`、`help/legacy/migration.md`）。FAQ 只有一个回答，另外两页只有标题，所以 2026-08-21 我们把这两个章节从站点隐藏（在 `website/docs.sync.config.mjs` 中注释，机制与 Guides 相同）。文件留在磁盘上并带 WIP 注释。链接它们的已发布页面（`start/setup.md` 指向 FAQ、`reference/glossary.md` 指向 Migration）在章节重新列入前回落到 GitHub 源。
- 未开始：`start/overview.md` 是故意留空的。2026-08-21 我们清掉了骨架（标题、叙事节拍、示意图画廊），以便从零重写落地页。旧宣传语（「写代码前一份共享、可评审的计划」）在 plan mode 遍地开花的今天低估了 OpenSpec；重写应主推让更大的特性保持进度与对齐（团队、git 原生、意图行为与实际行为、控制循环框架）。简述见 `Notes.md`（「Start > Overview」）；示意图候选随画廊一起消失，活在 git 历史里。在重写落地前该页不上站：其条目在 `website/docs.sync.config.mjs` 中被注释，`/docs` 重定向到 Installation（`website/public/_redirects` 加上 docs 页面路由里的一个兜底）。恢复它只需取消一处注释并移除两处重定向。「只教一次」规则仍然适用：循环在此只作为宣传出现。
- 产品反馈，非文档任务：spec-driven 的 design `instruction` 列出六个章节（含 Migration Plan 与 Open Questions），但 `schemas/spec-driven/templates/design.md` 只有四个标题。文档照原样展示两者；不一致属于上游。2026-08-14 在整合 spec-driven 页面时记录。
- 产品反馈，非文档任务：`openspec store setup --remote` 把 URL 写进 `store.yaml` 却从不配置 git `origin`，所以按字面执行「setup --remote，然后 `git push -u origin main`」会失败；Stores 页面改为展示 `git remote add`。`openspec doctor` 里那段可粘贴的缺失 store 修复由 `references:` 的 remote 驱动，而不是 `store.yaml`。2026-08-21 在移植 Stores 页面时记录。
- 风格指南跟进（`.agents/skills/write-openspec-docs/writing.md`），来自 Stores 页面的评审轮次，2026-08-21：绝不用页面还没展示过的术语（说「`store:` 这一行」，而不是「指针」；先展示产物再定义）；当行为取决于读者的起始状态时，枚举各状态并把每个走到结果；句子主语是你、OpenSpec 或你的 agent，绝不是某个实现单元（「解析器会挑」）或某类东西（「只有 store 的项目会……」）；已定义的术语在几节后再次使用时，在使用处用一个括号重新释义。
- 围栏约定跟进，2026-08-21：Stores 页面把命令放在 `bash` 围栏里配一行 `#` 注释，OpenSpec 输出放在独立的 `yaml` 围栏里。`customize/schemas.md` 仍在使用带 `$` 提示符的 `console` 围栏（第 78、114、137、145 行；提示符在第 24、115 行）；风格指南应点明该约定，那一页也应采纳。
- Monorepo：message-map 第 37 行仍是 Gap。「被视为独立 repo 的包」之后可能落到 Stores 页面；不属于当前页面。
- `reference/cli.md` 已完整草拟：命令总表加上每个真实命令一节，事实取自工作树实跑（2026-08-11）。`start/setup.md` 的「Skills, commands, or both」一节设置的 `delivery` 键在那里只以命令输出形式出现；它的字段级归宿 `reference/configuration/config-json.md` 已草拟（2026-08-14）。
- 遥测没有文档。`OPENSPEC_TELEMETRY=0` 在树中一处也未出现；Deno 安装命令授予 `--allow-net=edge.openspec.dev` 却无解释（遥测释义被有意撤下，等待一个真正的归宿）。归宿现在有了：写 `reference/configuration/environment-variables.md`（该环境变量、收集什么、如何退出、CI 下自动禁用），然后让 Deno 一节链接过去解释该参数。2026-08-07 记录；归宿 2026-08-10 定案。
- 产品反馈，非文档任务：init 不会说明全局 profile 改变了它写出的内容。一台 `profile: custom` 的机器会静默安装与标准机器不同的工作流集合，而 init 输出里没有任何地方点明塑造它的 profile。2026-08-05 在校验 installation.md 时记录；跟踪上游，不要在正文里掩盖。
- 产品反馈，非文档任务：从默认集合中移除 sync-specs skill；它的职责读起来像 reference 内容而非工作流，还撑大了每个读者都要扫一遍的 skill 列表。2026-08-08 在写 start/setup.md 的工作流树时记录。
- 产品反馈，非文档任务：让共享的 `.agents/` 文件夹成为每个工具的默认安装目标，工具专属文件夹（`.claude/` 等）作为例外。文档在示例中已经偏好 `.agents/`；产品应当跟上。2026-08-08 记录。
- `help/troubleshooting.md` 的骨架没有安装期故障（`command not found`、Node 版本不对、PATH）的章节。旧 `docs/troubleshooting.md` 覆盖过它们；`start/installation.md` 就地带着注意事项，但没有「症状到修复」的归宿。加一个章节或一个 installation.md 锚点。2026-08-10 在旧文档消息审计时记录。
- 缺失的 guide：迭代式流程。new/continue/fast-forward 没有负责人来承载判断：该流程是什么、何时选它而非 propose、以及 ff 与 continue 之别。旧 `docs/workflows.md` 覆盖过（Two Modes、When to Use What）；`sources.md` 把该页的机制路由到 `guides/apply.md`，契约路由到 `reference/skills.md`，于是这个选择本身哪里都没落。很可能是一个 Guides › Using 页面，插在 Explore 与 Review the plan 之间，并指向 `customize/profiles.md`（这些 skill 是核心集合之外的可选工作流）。只抢救 ff 与 continue 的经验法则；workflows.md 其余内容未经验证。2026-08-11 记录。相关：message-map 第 29 行把 apply.md 的节奏问题表述为草拟期节奏，那是同一个创作阶段的选择；该 guide 落地时修正那一行的措辞或归属。2026-08-14 记录。
- 缺失的 guide：与 git 协作。OpenSpec 从不碰 git，于是每个 git 决策都落到读者身上却无页面可答：在 propose 之前还是之后开分支、一个任务是否单独提交、PR 里放什么、归档提交落在哪里。`guides/teams.md` 负责 archive 与 PR 的先后；其余无人负责。很可能是一个 Adoption 组里的 `guides/` 文件。2026-08-08 记录。
- `customize/skills.md` 被搁置：骨架留在磁盘上，但已从页面索引、侧边栏和同步配置中移除。编辑已安装 skill 的提示词目前没有好答案（`openspec update` 会覆盖编辑）；message map 把该问题记为 Gap。等产品对「更新后仍保留」有了真正说法再复活。2026-08-14 搁置。
- `guides/examples.md` 被搁置：骨架留在磁盘上，但已从页面索引、侧边栏和同步配置中移除。生造的示例对这个产品会教出错误的课；等真实使用中产生了真实的已归档 change 再复活该页。内容计划（弱示例与已评审示例的对照、已归档 change 画廊）在该文件的注释里。2026-08-11 搁置。
- 产品反馈，非文档任务：「expanded」在产品字符串里仍存活，更新工作流在选择器里没有标签。存储的 profile 值只有 core 和 custom，但 `src/core/templates/workflows/update-change.ts` 写着「expanded-profile workflow」，而 `WORKFLOW_PROMPT_META`（`src/commands/config.ts`）没有 `update` 条目，所以 `openspec config` 的工作流选择器把核心工作流渲染成裸 `update` /「Workflow: update」。文档已统一到 core/custom，并以「expand the set」作为动词（2026-08-12）。2026-08-12 在术语产品巡检时记录。
- 产品反馈，非文档任务：尽快只保留 skills。工作流的 skill 与 command 是同一套指令，Claude Code 上游已把 command 合并进 skill，而 setup 花了一整个小节解释为什么存在两种形式。去掉 command 后每页都会更简单。2026-08-08 在写 start/setup.md 时记录。
- 网站体验待办（站点构建而非正文）：i18n；在原生关键词搜索之上叠加 AI 搜索（一个「问文档」的回答框，而不只是匹配）；真正的亮/暗主题，把 Survey 配色（DESIGN.md 令牌）带进两种模式，而不是套个默认暗色主题。同一轮可一并考虑的候选：`llms.txt` 加每页「复制为 Markdown」按钮，让 agent 能摄取页面；代码块上的复制按钮；以及「在 GitHub 上编辑此页」链接。2026-08-11 记录。
