# 命令如何工作

**最该知道的一件事：OpenSpec 有两类命令，它们跑在两个不同的地方。**

- `openspec ...` 命令在你的**终端**运行。（例如 `openspec init`。）
- `/opsx:...` 命令在你的 **AI 助手对话**里运行。（例如 `/opsx:propose`。）

若你曾把 `/opsx:propose` 敲进终端却什么也没发生，本页就是答案。你在和 OpenSpec 的错误一半说话。斜杠命令不是终端命令。它们是你交给 AI 编码助手的指令，输入的框和你平时打「加一个登录表单」的那个是同一个。

这一点是新用户最常见的绊脚石，所以我们把它讲得滴水不漏。

## 两半

OpenSpec 是同一个项目戴两顶帽子。

**CLI（终端那一半）。** 一个叫 `openspec` 的程序，你装上并在 shell 里运行。它设置项目、列出并校验 change、显示 dashboard、归档完成的工作。你把它敲进 iTerm、VS Code 终端、PowerShell —— 任何你跑 `git` 或 `npm` 的地方。

```bash
openspec init        # 在本项目里设置 OpenSpec
openspec list        # 查看进行中的 change
openspec view        # 打开交互式 dashboard
```

**斜杠命令（对话那一半）。** 像 `/opsx:propose` 与 `/opsx:apply` 这样的短命令，你敲进 AI 助手。它们告诉 AI 遵循 OpenSpec 工作流：草拟 proposal、写 specs、按任务清单实施、完成后归档。你把这些敲进 Claude Code、Cursor、Devin Desktop、Copilot，或你用的任何助手。

```text
/opsx:propose add-dark-mode    （在 AI 对话里输入）
/opsx:apply                    （在 AI 对话里输入）
/opsx:archive                  （在 AI 对话里输入）
```

一张图看懂心智模型：

```text
        你的终端                             你的 AI 助手对话
   ┌──────────────────────┐               ┌──────────────────────────────┐
   │  $ openspec init     │    安装        │  /opsx:propose add-dark-mode  │
   │  $ openspec list     │  ──────────►  │  /opsx:apply                  │
   │  $ openspec view     │   命令与技能   │  /opsx:archive                │
   └──────────────────────┘               └──────────────────────────────┘
        在这里跑 openspec                       在这里跑 /opsx:*
```

注意那个箭头。在终端运行 `openspec init`，正是把斜杠命令*安装*进你 AI 工具的动作。终端那一半设置对话那一半。此后日常驾驶主要发生在对话里。

## 「我怎么启动交互模式？」

**没有单独的交互模式需要启动。** 这个问题问得很多，值得一个干脆的回答。

你不进入什么特殊的 OpenSpec 模式。你就照平常那样打开 AI 编码助手，然后把斜杠命令敲进对话。斜杠命令*就是*你「进入」OpenSpec 的方式。助手识别它、加载对应的 OpenSpec skill，然后开始遵循工作流。

所以真正的说明是：

1. 在你的项目里打开 AI 编码助手（Claude Code、Cursor、Devin Desktop 等）。
2. 在它的对话里敲 `/opsx:propose`，和你输入任何其他请求的位置一样。
3. 看自动补全：若 OpenSpec 已安装，你敲斜杠时就会看到 `/opsx:propose`、`/opsx:apply` 等出现。

就这些。没有模式要切换，没有守护进程要启动，没有单独窗口。

真正算交互的东西另有一个，在终端里：`openspec view`。它打开一个 dashboard 用来浏览你的 specs 与 changes。但那是个查看器，不是你用来提案和实施的东西。实施通过对话里的斜杠命令发生。

## 为什么存在这个分工

值得理解，因为它解释了 OpenSpec 为何能与 30+ 种 AI 工具协作。

CLI 是**引擎**。它知道规则：一个 change 文件夹长什么样、哪些产物依赖哪些、如何把增量 spec 并入你的真相源。它在哪儿都一样。

斜杠命令是**方向盘**，每个 AI 工具的方向盘都略有不同。Claude Code 叫它们 commands。Cursor 与 Devin Desktop 有自己的格式。有些工具叫它们 skills。你运行 `openspec init` 时，OpenSpec 为你选中的每个工具生成对应类型的文件，于是无论你偏好哪个助手，同一个 `/opsx:propose` 意图都成立。

这个设计的好处：你学一次工作流，跨工具带走。代价：命令的确切语法可能因工具而异，这就是下一节。

## 各工具的斜杠命令语法

意图处处相同。写法跟随你的工具加载的文件。

| 你工具的命令文件 | 你怎么输入 | 示例工具 |
|--------------------------|-----------------|---------------|
| `.../commands/opsx/<id>.*` | `/opsx:propose` | Claude Code、Gemini CLI、Crush |
| `.../opsx-<id>.*` | `/opsx-propose` | Cursor、GitHub Copilot（IDE）、Devin Desktop、Trae、Oh My Pi |
| `.amazonq/prompts/opsx-<id>.md` | `@opsx-propose` | Amazon Q Developer |
| 无 —— 仅 skills | `/openspec-propose` | CodeArts、ForgeCode、Hermes、Mistral Vibe、Zed Agent、共享 `.agents` |
| 无 —— Kimi Code | `/skill:openspec-propose` | Kimi Code |
| 无 —— Codex CLI | `$openspec-propose` | Codex |

Devin 是唯一横跨两行的工具。Devin Desktop 读 `.devin/workflows/`，所以那边 `/opsx-propose` 可用；[Devin Local 不行](https://docs.devin.ai/desktop/devin-local)，在那个 agent 上请改用 `/openspec-propose` skill。OpenSpec 写进 `.devin/skills/` 的 skills 在两者上都有效，这也是它们以 skill 名称互相引用的原因。

每个工具都列在[如何调用](supported-tools.md#how-to-invoke)里 —— 那张表是权威。有两行根本不是斜杠命令：Amazon Q 把它那些文件加载进用 `@` 调用的提示库，最后三行用的是 *skill* 名称，而非命令 id（`/opsx:apply` 对应 `openspec-apply-change` skill）。

拿不准时，读 `openspec init` 打印的「Getting started」那一行：它已经用了你的工具注册的写法。敲一个斜杠并看自动补全也可行，前提是该工具会呈现斜杠命令。

## 命令是怎么来的：skills 与 commands

你运行 `openspec init`（或 `openspec update`）时，OpenSpec 往项目里写一些小文件，让你的 AI 工具能发现工作流。取决于工具与设置，它们是 **skills**、**commands**，或两者兼有。

- **Skills** 住在 `.claude/skills/openspec-*/SKILL.md` 这类地方。它们是正在形成的跨工具标准：一个指令文件夹，你的助手自动检测。
- **Commands** 住在 `.cursor/commands/opsx-<id>.md` 或 `.claude/commands/opsx/<id>.md` 这类地方 —— 布局由工具决定，也由它决定你怎么输入命令。它们是更早的按工具斜杠命令文件。Codex 不会得到生成的命令文件；用 `.agents/skills/openspec-*`。

你不必关心你的工具用哪一个。你只要输入斜杠命令，它就能工作。但知道这些文件存在，在出问题时有用：命令消失，通常意味着这些文件缺失或陈旧，`openspec update` 会重新生成它们。

逐工具的确切路径见[支持的工具](supported-tools.md)，skills 如何取代更早的纯命令做法见[迁移指南](migration-guide.md)。

## 确认它装好了

快速检查，从最快的开始：

1. **在你的 AI 对话里敲一个斜杠。** 开始输入 `/opsx` 并留意自动补全建议。出现即代表就绪。在仅 skills 的工具上（Codex、Kimi Code、CodeArts、ForgeCode、Hermes、Mistral Vibe、Zed Agent，或共享 `.agents` 目标），即使安装健康 `/opsx` 也永远不补全 —— 改用上面表格里的 skill 名称试试。
2. **找那些文件。** 对 Claude Code，检查 `.claude/skills/` 是否含 `openspec-*` 文件夹。其他工具用自己的目录（[支持的工具](supported-tools.md)列出了它们）。
3. **重跑设置。** 在项目根运行 `openspec update`。它会为你配置过的工具重新生成 skill 与命令文件。
4. **重启你的助手。** 很多工具在启动时扫描 skills 与 commands，所以新开一个窗口可能就是缺的那一步。

## 我到底有哪些命令？

默认情况下，OpenSpec 安装 **core** 斜杠命令集：

- `/opsx:explore`：在承诺一个 change 之前与 AI 把想法想透（拿不准时极好的第一步）
- `/opsx:propose`：一步创建 change 并草拟它的全部规划产物
- `/opsx:apply`：按任务清单逐项实施该 change
- `/opsx:update`：修改一个 change 的规划产物并保持它们一致
- `/opsx:sync`：把 change 的 spec 更新并入你的主 specs（通常自动进行）
- `/opsx:archive`：完成一个 change 并归入档案

一个好默认节奏：想清楚要做什么时用 `explore`，然后 `propose`、`apply`、`archive`。[先探索](explore.md)指南解释了开头那一步为何划算。

另有一套 **expanded** 集合，给想要更细控制的人（`/opsx:new`、`/opsx:continue`、`/opsx:ff`、`/opsx:verify`、`/opsx:bulk-archive`、`/opsx:onboard`）。用 `openspec config profile` 打开，然后用 `openspec update` 应用。

对这一切都不熟？`/opsx:onboard`（在 expanded 集合里）会在你自己的代码库上带你走完一个完整 change，并旁白每一步。这是最友好的入门方式。

每条命令的细节见[命令](commands.md)。何时用哪条见[工作流](workflows.md)。

## 一次干净的首跑

合起来，就是完整序列，每步标注发生在哪里。

```text
终端       $ npm install -g @fission-ai/openspec@latest
终端       $ cd your-project
终端       $ openspec init
              （把斜杠命令装进你的 AI 工具）

AI 对话      /opsx:explore
              （可选：先和 AI 把想法想透）

AI 对话      /opsx:propose add-dark-mode
              （AI 草拟 proposal、specs、design、tasks）

AI 对话      /opsx:apply
              （AI 实施，逐项勾掉 tasks）

AI 对话      /opsx:archive
              （change 并入你的 specs 并归入档案）
```

两个终端步骤做设置。之后你活在对话里。这就是节奏。

## 相关

- [快速开始](getting-started.md)：第一个 change 的完整走查
- [命令](commands.md)：每条斜杠命令详解
- [CLI](cli.md)：每条终端命令详解
- [支持的工具](supported-tools.md)：逐工具语法与文件位置
- [FAQ](faq.md)：更多快速回答
- [故障排查](troubleshooting.md)：命令不出现时的修法
