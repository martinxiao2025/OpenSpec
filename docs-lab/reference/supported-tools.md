# 支持的工具

> OpenSpec 支持哪些 AI 编码工具，以及如何调用各自的 skills。

矩阵里的每个工具都运行同一套 OpenSpec 工作流，以 skills 形式安装。早期版本还会写命令文件。[升级到 2.0](../help/upgrade-to-2.md)讲了它们的去向。

<a id="where-skills-go"></a>
## Skills 放在哪里

新项目默认使用机器级的 skills。加上 `--scope project`，安装器会写入 `.agents/skills/`，并为需要自己文件夹的工具建立指向各 skill 的链接或副本。

一个为 Claude Code、Cursor 和 Codex 配置的项目：

```
my-project/
├── .agents/skills/
│   ├── .openspec-target           此处配置的工具，每行一个
│   └── openspec-propose/SKILL.md  所有工具共读的单一副本
└── .claude/
    └── skills/openspec-propose    指向 ../../.agents/skills/openspec-propose 的链接
```

Cursor 和 Codex 自己读取 `.agents/skills/`，所以不需要别的。

项目内安装不会动 `skills-lock.json`。

`.openspec-target` 是 `openspec update` 判断"配置了哪些工具、哪些属于 OpenSpec"的依据。每一行是以下之一：

| 行 | 含义 |
|---|---|
| `<tool>` | 在此项目中配置的工具，例如 `cursor`。 |
| `<tool> own-files` | OpenSpec 在该工具自己的文件夹里给了它链接，例如 `claude own-files`。删掉那个文件夹，`update` 就会移除该工具。 |

Vercel 的 `skills` 包会把 skills 放进各智能体读取的文件夹。Windows 上的项目内安装使用副本。运行 `openspec init --help` 查看完整列表，包括 AiderDesk（`aider-desk`）这类工具。已有的 OpenSpec ID 依然可用：Claude Code 用 `claude`，Devin Desktop 用 `windsurf`。

全局作用域下，各工具共享 `~/.agents/skills/`，或从各自的全局 skills 文件夹读取。Eve 和 PromptScript 需要项目作用域。

不在安装器列表里的工具，用 `--tools agents` 或该工具已有的 OpenSpec ID。Veai 在两种作用域下都会读通用文件夹。GigaCode 记录的是项目文件夹。EasyCode 请保留逐 skill 的链接，或把 [skills 链接](#link-another-tool)进它自己的文件夹。

<a id="support-matrix"></a>
## 支持矩阵

调用方式以 apply 工作流为例，所有工作流形态相同。把 id 传给 `openspec init --tools <id>` 可跳过选择界面（见 [CLI](cli.md)）。

| 工具 | `--tools` id | Skills | Skill 调用方式 |
|---|---|---|---|
| Amp | `amp` | `.agents/skills/` | `/openspec-apply-change` |
| Antigravity | `antigravity` | `.agents/skills/` | `/openspec-apply-change` |
| AtomCode | `atomcode` | `.agents/skills/` | `/openspec-apply-change` |
| Auggie (Augment CLI) | `auggie` | `.agents/skills/`（另在 `.augment/skills/`） | `/openspec-apply-change` |
| IBM Bob | `bob` | `.agents/skills/`（另在 `.bob/skills/`） | `/openspec-apply-change` |
| Claude Code | `claude` | `.agents/skills/`（另在 `.claude/skills/`） | `/openspec-apply-change` |
| Cline | `cline` | `.agents/skills/` | `/openspec-apply-change` |
| CodeArts | `codeartsagent` | `.agents/skills/`（另在 `.codeartsdoer/skills/`） | `/openspec-apply-change` |
| CodeBuddy Code (CLI) | `codebuddy` | `.agents/skills/`（另在 `.codebuddy/skills/`） | `/openspec-apply-change` |
| Code Studio | `codestudio` | `.agents/skills/`（另在 `.codestudio/skills/`） | `/openspec-apply-change` |
| Codex | `codex` | `.agents/skills/` | `$openspec-apply-change` |
| Continue | `continue` | `.agents/skills/`（另在 `.continue/skills/`） | `/openspec-apply-change` |
| CoStrict | `costrict` | `.agents/skills/` | `/openspec-apply-change` |
| Crush | `crush` | `.agents/skills/`（另在 `.crush/skills/`） | `/openspec-apply-change` |
| Cursor | `cursor` | `.agents/skills/` | `/openspec-apply-change` |
| DeepSeek Harness | `dsh` | `.agents/skills/` | `/openspec-apply-change` |
| Devin Desktop（原 Windsurf） | `devin` | `.agents/skills/`（另在 `.devin/skills/`） | `/openspec-apply-change` |
| EasyCode | `easycode` | `.agents/skills/` | `/openspec-apply-change` |
| Factory Droid | `factory` | `.agents/skills/` | `/openspec-apply-change` |
| ForgeCode | `forgecode` | `.agents/skills/`（另在 `.forge/skills/`） | `/openspec-apply-change` |
| Gemini CLI | `gemini` | `.agents/skills/` | `/openspec-apply-change` |
| GigaCode | `gigacode` | `.agents/skills/` | `/openspec-apply-change` |
| GitHub Copilot | `github-copilot` | `.agents/skills/` | `/openspec-apply-change` |
| Grok Build | `grok` | `.agents/skills/`（另在 `.grok/skills/`） | `/openspec-apply-change` |
| GSD | `gsd` | `.agents/skills/` | 让 GSD 使用 `openspec-apply-change` |
| Hermes Agent | `hermes` | `.agents/skills/`（另在 `.hermes/skills/`） | `/openspec-apply-change` |
| iFlow | `iflow` | `.agents/skills/`（另在 `.iflow/skills/`） | `/openspec-apply-change` |
| Junie | `junie` | `.agents/skills/`（另在 `.junie/skills/`） | `/openspec-apply-change` |
| Kilo Code | `kilocode` | `.agents/skills/` | `/openspec-apply-change` |
| Kimi Code | `kimi` | `.agents/skills/` | `/skill:openspec-apply-change` |
| Kiro | `kiro` | `.agents/skills/`（另在 `.kiro/skills/`） | `/openspec-apply-change` |
| Lingma | `lingma` | `.agents/skills/`（另在 `.lingma/skills/`） | `/openspec-apply-change` |
| MiniMax Code | `minimax-code` | `.agents/skills/`（另在 `.minimax/skills/`） | `/openspec-apply-change` |
| Mistral Vibe | `vibe` | `.agents/skills/`（另在 `.vibe/skills/`） | `/openspec-apply-change` |
| Oh My Pi | `oh-my-pi` | `.agents/skills/` | `/openspec-apply-change` |
| OpenCode | `opencode` | `.agents/skills/` | `/openspec-apply-change` |
| Pi | `pi` | `.agents/skills/` | `/openspec-apply-change` |
| Qoder | `qoder` | `.agents/skills/`（另在 `.qoder/skills/`） | `/openspec-apply-change` |
| Qwen Code | `qwen` | `.agents/skills/`（另在 `.qwen/skills/`） | `/openspec-apply-change` |
| Rovo Dev CLI | `rovodev` | `.agents/skills/`（另在 `.rovodev/skills/`） | 让 Rovo 使用 `openspec-apply-change` |
| Trae | `trae` | `.agents/skills/`（另在 `.trae/skills/`） | `/openspec-apply-change` |
| [Veai](https://veai.ru/docs/veai/download) | `veai` | `.agents/skills/` | `/openspec-apply-change` |
| Warp | `warp` | `.agents/skills/` | `/openspec-apply-change` |
| ZCode | `zcode` | `.agents/skills/`（另在 `.zcode/skills/`） | `/openspec-apply-change` |
| Zoo Code | `roocode` | `.agents/skills/`（另在 `.roo/skills/`） | `/openspec-apply-change` |
| Other / Universal | `agents` | `.agents/skills/` | `/openspec-apply-change` |

- **Skill 调用方式**：工具是否把 skills 注册为可输入条目，属于工具自身的行为。这一列展示的是 OpenSpec 在生成文件和 init 提示里使用的写法。如果照打没反应，请查你工具的文档。

<a id="link-another-tool"></a>
## 链接另一个工具

读取 `.agents/skills/` 的工具什么都不用做：在 init 时选 `agents`（[Other / Universal](#other--universal-shared-agents-skills)）。只读自己文件夹的工具，用一个链接就能指向共享副本。在项目根目录的终端里：

```bash
mkdir -p .mytool
ln -s ../.agents/skills .mytool/skills
```

Windows 上，在命令提示符里：

```
mkdir .mytool
mklink /J .mytool\skills .agents\skills
```

使用全局 skills 时，改为在主目录里建链接：`ln -s ~/.agents/skills ~/.mytool/skills`。

把 `.mytool` 换成你工具的文件夹。如果该工具已有自己的 `skills/` 文件夹，就改为逐个 skill 建链接：`ln -s ../../.agents/skills/openspec-propose .mytool/skills/openspec-propose`。

**提交链接**：Git 会把链接按链接存储。Windows 上的队友应运行 `git config --global core.symlinks true`（或用 `git clone -c core.symlinks=true <url>` 克隆），并开启开发人员模式，才能创建链接。否则每个链接会检出成一个很小的文本文件，`openspec update` 会用普通的 skill 副本替换它。用 `mklink /J` 创建的 junction 不会作为链接提交，需要在每台机器上重建。

## 各工具说明

未列出的工具，行为与其在矩阵中的那一行完全一致。

### Amazon Q Developer（已退役）

OpenSpec 2.0 不再支持 Amazon Q Developer：它无法加载 skills，而且 AWS 正在用 Kiro 取代它。`openspec init --tools amazon-q` 会带着这条信息停下。在曾为它配置过的项目里，`openspec update` 会移除 OpenSpec 写在 `.amazonq/` 里的提示词和 skills，你编辑过的会保留并列出。改用 Kiro：`openspec init --tools kiro`。

### Antigravity

- **当前文件夹**：Antigravity v1.20.5 及以后从 `.agents/` 读取工作区 skills 和工作流。
- **旧版文件夹**：OpenSpec 写入替代文件后，会从 `.agent/` 移除等价的生成文件。自定义文件和已改动的生成文件留在 `.agent/` 里供你复核。
- **共享 skills**：Antigravity 和其他工具读取同一份 `.agents/skills/` 副本。OpenSpec 在 2.0 之前写入 `.agents/workflows/` 的工作流会在 update 时移除。
- **全局 skills**：做[全机器安装](../start/setup.md#install-the-skills-once-for-every-project)时，`skills` 包会把 Antigravity 的 skills 放在 `~/.gemini/config/skills/`，以指向共享副本的链接或副本形式存在。`openspec update` 会让它们保持最新。

### Cline

Skills 就是 `.agents/skills/` 里的共享副本。OpenSpec 在 2.0 之前写入 `.clinerules/workflows/` 的工作流会在 update 时移除；你自己在那里的规则不受影响。

### Codex

- **CLI 与 IDE 扩展**：说出 `$openspec-propose` 加你的想法，或运行 `/skills` 选择 skill。Codex 不认 `/openspec-propose`（[上游 issue](https://github.com/openai/codex/issues/11817)）。
- **桌面应用**：在侧边栏打开 Skills，选择 `openspec-propose`。[OpenAI 的 skills 文档](https://learn.chatgpt.com/docs/build-skills)描述了这两种界面。
- **共享文件夹**：Codex 和其他工具读取同一份 `.agents/skills/` 副本。skills 之间按 skill 名称相互引用（`openspec-apply-change`），Codex 里以 `$openspec-apply-change` 调用。
- **旧路径**：旧版本装在 `.codex/skills/` 下的 skills 会在下一次 `openspec update` 时迁移。

### DeepSeek Harness

- **项目根**：DSH 使用最近的 `.git` 祖先目录；在 Git 之外则用当前目录。在那里运行 `openspec init --tools dsh`。对嵌套的 OpenSpec 项目，把它 `.agents/skills/` 目录的绝对路径加到 DSH 的 `customSkillDirs`。名字冲突时，Git 根下的 skills 仍然优先（[上游发现规则](https://github.com/deepseek-ai/deepseek-harness/tree/master/packages/skill/skill-filesystem)）。
- **旧副本**：2.0 之前留下的 `.dsh/skills/` 副本会优先于 `.agents/skills/`。`openspec update` 会移除未改动过的，并报告你改过的。

### Devin Desktop（原 Windsurf）

- **两个智能体**：Devin Desktop 和 Devin Local 都运行共享 skills。OpenSpec 在 2.0 之前写入 `.devin/workflows/` 的工作流会在 update 时移除。
- **改名**：`--tools windsurf` 仍会解析为 `devin`。在旧版 `.windsurf/` 文件夹里存有 OpenSpec 文件的项目，会在下一次 `openspec update` 时收到迁移提议。

### GitHub Copilot

- **Skills**：Copilot 加载 `.agents/skills/openspec-*/SKILL.md`。以 `/openspec-<skill>` 调用。在 CLI 里，如果 skill 文件还在却消失了，运行 `/skills reload`，再用 `/skills info openspec-propose` 确认已发现。在 IDE 里就重启。
- **旧提示词文件**：OpenSpec 在 2.0 之前写入的 `.github/prompts/opsx-*.prompt.md` 会在 update 时移除。

### GSD

- **项目 skills**：GSD 从 [`.agents/skills/`](https://github.com/open-gsd/gsd-pi/blob/main/docs/user-docs/skills.md) 读取 OpenSpec 工作流。
- **调用**：让 GSD 使用 `openspec-<workflow>` skill。GSD 也可以通过它的 skill 发现设置选中匹配的 skill。
- **不写 subagent 文件**：[`.gsd/agents/`](https://github.com/open-gsd/gsd-pi/blob/main/docs/user-docs/subagents.md) 存放 GSD 的 subagent 定义。OpenSpec 不会往那里写工作流 skills。

### Hermes Agent

OpenSpec 把每个 skill 链接进项目的 `.hermes/skills/` 文件夹。Hermes v2026.6.5 及以后在你信任该仓库后才会加载这个文件夹：在项目里运行 `hermes skills trust`。在信任之前，Hermes 会提示它发现了项目 skills 但没有加载。旧版本请改为把项目的 `.hermes/skills/` 文件夹加入 `~/.hermes/config.yaml` 的 `skills.external_dirs`。init 会在安装后打印这条提醒。

### MiniMax Code

项目内安装使用 `.minimax/skills/`。全局安装使用 `~/.minimax/skills/`。

### Warp

- **OpenSpec 声明什么**：`.warp/` 里不做任何事。不会创建或编辑 Warp 设置和 `WARP.md`。

<a id="other--universal-shared-agents-skills"></a>
### Other / Universal（共享 `.agents` skills）

- **适用场景**：任何读取共享 `.agents/skills/` 文件夹的工具，包括矩阵里没有对应行的工具。当你的助手未被列出时，就选这一项。init 选择器的搜索框可以用 `universal`、`other`、`generic`、`custom`、`proprietary`、`unlisted`、`unsupported`、`vendor-neutral` 或 `agents.md` 找到它。
- **与其他工具并存**：所有工具读的都是这一棵 skill 树。`.openspec-target` 列出项目里配置了哪些工具。要移除某个工具，删掉它的文件夹（没有自己文件夹的工具，则删掉它在 `.openspec-target` 里的那一行）。
- **自定义 skills**：起一个与 OpenSpec 内置 skills 不同的名字。update 会用当前运行 CLI 版本对应的指令替换内置 skill，而单独命名的 skill 不受影响。
- **`AGENTS.md`**：不会创建或编辑。目标是 `.agents/` 文件夹，不是那个文件。
