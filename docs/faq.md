# FAQ

人们问得最多的问题的快速回答。若你的问题实质上是「有东西坏了」，[故障排查](troubleshooting.md)是更合适的页面。想查某个术语的定义，见[术语表](glossary.md)。

## 基础

### 一句话说，OpenSpec 是什么？

一层轻量的东西，让你和你的 AI 编码助手在任何代码写出之前，以书面形式先对齐要建什么。

### 我为什么想要这个？

因为 AI 助手即使错了也很自信。当需求只活在一段对话串里，AI 会用猜测填空，而你在代码存在之后才发现。OpenSpec 把这份对齐挪到更早，那时修错还便宜。完整论证见[核心概念速览](overview.md)。

### 我必须什么都用它吗？

不必。在「对齐」重要的地方用，也就是多数不平凡的工作。修一个错别字，这套仪式大概不划算，这没关系。

### 我能用在庞大的既有代码库上，还是只能用于新项目？

既有代码库是主场。OpenSpec 天生面向棕地：你不必预先文档化整个应用。你只为每个 change 碰到的东西写 specs，你的 specs 随着你实际做的活儿慢慢长齐。有专门的指南：[在既有项目中使用 OpenSpec](existing-projects.md)。

### 它绑定某一个 AI 工具吗？

不。OpenSpec 支持 30+ 助手，包括 Claude Code、Cursor、Devin Desktop、GitHub Copilot、Gemini CLI、Codex 等。完整清单与逐工具细节见[支持的工具](supported-tools.md)。

## 运行命令

### 我在哪输入 `/opsx:propose`？

在你的 AI 助手对话里，不是终端。这是最常见的困惑点，所以它有独立页面：[命令如何工作](how-commands-work.md)。简短版：`openspec ...` 在终端跑，`/opsx:...` 在对话里跑。

### 我怎么「启动交互模式」？

没有单独的模式要启动。你照常打开 AI 助手，把斜杠命令敲进它的对话。斜杠命令就是你「进入」OpenSpec 的方式。（终端里唯一真正交互的功能是 `openspec view`，一个浏览 specs 与 changes 的 dashboard。）完整解释见[命令如何工作](how-commands-work.md)。

### 我敲了斜杠命令，什么都没发生。为什么？

最可能是你在终端而不是 AI 对话里敲的、你用了工具不注册的写法，或命令还没安装。若文件缺失 —— 或你从未设置该工具 —— 运行 `openspec init`；`openspec update` 只刷新已存在的文件。然后重启助手，并使用「Getting started」下打印的写法 —— 见[如何调用](supported-tools.md#how-to-invoke)。[故障排查](troubleshooting.md#commands-dont-show-up)有完整清单。

### 为什么在这个工具里语法是 `/opsx:propose`，在另一个里是 `/opsx-propose`？

每个 AI 工具呈现自定义命令的方式略有不同，OpenSpec 按你的工具加载它写的文件的方式来拼写。名为 `opsx-propose.md` 的命令文件输入为 `/opsx-propose`；放在 `commands/opsx/` 下的则输入为 `/opsx:propose`。改用 skills 而非 commands 的工具用 skill 名称 —— Codex 需要 `$openspec-propose`，Kimi Code 用 `/skill:openspec-propose`。`openspec init` 的「Getting started」行已经打印你选的那些工具的正确写法；完整表格见[如何调用](supported-tools.md#how-to-invoke)。

### skill 与 command 有什么区别？

两者都是 OpenSpec 写的、让你的助手能跑工作流的文件。Skills（`.../skills/openspec-*/SKILL.md`）是较新的跨工具标准；commands（`.../commands/opsx-*`）是较早的逐工具斜杠文件。你不必挑。你只管输入斜杠命令，OpenSpec 装你工具用的那一种。

## 工作流

### 我不确定要建什么，该从哪开始？

从 `/opsx:explore`。它是零风险的思考伙伴，读你的代码库、摆出选项、把模糊问题变成具体计划，全在任何代码写出之前。它在默认 profile 里，所以总可用。计划清晰后，它交给 `/opsx:propose`。这是最值得养成的习惯，因为它阻止一个急切的 AI 自信地建错东西。见[先探索](explore.md)。

### 最简单的流程是什么？

```text
/opsx:explore（可选）  然后  /opsx:propose <你要的东西>  然后  /opsx:apply  然后  /opsx:archive
```

探索是想透，提案是草拟计划，实施是建它，归档是把它收起。已经清楚知道自己要什么就跳过探索。

### `/opsx:propose` 与 `/opsx:new` 有什么区别？

`/opsx:propose` 是默认的一步式命令：它创建 change 并一次草拟全部规划产物。`/opsx:new` 属于 expanded 命令集，只搭出一个空 change，留你用 `/opsx:continue` 逐个创建产物（或用 `/opsx:ff` 一次全建）。除非你想要逐步控制，用 propose。

### `core` 与 expanded profile 是什么？

profile 决定安装哪些斜杠命令。**Core**（默认）给你 `propose`、`explore`、`apply`、`update`、`sync`、`archive`。**expanded** 集合另加 `new`、`continue`、`ff`、`verify`、`bulk-archive` 与 `onboard`，用于更细控制。用 `openspec config profile` 切换，然后用 `openspec update` 应用。

### 我需要运行 `/opsx:sync` 吗？

通常不需要。sync 把 change 的增量 specs 并入你的主 specs，而 `/opsx:archive` 会提出替你完成。只有在你希望归档前就合并 specs 时才手动运行，例如一个长期运行的 change。见[命令](commands.md#opsxsync)。

### 开始之后，我怎么编辑 proposal、spec 或 task？

直接改文件。每个产物都是 `openspec/changes/<name>/` 里的纯 Markdown，没有锁定的阶段，也没有特殊编辑模式。手改，或让 AI 改（「把 design 改成用队列」），然后继续。AI 永远依据文件当前内容工作。完整指南：[编辑与迭代一个 change](editing-changes.md)。

### 实施了一部分之后，我能回去改计划吗？

能，随时能。工作流是流动的，所以评审与编辑不是会把你锁在外面的阶段。改产物，然后继续。想要一次结构化检查确认代码仍符合计划，运行 `/opsx:verify`。见[编辑与迭代一个 change](editing-changes.md#how-do-i-go-back-to-review-after-implementing)。

### 我手工改了代码。怎么和 spec 对上？

归档前把它们对齐，因为归档会让你的 specs 成为记录在案的真相。若代码现在是对的，更新增量 spec 以匹配你交付的行为；若 spec 是对的，继续构建直到代码一致。`/opsx:verify` 会暴露不一致。见[编辑与迭代一个 change](editing-changes.md#i-edited-the-code-by-hand-how-do-i-reconcile-that-with-openspec)。

### 何时该更新既有 change，何时该开新的？

是同一件工作被精修就更新。意图根本改变、或范围炸成另一件工作就开新的。[工作流](workflows.md#when-to-update-vs-start-fresh)里有决策流程图与例子。

### 若我的会话上下文用尽，或需求在实施中途变了呢？

这正是 specs 回本的地方。因为计划住在文件里（而不只在对话历史里），你可以清空上下文、开一个新的 AI 会话，然后用 `/opsx:apply` 接着做；它读产物并从第一个未勾选的任务继续。若需求变了，改产物以匹配新现实然后继续。保持干净的上下文窗口也会产出更好的结果；实施前清一下。

<a id="should-i-commit-the-openspec-folder-to-git"></a>
### 我该把 `openspec/` 文件夹提交进 git 吗？

该。你的 specs、进行中的 change 与归档都是你项目历史的一部分。像任何源码一样提交它们。归档尤其会成为系统为何如此工作的持久记录。

## specs 与 changes

### spec 里放什么，design 里放什么？

spec 描述可观察的行为：系统做什么、输入、输出、错误情形。design 描述你怎么建：技术做法、架构决策、文件改动。若实现可以变而不改变对外可见行为，它就属于 design，不属于 spec。[概念](concepts.md#what-a-spec-is-and-is-not)讲得更深。

### 什么是增量 spec？

只描述变的是什么、用 `ADDED`、`MODIFIED`、`REMOVED` 各节的 spec，而不重述整份 spec。OpenSpec 靠它干净地处理对既有系统的编辑。见[概念](concepts.md#delta-specs)。

### 归档的 change 去哪了？

去 `openspec/changes/archive/YYYY-MM-DD-<name>/`，所有 change 产物都被保留。该 change 从进行中列表移出。显式声明 `retire_capabilities: true` 的 change，在删掉某项能力最后一条需求时，也可以删除该能力的主 spec。

## 配置与定制

### 我怎么告诉 AI 我的技术栈？

把它放进 `openspec/config.yaml` 的 `context:` 下。那段文字注入每个规划请求，所以 AI 永远知道你的技术栈与约定。见[定制](customization.md#project-configuration)。

### 我能用英语之外的语言生成 specs 吗？

能。在你的配置 `context:` 里加一条语言指令。[多语言](multi-language.md)有几个语言的可直接复制片段。

### 我能改工作流本身吗？

能，用自定义 schema。schema 定义有哪些产物、它们如何互相依赖。用 `openspec schema fork spec-driven my-workflow` 复刻默认的，然后编辑它。见[定制](customization.md#custom-schemas)。

## 模型、隐私与升级

### 我该用哪个 AI 模型？

OpenSpec 与高推理能力的模型配合最好。README 推荐 Codex 5.5 与 Opus 4.7 这类模型用于规划与实施。同时也保持上下文窗口干净：实施前清空以获得最佳结果。

### OpenSpec 会收集数据吗？

它收集匿名使用统计：只有命令名与版本。没有参数、路径、内容或个人信息，且在 CI 中自动关闭。用 `export OPENSPEC_TELEMETRY=0` 或 `export DO_NOT_TRACK=1` 退出。

### 我怎么升级？

两步。升级包（`npm install -g @fission-ai/openspec@latest`），然后在每个项目里运行 `openspec update` 刷新生成的 skills 与 commands。

### 我怎么卸载 OpenSpec？

没有卸载命令，因为它只是一个全局包加上你项目里的文件。移除该包（`npm uninstall -g @fission-ai/openspec`），可选地删掉 `openspec/` 目录与生成的工具文件。逐步说明（包括哪些可以安全保留）见[安装：卸载](installation.md#uninstalling)。

## 获取帮助

### 我在哪提问或报 bug？

- **Discord：** [discord.gg/YctCnvvshC](https://discord.gg/YctCnvvshC)
- **GitHub Issues：** [github.com/Fission-AI/OpenSpec/issues](https://github.com/Fission-AI/OpenSpec/issues)
- **从终端：** `openspec feedback "your message"` 替你开一个 GitHub issue。

### 这些文档有错或难懂。我该怎么办？

告诉我们。开一个 [docs issue](https://github.com/Fission-AI/OpenSpec/issues/new?template=docs.yml)，写明页面和错在哪 —— 文档修复是我们收到的最有用的报告之一。
