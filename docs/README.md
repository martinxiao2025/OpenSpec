# OpenSpec 文档

> [!WARNING]
> 这些页面是 legacy，部分内容已经过时。当前文档在 **[openspec.dev/docs](https://openspec.dev/docs)**（源：[`docs-lab/`](../docs-lab/)）。

欢迎。这里是 OpenSpec 一切的家。

OpenSpec 帮你和你的 AI 编码助手**在任何代码写出之前就先对齐要建什么。** 你描述变更，AI 草拟一份简短 spec 和任务清单，你们一起看同一份计划，然后工作才开始。再也不必到一半才发现 AI 建错了东西。

若你只读两页，读这两页：

1. [快速开始](getting-started.md)：安装、初始化，并交付你的第一个 change。
2. [命令如何工作](how-commands-work.md)：你实际在哪里输入 `/opsx:propose`（提示：在你的 AI 对话里，不是终端）。几乎每个人都会在这里绊一次。

第二页比看上去更重要。OpenSpec 有两半：你在终端运行的一个命令行工具，以及你交给 AI 助手的斜杠命令。分清这两者，就能避开最常见的困惑时刻。

> **最该先养成的习惯：当你不太确定要建什么时，从 `/opsx:explore` 开始。** 它是零风险的思考伙伴，读你的代码、权衡选项，并在任何代码写出前把模糊的想法磨成具体计划。[先探索](explore.md)指南论证了这一点。

## 选你的路径

**我完全是新手。** 从[快速开始](getting-started.md)入手，然后速览[核心概念速览](overview.md)。遇到看不懂的地方，[FAQ](faq.md) 与[术语表](glossary.md)就在旁边。

**我有问题但没计划。** 这是常见情形，且有专门的答案：[先探索](explore.md)。用 `/opsx:explore` 先和 AI 想透，再承诺任何事。

**我有一个庞大的既有代码库。** 你不必把全部文档化。[在既有项目中使用 OpenSpec](existing-projects.md) 展示如何在真实的棕地代码上起步，而不去煮沸整个海洋。

**我只想让它跑起来。** [安装](installation.md)，运行 `openspec init`，然后读[命令如何工作](how-commands-work.md)，让你的第一条斜杠命令落在正确的位置。或者用 [AI 辅助安装提示词](installation.md#install-with-your-ai-assistant)把设置交给你的助手。

**我按例子学。** [示例与配方](examples.md)页从头到尾走真实的 change：一个小特性、一个 bug 修复、一次重构、一次探索。

**AI 刚草拟了计划 —— 然后呢？** 读它。[评审一个 change](reviewing-changes.md)展示那两分钟的过一遍，在错误转向还很便宜的阶段抓住它；[写好 specs](writing-specs.md)讲一份值得批准的计划由什么构成。

**我在团队里工作。** [团队中的 OpenSpec](team-workflow.md)展示一个 change 如何映射到分支与 pull request，以及队友如何在代码之前评审计划。

**我从旧工作流过来。** [迁移指南](migration-guide.md)解释改了什么、为什么，并承诺你已有的工作安全。

**我想让它贴合我们团队的流程。** [定制](customization.md)涵盖项目配置、自定义 schema 和共享上下文。

**有东西坏了。** [故障排查](troubleshooting.md)收集人们真实踩到的失败与修法。

## 完整地图

### 从这里开始

| 文档 | 给你什么 |
|-----|-------------------|
| [快速开始](getting-started.md) | 安装、初始化，并端到端跑完第一个 change |
| [先探索](explore.md) | 用 `/opsx:explore` 在承诺之前把想法想透 |
| [命令如何工作](how-commands-work.md) | 斜杠命令在哪运行、「交互模式」是什么、终端与对话之别 |
| [核心概念速览](overview.md) | 整幅心智模型一页讲完：specs、changes、增量、归档 |
| [安装](installation.md) | npm、pnpm、yarn、bun、Nix、把设置交给 AI 助手的提示词，以及如何验证成功 |

### 日常使用

| 文档 | 给你什么 |
|-----|-------------------|
| [工作流](workflows.md) | 常见模式，以及何时该用哪条命令 |
| [示例与配方](examples.md) | 真实 change 的完整走查，可直接复制粘贴 |
| [写好 specs](writing-specs.md) | 强需求与场景长什么样，以及如何把 change 的规模定对 |
| [评审一个 change](reviewing-changes.md) | 在任何代码写出前对草拟计划的两分钟过一遍 |
| [团队中的 OpenSpec](team-workflow.md) | change 如何嵌进分支、pull request 与评审 |
| [在既有项目中使用 OpenSpec](existing-projects.md) | 在大型棕地代码库上采用 OpenSpec |
| [编辑与迭代一个 change](editing-changes.md) | 更新产物、回头修改、对齐手工编辑 |
| [命令](commands.md) | 每条 `/opsx:*` 斜杠命令的参考 |
| [CLI](cli.md) | 每条 `openspec` 终端命令的参考 |

### 深入理解

| 文档 | 给你什么 |
|-----|-------------------|
| [概念](concepts.md) | specs、changes、产物、schema 与归档的长版解释 |
| [OPSX 工作流](opsx.md) | 为什么工作流是流动的而非阶段锁定，外加架构深入剖析 |
| [术语表](glossary.md) | 每个术语一处定义 |

### 变成你自己的

| 文档 | 给你什么 |
|-----|-------------------|
| [定制](customization.md) | 项目配置、自定义 schema、共享上下文 |
| [多语言](multi-language.md) | 用英语之外的语言生成产物 |
| [支持的工具](supported-tools.md) | OpenSpec 集成的 30+ AI 工具，以及文件落在哪 |
| [社区展示](community.md) | 围绕 OpenSpec 构建的项目与资源 |

### 需要帮助时

| 文档 | 给你什么 |
|-----|-------------------|
| [FAQ](faq.md) | 人们最常问的问题的快速回答 |
| [故障排查](troubleshooting.md) | 针对具体失败的具体修法 |
| [迁移指南](migration-guide.md) | 从旧工作流迁移到 OPSX |

### 跨仓库协作（beta）

| 文档 | 给你什么 |
|-----|-------------------|
| [Stores：用户指南](stores-beta/user-guide.md) | 当工作横跨 repo 或团队时，让规划住在自己的 repo |
| [Agent 契约](agent-contract.md) | agent 驱动的机器可读 CLI 接口 |

## 三十秒版

```text
1. 安装        curl -fsSL https://raw.githubusercontent.com/Fission-AI/OpenSpec/main/scripts/binary/install.sh | sh
2. 初始化      cd your-project && openspec init
3. 探索        （在你的 AI 对话里）  /opsx:explore           ← 可选，但极好的习惯
4. 提案        （在你的 AI 对话里）  /opsx:propose add-dark-mode
5. 实施        （在你的 AI 对话里）  /opsx:apply
6. 归档        （在你的 AI 对话里）  /opsx:archive
```

第 1、2 步在你的终端（Windows 或 npm 见[安装](installation.md)）。其余在你的 AI 助手对话里。这个分工是唯一值得背下来的事，[命令如何工作](how-commands-work.md)解释了确切原因。第 3 步可选，但拿不准时从 `/opsx:explore` 开始，是最值得养成的习惯。

## 还能去哪里求助

- **Discord：** [discord.gg/YctCnvvshC](https://discord.gg/YctCnvvshC)，提问、想法与帮助。
- **GitHub Issues：** [github.com/Fission-AI/OpenSpec/issues](https://github.com/Fission-AI/OpenSpec/issues)，报 bug 与提特性请求。
- **`openspec feedback "your message"`** 直接从终端发反馈（它会开一个 GitHub issue）。

发现这些文档里有错、过时或费解的地方？那是 bug —— 开一个 [docs issue](https://github.com/Fission-AI/OpenSpec/issues/new?template=docs.yml)。
