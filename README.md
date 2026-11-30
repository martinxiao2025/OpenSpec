<p align="center">
  <a href="https://github.com/Fission-AI/OpenSpec">
    <picture>
      <source srcset="assets/openspec_bg.png">
      <img src="assets/openspec_bg.png" alt="OpenSpec logo">
    </picture>
  </a>
</p>

<p align="center">
  <a href="https://github.com/Fission-AI/OpenSpec/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/Fission-AI/OpenSpec/actions/workflows/ci.yml/badge.svg" /></a>
  <a href="https://www.npmjs.com/package/@fission-ai/openspec"><img alt="npm version" src="https://img.shields.io/npm/v/@fission-ai/openspec?style=flat-square" /></a>
  <a href="./LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/License-MIT-blue.svg?style=flat-square" /></a>
  <a href="https://discord.gg/YctCnvvshC"><img alt="Discord" src="https://img.shields.io/discord/1411657095639601154?style=flat-square&logo=discord&logoColor=white&label=Discord&suffix=%20online" /></a>
</p>

<details>
<summary><strong>最受喜爱的规范框架。</strong></summary>

[![Stars](https://img.shields.io/github/stars/Fission-AI/OpenSpec?style=flat-square&label=Stars)](https://github.com/Fission-AI/OpenSpec/stargazers)
[![Downloads](https://img.shields.io/npm/dm/@fission-ai/openspec?style=flat-square&label=Downloads/mo)](https://www.npmjs.com/package/@fission-ai/openspec)
[![Contributors](https://img.shields.io/github/contributors/Fission-AI/OpenSpec?style=flat-square&label=Contributors)](https://github.com/Fission-AI/OpenSpec/graphs/contributors)

</details>
<p></p>
我们的理念：

```text
→ 流动，不僵化
→ 迭代，不瀑布
→ 简单，不复杂
→ 为存量代码库而生，不只面向全新项目
→ 从个人项目一路扩展到企业级
```

<p align="center">
  在 X 上关注 <a href="https://x.com/0xTab">@0xTab</a> 获取更新 · 加入 <a href="https://discord.gg/YctCnvvshC">OpenSpec Discord</a> 获取帮助和提问。
</p>

<!-- TODO: 补充 /openspec-propose → /openspec-archive-change 工作流的 GIF 演示 -->

## 实际效果

```text
你：  /openspec-explore
AI：  你想探索什么？
你：  我想要深色模式，但不确定怎么做得干净。
AI：  我先看看你的样式体系……
      这里最干净的路径：CSS 变量 + 一个小型主题上下文，
      再配合系统偏好检测。不引入新依赖。要圈定范围吗？
你：  好，就这么做。

你：  /openspec-propose add-dark-mode
AI：  已创建 openspec/changes/add-dark-mode/
      ✓ proposal.md — 为什么做、要改什么
      ✓ specs/       — 需求与场景
      ✓ design.md    — 技术方案
      ✓ tasks.md     — 实施清单
      可以开始实现了！

你：  /openspec-apply-change
AI：  正在实施任务……
      ✓ 1.1 添加主题上下文 Provider
      ✓ 1.2 创建切换组件
      ✓ 2.1 添加 CSS 变量
      ✓ 2.2 接入 localStorage
      全部任务完成！

你：  /openspec-archive-change
AI：  已归档到 openspec/changes/archive/2025-01-23-add-dark-mode/
      规范已更新。可以开始下一个功能了。
```

<details>
<summary><strong>规范（specs）到底长什么样？</strong></summary>

就是纯 Markdown——带具体场景的需求，没有需要专门学习的语法。下面是上面创建出来的 `specs/` 文件夹里的内容：

```markdown
## ADDED Requirements

### Requirement: 主题选择
应用 SHALL 允许用户在浅色与深色主题之间切换，
默认跟随系统偏好。

#### Scenario: 用户切换深色模式
- **WHEN** 用户点击主题切换开关
- **THEN** 应用切换到深色模式，并记住这次选择
```

这些由你的 AI 来写；你在任何代码写出来之前先审阅计划。

OpenSpec 就是用 OpenSpec 构建的——可以浏览本仓库里正在使用的 [specs](openspec/specs) 和进行中的 [changes](openspec/changes)，看看真实场景下的示例。

</details>

<details>
<summary><strong>OpenSpec 仪表盘</strong></summary>

<p align="center">
  <img src="assets/openspec_dashboard.png" alt="OpenSpec dashboard preview" width="90%">
</p>

</details>

## 团队为什么采用 OpenSpec

单打独斗时，OpenSpec 让你和 AI 在同一个仓库里保持诚实。到了团队里，难的地方就变了：一个功能横跨 API 服务、Web 应用和共享库；需求由一个团队负责、被其他团队消费；规划在任何代码出现之前就要开始。

**[Stores](https://openspec.dev/docs/stores)** 就是答案——在一个独立的仓库里做规划。你熟悉的 `openspec/` 结构（specs 与 changes）原样保留，像其他东西一样用 `git push` 共享。整个团队和每一个编码智能体都能读到同一份事实来源，跨越所有仓库。

- **跨仓库功能** —— 一个 change、一份计划，哪怕代码最终落在三个仓库里。
- **共享需求** —— 平台团队负责 specs，产品团队以只读方式引用，且正好放在他们编码智能体读得到的地方。不会出现走样的 wiki。
- **先计划，后写码** —— 现在就把计划记录在 store 里，代码仓库之后再跟上。

> Stores 处于 **beta** 阶段。请从 [Stores 指南](https://openspec.dev/docs/stores) 开始。

<a id="quick-start"></a>
## 快速开始

安装 OpenSpec。在 macOS 或 Linux 的终端里：

```bash
curl -fsSL https://openspec.dev/cli/install.sh | sh
```

在 Windows 的 PowerShell 里：

```powershell
irm https://openspec.dev/cli/install.ps1 | iex
```

更喜欢包管理器？`npm install -g @fission-ai/openspec@latest`（需要 Node.js 22.20.0 或更高），或者用官方 [Homebrew formula](https://formulae.brew.sh/formula/openspec)：`brew install openspec`。

然后进入你的项目目录并初始化：

```bash
cd your-project
openspec init
```

> **想让 AI 替你装？** 把[安装提示词](https://openspec.dev/docs/installation#install-with-your-ai-assistant)粘贴给你的编码助手——它会安装 CLI、运行 `openspec init`，并验证结果。

现在开始和你的 AI 对话：

- **还没想清楚要做什么？** 从 `/openspec-explore` 开始，这是一个零成本的思考搭子，会读你的代码、权衡方案，在任何代码写出来之前把计划理清楚。（[快速上手](https://openspec.dev/docs/quickstart)）
- **已经知道想要什么？** 直接 `/openspec-propose <你想构建的东西>`。

两者都在默认配置里。如果你想要扩展工作流（`openspec-new-change`、`openspec-continue-change`、`openspec-ff-change`、`openspec-verify-change`、`openspec-bulk-archive-change`、`openspec-onboard`），用 `openspec config profile` 选择，再用 `openspec update` 应用。

这些都是 skills。大多数工具以 `/openspec-propose` 调用，Codex 用 `$openspec-propose`，你也可以用大白话直接提需求。`openspec init` 会针对你选的工具打印出正确的调用形式——见[支持的工具](https://openspec.dev/docs/supported-tools)。如果你来自 1.x 和它的 `/opsx:*` 命令，见[升级到 2.0](https://openspec.dev/docs/upgrade-to-2)。

> [!NOTE]
> 不确定你的工具是否被支持？[查看完整列表](https://openspec.dev/docs/supported-tools) —— 我们支持 30+ 种工具，并且还在增加。
>
> 同样支持 npm、Homebrew、pnpm、yarn、bun 和 Nix。[查看安装方式](https://openspec.dev/docs/installation)。

## 文档

完整文档位于 **[openspec.dev/docs](https://openspec.dev/docs)**。

→ **[快速上手](https://openspec.dev/docs/quickstart)**：你的第一个 change，从头到尾<br>
→ **[配置你的项目](https://openspec.dev/docs/setup)**：`openspec init` 都装了什么<br>
→ **[CLI](https://openspec.dev/docs/cli)**：终端命令参考<br>
→ **[支持的工具](https://openspec.dev/docs/supported-tools)**：工具集成与安装路径<br>
→ **[自定义](https://openspec.dev/docs/customize)**：profiles、项目配置与 schemas<br>
→ **[Stores](https://openspec.dev/docs/stores)**：在独立仓库规划，并在团队内共享（beta）<br>
→ **[社区展示](docs/community.md)**：用 OpenSpec 构建、以及为 OpenSpec 构建的项目与资源

## 社区 Schema

通过独立仓库分发的第三方 schema 包——它们提供有明确主张的工作流，把 OpenSpec 与其他工具集成，思路类似 [github/spec-kit 的社区扩展目录](https://github.com/github/spec-kit/tree/main/extensions)处理工具集成的方式。

→ 在自定义文档中 **[浏览目录](docs/customization.md#community-schemas)**。


## 为什么是 OpenSpec？

AI 编码助手很强大，但当需求只存在于聊天记录里时，它并不可预测。OpenSpec 加了一层轻量的规范（spec）层，让你在任何代码写出来之前，先就"要构建什么"达成一致。

- **构建前先达成一致** —— 人与 AI 在写代码前先对齐 specs
- **保持井然有序** —— 每个 change 都有自己的文件夹：proposal、specs、design 和 tasks
- **灵活推进** —— 任何产物随时可改，没有僵硬的阶段门禁
- **用你手上的工具** —— 通过 skills 支持 30+ 种 AI 助手

### 与同类方案对比

**对比 [Spec Kit](https://github.com/github/spec-kit)**（GitHub）—— 严谨但笨重。僵硬的阶段门禁、大量 Markdown、Python 环境配置。OpenSpec 更轻，允许你自由迭代。

**对比 [Kiro](https://kiro.dev)**（AWS）—— 强大，但会被锁进它的 IDE，而且只能用 Claude 模型。OpenSpec 和你已经在用的工具一起工作。

**对比"什么都不用"** —— 没有规范的 AI 编码，意味着模糊的提示词和不可预测的结果。OpenSpec 带来可预测性，又不需要繁文缛节。

## 更新 OpenSpec

**升级 CLI**

独立安装的话，运行 `openspec install`。如果你是用 npm 安装的：

```bash
npm install -g @fission-ai/openspec@latest
```

如果你是用 Homebrew 安装的：

```bash
brew upgrade openspec
```

**刷新智能体指令**

运行一次即可刷新你机器上安装的 skills。如果你的团队把 skills 放进 Git，那么在每个提交了 skills 的项目里各跑一次。

```bash
openspec update
```

## 使用须知

**模型选择**：OpenSpec 在推理能力强的模型上效果最好。我们推荐 Codex 5.5 和 Opus 4.7，规划与实现都适用。

**上下文卫生**：OpenSpec 受益于干净的上下文窗口。开始实现前先清空上下文，并在整个会话中保持良好的上下文卫生。

## 参与贡献

每个变更都从一个 issue 开始。我们在那里讨论，如果决定推进，由维护者实现，或者邀请你和我们一起做。

→ **[CONTRIBUTING.md](CONTRIBUTING.md)**：从第一个 issue 到合并 PR 的完整流程

## 其他

<details>
<summary><strong>遥测</strong></summary>

OpenSpec 会收集匿名使用统计。

我们只收集命令名和版本号，用来了解使用模式。不收集参数、路径、内容或任何个人身份信息。在 CI 中自动禁用。

**关闭方式（任选其一即可）：**
- `openspec config set telemetry.enabled false`（全局配置；未设置时默认开启）
- `export OPENSPEC_TELEMETRY=0` 或 `export DO_NOT_TRACK=1`（环境变量优先于配置）

</details>

<details>
<summary><strong>维护者与顾问</strong></summary>

核心维护者与协助指导项目的顾问名单见 [MAINTAINERS.md](MAINTAINERS.md)。

</details>



## 许可证

MIT
