# 消息地图：文档必须回答的问题，以及答案在哪

[README](README.md) 的索引是页面到职责。本文件反着来：一份扁平清单，列出我们需要文档回答的问题，每条指向拥有该答案的组与页面。Status 说明答案是否已存在：**Answered**（拥有页的正文已落地）、**Skeleton**（已指派归属，页面只有标题）、**Gap**（无归属）、**Off-site**（已决定由这些文档之外的渠道回答）。某页正文落地时把对应行翻成 Answered。行按拥有页的侧边栏顺序排列；Gap 放在其拟议归宿应在的位置，Off-site 行放最后。保持粒度粗（问题到页面，绝不句子到小节），这样维护成本才低。

| 问题 | 由谁回答 | 状态 |
|---|---|---|
| 我们如何宣传核心理念（让更大的特性保持在轨道上并对齐，而不只是写代码前的计划）？ | [Start › Overview](start/overview.md)（2026-08-21 为从零重写而清空，在此之前从站点撤下；简述见 Notes.md） | Skeleton |
| 用户如何判断 OpenSpec 值不值得花时间？ | [Start › Overview](start/overview.md)（2026-08-21 清空，见上一行） | Skeleton |
| 用户应如何安装 CLI、更新它、卸载它？ | [Start › Installation](start/installation.md) | Answered |
| 用户如何把安装与设置交给他们的 AI 助手？ | [Start › Installation](start/installation.md)，即 install.md 提示词 | Answered |
| 用户应如何把 OpenSpec 加进自己的仓库？ | [Start › Set up your project](start/setup.md) | Answered |
| 工作流如何进入用户的工具？ | [Start › Set up your project](start/setup.md) | Answered |
| 我们如何讲授循环：propose、review、apply、archive？ | [Start › Quickstart](start/quickstart.md) | Answered |
| 用户应如何端到端跑完第一个 change？ | [Start › Quickstart](start/quickstart.md) | Answered |
| 用户如何知道哪些提示词进 AI 聊天、哪些命令进终端？ | [Start › Quickstart](start/quickstart.md) 随每步就地说明，然后是 [Help › FAQ](help/faq.md) | Answered |
| 我们如何解释 specs 与 changes 是什么？ | [Guides › Understanding › Concepts](guides/concepts.md) | Skeleton |
| 用户应在 proposal 之前如何想透一个想法？ | [Guides › Using › Explore an idea](guides/explore.md) | Skeleton |
| 用户应如何评审一份计划？ | [Guides › Using › Review the plan](guides/review-the-plan.md) | Skeleton |
| 用户如何在归档前检查实现与计划一致？ | [Guides › Using › Review the plan](guides/review-the-plan.md)，即 verify 环节 | Skeleton |
| 用户应如何跨多次会话、在上下文限制下推进一份计划？ | [Guides › Using › Apply a change](guides/apply.md) | Skeleton |
| 用户应如何把握计划节奏：一次全写完，还是一个产物一个产物地写？ | [Guides › Using › Apply a change](guides/apply.md)，continue 与 fast-forward | Skeleton |
| 我们如何解释标准流程（propose 一步草拟全部产物）与迭代式流程（new 建 change、continue 草拟下一个产物、fast-forward 补齐）之别？ | [Start › Quickstart](start/quickstart.md) 只讲标准流程；[Guides › Using › Apply a change](guides/apply.md) 在 change 存在后负责节奏；[Reference › Skills](reference/skills.md) 承载 new/continue/ff 的契约；[Customize › Profiles](customize/profiles.md) 讲如何安装它们；[README](README.md) 的 TODO 提议加一个 Using guide | Gap |
| 用户应如何在 change 进行中改方向，或中途放弃？ | [Guides › Using › Change course](guides/change-course.md) | Skeleton |
| 团队应如何一起运行 OpenSpec？ | [Guides › Adopting › Teams](guides/teams.md) | Skeleton |
| 用户应如何同时做多个 change？ | [Guides › Adopting › Teams](guides/teams.md) 负责「碰同一份 spec」的冲突场景；一般性答案（含单人场景，不只团队）尚无归属 | Gap |
| 用户应如何在整个循环里处理 git：分支、提交、PR？ | 只有 archive 与 PR 的先后有归属，由 [Guides › Adopting › Teams](guides/teams.md) 负责；README 的 TODO 提议加一个 guide | Gap |
| 一个好的 change 长什么样？ | `guides/examples.md` 被搁置，等真实的已归档 change 来填充（README TODO）；无已发布的归属 | Gap |
| 用户应如何在已有代码上采用 OpenSpec？ | [Guides › Adopting › Existing codebases](guides/existing-codebases.md) | Skeleton |
| 用户应如何在 monorepo 里运行 OpenSpec？ | 旧 `docs/existing-projects.md` 负责过（仓库根一个 `openspec/`，领域映射到包）；可能的归宿是 [Guides › Adopting › Existing codebases](guides/existing-codebases.md)，其中「被视为独立 repo 的包」由 [Multi-repo › Stores](multi-repo/stores.md) 接手 | Gap |
| 我们如何解释 OpenSpec 里哪些可以定制？ | [Customize › Overview](customize/overview.md) | Answered |
| 用户如何选对定制层级，何时应从 config 升级到 schemas？ | [Customize › Overview](customize/overview.md)，「Not sure which to use?」一节 | Answered |
| 用户应如何选择安装哪些工作流？ | [Customize › Profiles](customize/profiles.md) | Answered |
| `delivery` 设置发生了什么？ | [Customize › Profiles](customize/profiles.md) 的 Delivery 一节；[Help › Upgrade to 2.0](help/upgrade-to-2.md) | Answered |
| 用户如何让工作流按自己的方式规划 change：context、rules 与 guidance？ | [Customize › Project configuration](customize/project-config.md) | Answered |
| 用户如何让产物用英语之外的语言书写？ | [Customize › Project configuration](customize/project-config.md)，context 一节的「Another language」说明 | Answered |
| 用户应如何改变 OpenSpec 产出什么？ | [Customize › Schemas](customize/schemas.md)，含「Creating your own custom schema」里的 fork 走查 | Answered |
| 用户应如何编辑已安装 skill 的提示词？ | 无归属：`customize/skills.md` 被搁置（README TODO），直到对 `openspec update` 覆盖编辑有了好答案 | Gap |
| 用户应如何跨多个 repo 运行 OpenSpec？ | [Multi-repo › Stores](multi-repo/stores.md)；[Start › Set up your project](start/setup.md) 从「Pick where OpenSpec lives」路由过去 | Answered |
| 用户应如何规划一个跨 repo 的 change？ | [Multi-repo › Stores](multi-repo/stores.md) | Answered |
| 每个 skill 做什么，用户何时该用它？ | [Reference › Skills](reference/skills.md) | Answered |
| 用户在哪里查终端命令？ | [Reference › CLI](reference/cli.md) | Answered |
| 用户如何了解收集了哪些遥测数据，以及如何退出？ | [Reference › Configuration › Environment variables](reference/configuration/environment-variables.md) 负责事实（曾是 README 的 TODO 缺口）；[Help › FAQ](help/faq.md) 把搜索者路由过去 | Skeleton |
| 用户在哪里查某个产物的格式，或某个 schema 定义的字段？ | [Reference › Schemas](reference/schemas/index.md) | Answered |
| 用户在哪里查改变 OpenSpec 行为的某项设置或某个文件？ | [Reference › Configuration](reference/configuration/index.md) | Answered |
| 命令作用于哪棵 openspec/ 树？ | [Reference › Configuration › Stores](reference/configuration/stores.md) 负责整条解析阶梯，包括日常情形（最近的 openspec/ 胜出）；读者从 [Configuration 总览](reference/configuration/index.md) 地图的 Stores 行到达那里 | Skeleton |
| 用户应如何运行一个没有 spec 影响的 change，或直接下线某项能力？ | [Reference › Configuration › Change metadata](reference/configuration/change-metadata.md) 负责 `skip_specs` 与 `retire_capabilities` 契约；[Reference › Schemas › spec-driven](reference/schemas/spec-driven/index.md) 的 Delta specs 一节负责它们对增量与归档的影响；两半都没有 guide 归属 | Gap |
| initiative 是什么，change 如何加入一个 initiative？ | 无归属：`initiative` 字段的契约在 [Reference › Configuration › Change metadata](reference/configuration/change-metadata.md) 上，但没有页面讲 initiative（multi-repo 只有 Stores） | Gap |
| workset 是什么，用户如何在编辑器里打开一个？ | [Multi-repo › Worksets](multi-repo/worksets.md)；`openers` 字段的契约留在 [Reference › Configuration › CLI settings](reference/configuration/config-json.md) | Answered |
| 哪些 AI 工具可用，各自的语法是什么？ | [Reference › Supported tools](reference/supported-tools.md) | Answered |
| 我的工具没被列出，还能用 OpenSpec 吗？ | [Help › FAQ](help/faq.md) 路由：共享 `.agents` 目标或提 issue；[Reference › Supported tools](reference/supported-tools.md) 的 Per-tool notes 承载共享目标的契约 | Answered |
| 用户在哪里查某个术语？ | [Reference › Glossary](reference/glossary.md) | Answered |
| OPSX 是如何构建的？ | [Reference › Architecture](reference/architecture/index.md) | Skeleton |
| 我们如何解释工作流是流动的、是动作而非阶段？ | [Start › Overview](start/overview.md) 重写后将承载该宣传（「共享地图，而非预先一份计划」的框架曾在被清掉的骨架里）；[sources.md](sources.md) 把 opsx.md 的解释路由到 [Guides › Understanding › Concepts](guides/concepts.md)，但该页在第 3 轮评审时收窄为只讲产物；可能的归宿是 Guides › Understanding，扩展 [Concepts](guides/concepts.md) 或加一个同组页面，而 [Reference › Architecture › Design decisions](reference/architecture/design-decisions.md) 保留「为什么」 | Gap |
| 当 OpenSpec 没按预期工作时用户该做什么？ | [Help › Troubleshooting](help/troubleshooting.md)，然后是 [Help › FAQ](help/faq.md) | Skeleton |
| 用户去哪里求助或报告 bug？ | [Help › Troubleshooting](help/troubleshooting.md) 的 Getting help | Skeleton |
| 用户应如何脱离旧的 `/openspec:*` 命令？ | [Help › Migration](help/legacy/migration.md) | Skeleton |
| 脚本或 CI 如何以编程方式驱动 CLI？ | 已决定 Off-site：按 [sources.md](sources.md)，由仓库侧的贡献者文档负责 | Off-site |
