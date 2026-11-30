# 支持的工具

OpenSpec 能与许多 AI 编码助手协作。你运行 `openspec init` 时，OpenSpec 会按你当前的 profile/工作流选择与交付模式配置所选工具。

## 它如何工作

对每个选中的工具，OpenSpec 可以安装：

1. **Skills**（交付含 skills 时）：`.../skills/openspec-*/SKILL.md`
2. **Commands**（交付含 commands 时）：各工具自己的 `opsx-*` 命令文件

Codex 仅 skills：即使交付设为 `commands`，OpenSpec 仍为 Codex 安装 `.agents/skills/openspec-*/SKILL.md`，且不生成 Codex 自定义提示文件。旧 `.codex/skills` 路径下由 OpenSpec 管理的 skills，会在其替代品写出后完成对账；自定义与有差异的文件被保留。

默认情况下，OpenSpec 使用 `core` profile，包含：
- `propose`
- `explore`
- `apply`
- `update`
- `sync`
- `archive`

你可以通过 `openspec config profile` 启用 expanded 工作流（`new`、`continue`、`ff`、`verify`、`bulk-archive`、`onboard`），然后运行 `openspec update`。

<a id="how-to-invoke"></a>
## 如何调用

这些文档以 `/opsx:propose` 为规范名，但每个工具按它加载 OpenSpec 所写文件的方式来拼写。在下面的[工具目录参考](#tool-directory-reference)里找到你工具的命令路径，再到此处匹配其形态。

| OpenSpec 写的命令文件 | 你输入 | 工具 |
|------------------------------|----------|-------|
| `.../commands/opsx/<id>.*` —— `opsx/` 文件夹为其划命名空间 | `/opsx:<id>` | Claude Code、CodeBuddy、Crush、Gemini CLI、Lingma、Qoder、ZCode |
| `.../opsx-<id>.*` —— 文件名即命令 | `/opsx-<id>` | 其他所有会生成命令文件的工具，Amazon Q 与 Devin 除外 |
| `.devin/workflows/opsx-<id>.md` —— Devin 两个 agent 中只有一个读它 | Devin Desktop 上为 `/opsx-<id>`，Devin Local 上为 `/openspec-<skill>` | Devin Desktop\*\*\*\* |
| `.amazonq/prompts/opsx-<id>.md` —— 是提示，不是命令 | `@opsx-<id>` | Amazon Q Developer |
| 无 —— 仅 skills | `/openspec-<skill>` | CodeArts、ForgeCode、Hermes、MiniMax Code、Mistral Vibe、Zed Agent、共享 `.agents` |
| 无 —— Kimi Code | `/skill:openspec-<skill>` | Kimi Code |
| 无 —— Codex CLI | `$openspec-<skill>` | Codex（[`/openspec-<skill>` 不被识别](https://github.com/openai/codex/issues/11817)） |

所以 `/opsx:propose` 在 Cursor 里是 `/opsx-propose`，在 Amazon Q 里是 `@opsx-propose`，在 Codex 里是 `$openspec-propose`。

有两件事各自独立变化，这也是这些行无法合并的原因：

- **名称。** 第 1–2 行的差别只在文件如何命名命令，而 `opsx-<id>` / `opsx:<id>` 这一主干对所有生成命令文件的工具都相同。
- **外壳。** Amazon Q 把文件加载进用 `@` 调用的提示库。仅 skills 的工具根本不生成命令文件，所以最后三行用 *skill* 名称 —— 列在[生成的 skill 名称](#generated-skill-names)下 —— 它们并不与命令 id 一一对应（`/opsx:apply` 对应 `openspec-apply-change` skill）。

上面的命令路径模式刻意写成扩展名中立（`.*`）：扩展名属于工具（Gemini CLI 是 `.toml`，Continue 是 `.prompt`，Kiro 与 GitHub Copilot 是 `.prompt.md`），少数工具在选择器里会带扩展名显示名称。匹配目录形态，而非扩展名。

OpenSpec 生成的文件，以及设置后打印的「Getting started」提示，已经使用你所选工具的正确写法 —— 所以最快的答案就是读那条提示。

<a id="tool-directory-reference"></a>
## 工具目录参考

| 工具（ID） | skills 路径模式 | 命令路径模式 |
|-----------|---------------------|----------------------|
| Amazon Q Developer（`amazon-q`） | `.amazonq/skills/openspec-*/SKILL.md` | `.amazonq/prompts/opsx-<id>.md` |
| Antigravity（`antigravity`） | `.agent/skills/openspec-*/SKILL.md` | `.agent/workflows/opsx-<id>.md` |
| Auggie（`auggie`） | `.augment/skills/openspec-*/SKILL.md` | `.augment/commands/opsx-<id>.md` |
| IBM Bob Shell（`bob`） | `.bob/skills/openspec-*/SKILL.md` | `.bob/commands/opsx-<id>.md` |
| Claude Code（`claude`） | `.claude/skills/openspec-*/SKILL.md` | `.claude/commands/opsx/<id>.md` |
| Cline（`cline`） | `.cline/skills/openspec-*/SKILL.md` | `.clinerules/workflows/opsx-<id>.md` |
| Command Code（`command-code`） | `.commandcode/skills/openspec-*/SKILL.md` | `.commandcode/commands/opsx-<id>.md` |
| CodeArts（`codeartsagent`） | `.codeartsdoer/skills/openspec-*/SKILL.md` | 不生成（无命令适配器；改用基于 skill 的 `/openspec-*` 调用） |
| CodeBuddy（`codebuddy`） | `.codebuddy/skills/openspec-*/SKILL.md` | `.codebuddy/commands/opsx/<id>.md` |
| Codex（`codex`） | `.agents/skills/openspec-*/SKILL.md` | 不生成（仅 skills；用 `$openspec-*`） |
| Devin Desktop，前身 Windsurf（`devin`） | `.devin/skills/openspec-*/SKILL.md` | `.devin/workflows/opsx-<id>.md`\*\*\*\* |
| ForgeCode（`forgecode`） | `.forge/skills/openspec-*/SKILL.md` | 不生成（无命令适配器；改用基于 skill 的 `/openspec-*` 调用） |
| Continue（`continue`） | `.continue/skills/openspec-*/SKILL.md` | `.continue/prompts/opsx-<id>.prompt` |
| CoStrict（`costrict`） | `.cospec/skills/openspec-*/SKILL.md` | `.cospec/openspec/commands/opsx-<id>.md` |
| Crush（`crush`） | `.crush/skills/openspec-*/SKILL.md` | `.crush/commands/opsx/<id>.md` |
| Cursor（`cursor`） | `.cursor/skills/openspec-*/SKILL.md` | `.cursor/commands/opsx-<id>.md` |
| Factory Droid（`factory`） | `.factory/skills/openspec-*/SKILL.md` | `.factory/commands/opsx-<id>.md` |
| Gemini CLI（`gemini`） | `.gemini/skills/openspec-*/SKILL.md` | `.gemini/commands/opsx/<id>.toml` |
| GitHub Copilot（`github-copilot`） | `.github/skills/openspec-*/SKILL.md` | `.github/prompts/opsx-<id>.prompt.md`\*\* |
| Hermes Agent（`hermes`） | `.hermes/skills/openspec-*/SKILL.md`\*\*\* | 不生成（无命令适配器；改用基于 skill 的 `/openspec-*` 调用） |
| iFlow（`iflow`） | `.iflow/skills/openspec-*/SKILL.md` | `.iflow/commands/opsx-<id>.md` |
| Junie（`junie`） | `.junie/skills/openspec-*/SKILL.md` | `.junie/commands/opsx-<id>.md` |
| Kilo Code（`kilocode`） | `.kilocode/skills/openspec-*/SKILL.md` | `.kilo/command/opsx-<id>.md` |
| Kimi Code（`kimi`） | `.kimi-code/skills/openspec-*/SKILL.md` | 不生成（无命令适配器；改用基于 skill 的 `/skill:openspec-*` 调用） |
| Kiro（`kiro`） | `.kiro/skills/openspec-*/SKILL.md` | `.kiro/prompts/opsx-<id>.prompt.md` |
| Lingma（`lingma`） | `.lingma/skills/openspec-*/SKILL.md` | `.lingma/commands/opsx/<id>.md` |
| MiniMax Code（`minimax-code`） | `~/.minimax/skills/openspec-*/SKILL.md` | 不生成（无命令适配器；用 MiniMax Code 的 skills） |
| Mistral Vibe（`vibe`） | `.vibe/skills/openspec-*/SKILL.md` | 不生成（无命令适配器；改用基于 skill 的 `/openspec-*` 调用） |
| Oh My Pi（`oh-my-pi`） | `.omp/skills/openspec-*/SKILL.md` | `.omp/commands/opsx-<id>.md` |
| OpenCode（`opencode`） | `.opencode/skills/openspec-*/SKILL.md` | `.opencode/commands/opsx-<id>.md` |
| Pi（`pi`） | `.pi/skills/openspec-*/SKILL.md` | `.pi/prompts/opsx-<id>.md` |
| SourceCraft Code Assistant for VS Code（`codeassistant`） | `.codeassistant/skills/openspec-*/SKILL.md` | `.codeassistant/commands/opsx-<id>.md` |
| Qoder（`qoder`） | `.qoder/skills/openspec-*/SKILL.md` | `.qoder/commands/opsx/<id>.md` |
| Qwen Code（`qwen`） | `.qwen/skills/openspec-*/SKILL.md` | `.qwen/commands/opsx-<id>.md` |
| [Rovo Dev CLI](https://support.atlassian.com/rovo/docs/use-rovo-dev-cli/)（`rovodev`） | `.rovodev/skills/openspec-*/SKILL.md` | 不生成。Rovo 没有斜杠命令界面 —— 它自动匹配 skills，或按提示匹配（如「use the openspec-propose skill」）；`/skills` 只是管理它们。生成的内容按名称引用 skills，绝不以 `/openspec-*` 命令形式。 |
| [Zoo Code](https://github.com/Zoo-Code-Org/Zoo-Code)（`roocode`） | `.roo/skills/openspec-*/SKILL.md` | `.roo/commands/opsx-<id>.md` |
| Trae（`trae`） | `.trae/skills/openspec-*/SKILL.md` | `.trae/commands/opsx-<id>.md` |
| [Zed Agent](https://zed.dev/docs/ai/skills)（`zed`） | `.agents/skills/openspec-*/SKILL.md` | 不生成（仅 skills；用 `/openspec-*` 或 `@openspec-*`） |
| ZCode（`zcode`） | `.zcode/skills/openspec-*/SKILL.md` | `.zcode/commands/opsx/<id>.md` |
| 共享 `.agents` skills（`agents`） | `.agents/skills/openspec-*/SKILL.md` | 不生成（无命令适配器；改用基于 skill 的 `/openspec-*` 调用） |

\*\* GitHub Copilot 的提示文件在 IDE 扩展（VS Code、JetBrains、Visual Studio）中被识别为自定义斜杠命令。Copilot CLI 目前不直接消费 `.github/prompts/*.prompt.md`。选中 `github-copilot` 还可以一并设置 GitHub 托管的**云端编码 agent** —— 见下文 [GitHub Copilot 云端编码 agent](#github-copilot-cloud-coding-agent)。

\*\*\* Hermes 默认从 `~/.hermes/skills/` 加载 skills。要使用项目本地的 OpenSpec skills，把项目的 `.hermes/skills/` 目录加进 `~/.hermes/config.yaml` 的 `skills.external_dirs`；此后 Hermes 以面向用户的斜杠调用暴露 skills，例如 `/openspec-propose`。

\*\*\*\* Windsurf 已于 2026 年 6 月 2 日[更名为 Devin Desktop](https://docs.devin.ai/desktop/devin-desktop-faq)，其配置目录也随之迁移：`.devin/` 是首选的读写位置，`.windsurf/` 是 legacy 只读兜底。OpenSpec 跟随改名 —— 工具 id 是 `devin`，而 `--tools windsurf` 仍解析到它，使既有安装脚本继续可用。项目若仍把 OpenSpec 文件放在 `.windsurf/`，下次 `openspec update` 会提议迁移；拒绝则原地保留，你自己写的文件从不被触碰。工作流按文件名调用，所以 `.devin/workflows/opsx-apply.md` 就是 `/opsx-apply`。[Devin Local agent 不支持工作流](https://docs.devin.ai/desktop/devin-local) —— 只有 skills，且它根本不读 `.windsurf/` —— 所以 OpenSpec 写 Devin skills 时，其正文与入门提示一律用 `/openspec-*` skill 调用，这在两种 agent 上都可用。在仅 commands 交付下不写 skills，两者都回落到 `/opsx-*`。

SourceCraft Code Assistant 支持针对其 VS Code 扩展。它的[自定义命令](https://sourcecraft.dev/portal/docs/en/code-assistant/operations/agent/slash-commands)与[skills](https://sourcecraft.dev/portal/docs/ru/code-assistant/operations/agent/skills)仅在 VS Code 中可用。此集成不配置 SourceCraft 网页版或 JetBrains。

在仅 skills 交付下，请让 Code Assistant 用 `openspec-propose` skill 处理你的想法。skills 通过请求匹配激活；OpenSpec 不为该工具生成 `/openspec-*` 命令。

MiniMax Code 是全局的仅 skills 集成。OpenSpec 只在 `~/.minimax/skills/` 下写它的 `openspec-*` 目录；不创建仓库本地的 `.minimax` 或 `.mavis` 目录。仅 commands 交付会保持既有全局 MiniMax Code skills 不动，这样一个项目的交付设置无法移除另一个项目在用的 skills。

<a id="github-copilot-cloud-coding-agent"></a>
### GitHub Copilot 云端编码 agent

GitHub 的 [Copilot coding agent](https://docs.github.com/en/copilot/using-github-copilot/coding-agent)运行在 GitHub 上的 GitHub Actions 环境里 —— 与你编辑器里的 Copilot 相互独立。OpenSpec 可以通过生成两个文件让它使用 OpenSpec CLI：

- `.github/workflows/copilot-setup-steps.yml` —— 在 agent 的环境里安装 `@fission-ai/openspec`
- `.github/agents/openspec.agent.md` —— 告诉 agent 如何驱动 OpenSpec

因为这会把一个 GitHub Actions 工作流写进你的仓库，所以它是**选用式**的：

| 方式 | 行为 |
|-----|----------|
| `openspec init`（交互式） | 询问是否设置云端文件。默认 **否**。 |
| `openspec init --copilot-cloud` | 不询问直接设置（供脚本/CI）。 |
| `openspec init --no-copilot-cloud` | 不询问直接跳过，并移除此前生成的任何文件。 |
| `openspec update` | 从不询问。只有你选用了（或项目已有这些文件）才刷新。若你选用了否，它移除 OpenSpec 管理的云端文件。 |

你的选择保存在 `openspec/config.yaml` 的 `githubCopilot.cloudAgent: true|false`，因此非交互式更新会遵循它。OpenSpec 只写或删自己生成的内容的文件 —— 若你改过 `copilot-setup-steps.yml` 或 `openspec.agent.md`，或本来就有自己的，它不会去碰（`init`/`update` 也会告诉你）。

### 何时选共享 `.agents` 目标

`agents` 是厂商中立选项：它把 skills 写到 `.agents/skills/`，许多 agent 工具都读这个共享根，而不是某个工具专属目录。

| 情形 | 选 |
|-----------|------|
| 你的工具在上有自己一行 | 用它的 ID —— 你得到该工具的集成，包括它支持的斜杠命令 |
| 一个仓库上多个 agent，都读 `.agents/skills` | `agents` —— 一棵 skill 树而非每工具一棵 |
| 你的工具还没列出但读 `.agents/skills` | `agents` |

与某个工具专属 ID 一起选它也没问题；它们通常各写自己的根。Codex 与 Zed Agent 是例外，因为它们用同一个规范 `.agents` 根。若 Codex 与 Zed 或 `agents` 一起选中，OpenSpec 保留一棵 Codex 主导的树。其交接同时点名 Codex 的 `$openspec-*` 与其他 agent 的 `/openspec-*`，因此 `--tools all` 与既有多 agent 设置继续可用，不会有两条写入者互相覆盖同一批文件。项目一旦有 `.agents/skills/` 目录，OpenSpec 也会自动提议它 —— 光有 `.agents/` 不够，因为工具也用该根放规则与 subagent 定义。注意 `.agents` 不是 `.agent`：单数形式那个目录属于 Antigravity。

要知道两件事：

- **仅 skills。** 不存在命令适配器，所以不写 `opsx-*` 命令文件；在含 commands 的交付模式下，`openspec init` 会在 `Commands skipped for: … (no adapter)` 的报告里把 `agents` 列出来。按 skill 名称调用工作流 —— 多数读 `.agents/skills` 的助手把它拼作 `/openspec-propose`，正是 OpenSpec 设置提示打印的形式。这个目标是厂商中立的，若其助手用别的形式，查它自己的文档。
- **不创建也不编辑 `AGENTS.md`。** 目标是 `.agents/` 目录。若你的根 `AGENTS.md` 还带着旧版本留下的 OpenSpec 标记块，`openspec update` 会剥掉它们 —— 见[迁移指南](migration-guide.md)。

这里的 Zed 支持针对内置 Zed Agent。Zed 的外部 Agent 与终端线程用自己的集成。Agent Skills 需要 [Zed v1.4.2](https://github.com/zed-industries/zed/releases/tag/v1.4.2) 或更新。在未受信任的工作树上，项目本地 skills 在你[授予信任](https://zed.dev/docs/worktree-trust)之前不可用。

因为 `.agents/skills/` 被 Codex、Zed Agent 与厂商中立目标共享，值得知道 OpenSpec 在那里声明了什么：它只为你选中的工作流写入、刷新并移除 `openspec-*` skill 目录，外加一个 `.openspec-target` 标记，记录该共享树是由 Codex、Zed Agent 还是厂商中立目标渲染的。该目录里的其他东西一概不碰。把 `openspec-*` 名称与标记视为 OpenSpec 的 —— 其中的编辑会在下次 `openspec update` 时被替换，与其他每个工具一样。

对标记出现之前的项目，OpenSpec 依据受管 skill 引用来推断归属：`$openspec-*` 指 Codex，`/openspec-*` 指厂商中立目标。一棵通用规范树若与旧 `.codex/skills` 并存，会被当作更早的双目标安装，并整合进兼容的共享树。

`openspec update` 也尊重这个归属。若项目以厂商中立目标拥有 `.agents`，而仅凭散落的提示文件才探测出残留的 Codex 安装，更新会保留既有的 `agents` 树，而不是用 Codex 语法重写它，并保留那些旧提示文件而非删除。要把共享树交给 Codex，显式运行 `openspec init --tools codex`。

## 非交互式设置

供 CI/CD 或脚本化设置，用 `--tools`（可选加 `--profile`）：

```bash
# 配置指定工具
openspec init --tools claude,cursor

# 配置所有支持的工具
openspec init --tools all

# 跳过工具配置
openspec init --tools none

# 覆盖本次 init 运行的 profile
openspec init --profile core
```

**可用工具 ID（`--tools`）** —— `windsurf` 也接受，作为 `devin` 的别名：`amazon-q`、`antigravity`、`auggie`、`bob`、`claude`、`cline`、`command-code`、`codeartsagent`、`codex`、`devin`、`forgecode`、`codebuddy`、`continue`、`costrict`、`crush`、`cursor`、`factory`、`gemini`、`github-copilot`、`hermes`、`iflow`、`junie`、`kilocode`、`kimi`、`kiro`、`lingma`、`minimax-code`、`vibe`、`oh-my-pi`、`opencode`、`pi`、`qoder`、`qwen`、`roocode`、`codeassistant`、`trae`、`zed`、`zcode`、`agents`

## 依赖工作流的安装

OpenSpec 按所选工作流安装工作流产物：

- **Core profile（默认）：** `propose`、`explore`、`apply`、`update`、`sync`、`archive`
- **自定义选择：** 全部工作流 ID 的任意子集：
  `propose`、`explore`、`new`、`continue`、`apply`、`update`、`ff`、`sync`、`archive`、`bulk-archive`、`verify`、`onboard`

换句话说，skill/command 的数量取决于 profile 与交付模式，不是固定的。

<a id="generated-skill-names"></a>
## 生成的 skill 名称

按 profile/工作流配置选中时，OpenSpec 生成这些 skills：

- `openspec-propose`
- `openspec-explore`
- `openspec-new-change`
- `openspec-continue-change`
- `openspec-apply-change`
- `openspec-update-change`
- `openspec-ff-change`
- `openspec-sync-specs`
- `openspec-archive-change`
- `openspec-bulk-archive-change`
- `openspec-verify-change`
- `openspec-onboard`

命令行为见[命令](commands.md)，`init`/`update` 选项见 [CLI](cli.md)。

## 相关

- [CLI 参考](cli.md) —— 终端命令
- [命令](commands.md) —— 斜杠命令与 skills
- [快速开始](getting-started.md) —— 首次设置
