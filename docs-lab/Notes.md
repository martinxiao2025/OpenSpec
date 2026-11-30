这些是我在评审 docs-lab 各章节、各文件时记的笔记。
我把自己看这些章节时的想法记下来，以便我们带着这些反馈去思考如何更新这些文档。


## Start > Overview

好吧，下面这句副标题很糟：

> OpenSpec gives you and your coding agent a shared, reviewable plan before code is written.

在 plan mode 当道的今天，这算不上强价值主张；除此之外，我觉得它也没把 openspec 卖得足够狠。

OpenSpec 其实并不着眼于单次会话的共享计划，它着眼于让更大的特性保持在轨道上、保持对齐。

我们聚焦于：
- 让它对团队有用
- git 原生 / 内容纳入版本控制
- 意图行为与实际行为一致
- 我们帮你捕获意图行为，并把它与实现行为对齐。
- 它关乎正确性、一致性

控制论启发：

教学者会拆解一个系统如何度量当前状态、与期望目标比较，并调整动作以缩小差距。



## Guides > Explore an idea

我觉得这一节应提到：

这部分是探索问题空间：弄清你在意哪些问题，并深入进去。

它的设计初衷是一种很不同的理念：给你自由去探索问题空间，在不同想法和章节间跳来跳去。

它与其他较新的同类产品（如 superpowers 或 matt pocock 的 skills）用途相似。

我们确实常看到有人把 explore 与……

这往往关乎 UX 和个人偏好。没有唯一最佳的 skill 或方法能让你与 agent 达成对齐。

有人喜欢与一个有想法的设计伙伴对话，有人则喜欢被不断提问，直到对某个问题有了充分理解。

请随意把 explore 相关 skill 定制成你需要的。

与文档无关：

我们如何为 PM 解决这个问题？
如何给他们一个好归宿？—— 他们要完成的工作是什么？
我们如何高效地帮他们达成？

- 他们基本是在把它变成工单？


本周我们想推动哪些事落地？

- 那个 spec 漂移 agent？
- 那个 dashboard？

- 想清楚我们如何更好地使用 agent 会话与轨迹


## 来自 docs-lab 草拟（2026-08-19，project-config 页面）

产品问题，非文档：本仓库里已安装的 skills 相对当前模板已经陈旧。`.claude/skills/openspec-archive-change/SKILL.md` 里完全没有 `openspec instructions` 调用，而 `src/core/templates/workflows/archive-change.ts:40` 要求调用一次；已安装的 apply skill 也没提它读取的 JSON 里的 `context`/`operationGuidance` 字段。于是配置注入到达了 CLI 输出，陈旧的 skill 却从不告诉 agent 去消费它。运行 `openspec update` 应当刷新它们。


## 来自 docs-lab 草拟（2026-08-19，schemas 页面）

在校验 schema 系统时发现的产品问题（所有文件引用以今日为准）：

- `schema init` 的下一步输出打印了一条该形式并不存在的命令：「Use with: openspec new --schema <name>」（schema.ts:999）；真实语法是 `openspec new change <name> --schema <name>`。
- `openspec new change` 的加载提示打印的是硬编码的默认 schema，而不是解析出的那个（new-change.ts:118）：先说「Creating change 'x' with schema 'spec-driven'...」，再说「Schema: lite」。
- `schema fork` 会重新序列化 schema.yaml（字面量 `instruction: |` 变成折叠式 `>`，注释被丢弃），于是把复刻结果与上游做 diff 时噪声很大（schema.ts:706-712）。
- 所有 `openspec schema` 子命令加上 `openspec schemas`/`templates` 都使用 process.cwd() 且不接受 --store；在子目录运行时它们静默地什么都看不到，与按根解析的命令不同（schema.ts:383/485/634/768）。
- `suggestSchemas` 模糊「did you mean」辅助函数存在，却没接到任何地方（project-config.ts:420）。

文档跟进：社区 schema 目录只存在于旧文档 docs/customization.md（#community-schemas）；customize/schemas.md 在 GitHub 上链接它。等旧文档树退役时，该目录需要在 docs-lab 有个归宿。
