# CLI 参考

OpenSpec CLI（`openspec`）提供用于项目设置、校验、状态检查与管理的终端命令。这些命令与[命令](commands.md)里记录的 AI 斜杠命令（如 `/opsx:propose`）互补。

## 总览

| 类别 | 命令 | 用途 |
|----------|----------|---------|
| **设置** | `init`、`update` | 在项目里初始化与更新 OpenSpec |
| **Stores（独立 OpenSpec repo）** | `store setup`、`store register`、`store unregister`、`store remove`、`store list`、`store doctor` | 管理 store —— 你已注册的独立 OpenSpec repo |
| **健康** | `doctor` | 报告解析出的根的关系健康状况 |
| **工作上下文** | `context` | 汇总工作集（根 + 被引用 store） |
| **个人 worksets** | `workset create`、`workset list`、`workset open`、`workset remove` | 在你的工具里保存并打开个人的本地工作视图 |
| **浏览** | `list`、`view`、`show` | 探索 change 与 spec |
| **校验** | `validate` | 检查 change 与 spec 的问题 |
| **生命周期** | `archive` | 收尾已完成的 change |
| **工作流** | `new change`、`status`、`instructions`、`templates`、`schemas` | 产物驱动的工作流支持 |
| **Schemas** | `schema init`、`schema fork`、`schema validate`、`schema which` | 创建与管理自定义工作流 |
| **配置** | `config` | 查看与修改设置 |
| **实用** | `feedback`、`completion` | 反馈与 shell 集成 |

---

## 人类命令 vs Agent 命令

多数 CLI 命令是为终端里的**人类使用**而设计的。有些命令也通过 JSON 输出支持 **agent/脚本使用**。

### 仅人类命令

这些命令是交互式的，为终端使用而设计：

| 命令 | 用途 |
|---------|---------|
| `openspec init` | 初始化项目（交互提示） |
| `openspec view` | 交互式仪表盘 |
| `openspec workset open <name>` | 打开已保存的 workset（编辑器窗口或终端 agent 会话） |
| `openspec config edit` | 在编辑器里打开配置 |
| `openspec feedback` | 通过 GitHub 提交反馈 |
| `openspec completion install` | 安装 shell 补全 |

### Agent 兼容命令

这些命令支持 `--json` 输出，供 AI agent 与脚本以程序化方式使用：

| 命令 | 人类使用 | Agent 使用 |
|---------|-----------|-----------|
| `openspec list` | 浏览 change/spec | `--json` 拿结构化数据 |
| `openspec show <item>` | 读内容 | `--json` 供解析 |
| `openspec validate` | 检查问题 | `--all --json` 批量校验 |
| `openspec status` | 看产物进度 | `--json` 拿结构化状态 |
| `openspec instructions` | 取下一步 | `--json` 拿 agent 指令 |
| `openspec templates` | 找模板路径 | `--json` 供路径解析 |
| `openspec schemas` | 列出可用 schema | `--json` 供 schema 发现；`--store <id>` 选择已注册的根 |
| `openspec store setup <id>` | 创建并注册本地 store | `--json` 配显式输入，输出结构化设置结果 |
| `openspec store register <path>` | 注册已有 store | `--json` 输出结构化注册结果 |
| `openspec store unregister <id>` | 忘掉一个本地 store 注册 | `--json` 输出结构化清理结果 |
| `openspec store remove <id>` | 删除已注册的本地 store 文件夹 | `--yes --json` 非交互删除 |
| `openspec store list` | 浏览已注册 store | `--json` 拿结构化注册信息 |
| `openspec store doctor` | 检查本地 store 设置 | `--json` 拿结构化诊断 |
| `openspec new change <id>` | 创建 repo 本地的 change 骨架 | `--json`，另可用 `--store <id>` 把已注册 store 作为 OpenSpec 根 |
| `openspec workset create [name]` | 组合个人工作视图 | `--member <path> --json` 非交互组合 |
| `openspec workset list` | 浏览已保存 workset | `--json` 拿结构化视图 |
| `openspec workset remove <name>` | 删除已保存视图 | `--yes --json` 非交互移除 |

---

## 全局选项

这些选项适用于所有命令：

| 选项 | 说明 |
|--------|-------------|
| `--version`、`-V` | 显示版本号 |
| `--no-color` | 禁用彩色输出 |
| `--help`、`-h` | 显示命令帮助 |

---

## 设置命令

### `openspec init`

在项目里初始化 OpenSpec。创建文件夹结构并配置 AI 工具集成。

默认行为使用全局配置默认值：配置档 `core`，投递方式 `both`，工作流 `propose, explore, apply, update, sync, archive`。

```
openspec init [path] [options]
```

用 `--language <language>` 给新项目的 `openspec/config.yaml` 加一条语言指令。对已有项目，请改配置的 `context` 字段，这样 OpenSpec 永远不会覆盖项目特有的指导。

**参数：**

| 参数 | 必填 | 说明 |
|----------|----------|-------------|
| `path` | 否 | 目标目录（默认：当前目录） |

**选项：**

| 选项 | 说明 |
|--------|-------------|
| `--tools <list>` | 非交互配置 AI 工具。用 `all`、`none` 或逗号分隔列表 |
| `--language <language>` | 创建新配置时，用该语言写产物 |
| `--force` | 不提示，自动清理旧版文件 |
| `--profile <profile>` | 为本次 init 覆盖全局配置档（`core` 或 `custom`） |
| `--no-animation` | 显示静态欢迎屏而非动画 |
| `--copilot-cloud` | 不提示，直接设置 GitHub Copilot [云编码 agent 文件](supported-tools.md#github-copilot-cloud-coding-agent) |
| `--no-copilot-cloud` | 不提示，跳过 GitHub Copilot 云编码 agent 文件 |

`--profile custom` 使用全局配置里当前选中的工作流（`openspec config profile`）。

当设置了 `OPENSPEC_NO_ANIMATION` 环境变量（任意值，包括空）、`NO_COLOR` 设为非空值，或启用了系统减弱动效偏好（macOS 减弱动效、GNOME 关闭动画）时，欢迎动画也会被跳过。

**受支持的工具 ID（`--tools`）** —— 也接受 `windsurf`，作为 `devin` 的别名：`amazon-q`、`antigravity`、`auggie`、`bob`、`claude`、`cline`、`command-code`、`codeartsagent`、`codex`、`devin`、`forgecode`、`codebuddy`、`continue`、`costrict`、`crush`、`cursor`、`factory`、`gemini`、`github-copilot`、`hermes`、`iflow`、`junie`、`kilocode`、`kimi`、`kiro`、`lingma`、`minimax-code`、`vibe`、`oh-my-pi`、`opencode`、`pi`、`codeassistant`、`qoder`、`qwen`、`rovodev`、`roocode`、`trae`、`zed`、`zcode`、`agents`

> 此列表对应 `src/core/config.ts` 里的 `AI_TOOLS`。各工具的技能与命令路径见[受支持的工具](supported-tools.md)。

**示例：**

```bash
# 交互式初始化
openspec init

# 在指定目录初始化
openspec init ./my-project

# 非交互：为 Claude 与 Cursor 配置
openspec init --tools claude,cursor

# 非交互：配置全局 MiniMax Code 技能
openspec init --tools minimax-code

# 为所有受支持工具配置
openspec init --tools all

# 本次运行覆盖配置档
openspec init --profile core

# 跳过提示并自动清理旧版文件
openspec init --force
```

**它创建什么：**

```
openspec/
├── specs/              # 你的规格（真相来源）
├── changes/            # 提议的 change
└── config.yaml         # 项目配置

.claude/skills/         # Claude Code 技能（若选中 claude）
.cursor/skills/         # Cursor 技能（若选中 cursor）
.cursor/commands/       # Cursor OPSX 命令（若投递含 commands）
.agents/skills/         # 供兼容 AGENTS.md 工具使用的共享技能（若选中 agents）
...（其他工具配置）
```

---

### `openspec update`

升级 CLI 后更新 OpenSpec 的指令文件。用你当前的全局配置档、选中的工作流与投递方式，重新生成 AI 工具配置文件。

```
openspec update [path] [options]
```

**参数：**

| 参数 | 必填 | 说明 |
|----------|----------|-------------|
| `path` | 否 | 目标目录（默认：当前目录） |

**选项：**

| 选项 | 说明 |
|--------|-------------|
| `--force` | 即使文件已最新也强制更新 |
| `--dry-run` | 报告更新会改什么，不写任何东西 |
| `--json` | 配合 `--dry-run`，以 JSON 打印计划中的改动 |

**示例：**

```bash
# npm 升级后更新指令文件
npm install -g @fission-ai/openspec@latest
openspec update
```

**预览一次更新：**

`--dry-run` 报告更新会添加、改变或删除的文件，且不写任何东西。路径相对项目；项目之外的文件（你主目录里的技能）以 `~/` 前缀显示。

```bash
openspec update --dry-run --json
```

```json
{
  "changes": [
    { "path": ".claude/skills/openspec-explore/SKILL.md", "action": "update", "tool": "claude" },
    { "path": "~/.minimax/skills/openspec-propose/SKILL.md", "action": "add", "tool": "minimax-code" }
  ],
  "notes": [],
  "failures": []
}
```

这份计划就是非交互运行会做的事，并列出它会触碰的每个文件：从工具原目录迁出、为配置档之前安装的项目保存全局配置、Copilot 云 agent 文件，以及带 `--force` 时的旧版产物清理。属于 OpenSpec 本身而非某一个工具的文件，其 `tool` 为 `"openspec"`。`notes` 标出终端用户会被询问的步骤，每个带稳定的 `code`：`legacy-tool-directories`（一项列为已完成的迁移）与 `legacy-artifacts`（不带 `--force` 时更新会留置不管的旧布局文件）。`failures` 列出真实更新会失败的工具，包括它做不了的写入（文件位置上是个目录、无写权限）；对该工具，计划停在更新会停的地方，而一个坏掉的工具不会让你损失计划其余部分。普通刷新时两者都为空。完整参考见 [openspec.dev/docs/cli](https://openspec.dev/docs/cli)。

`--dry-run --json` 失败时仍只打印一份 JSON 文档 —— 空计划加一个 `status` 数组 —— 并以非零退出。

先升级包。指令文件由已安装的 CLI 生成，所以对着陈旧的安装运行 `openspec update`，会报告一切最新，却不加上新版本才带的工作流。

为了让它可见，`openspec update` 会问 npm registry 是否发布了更新的 CLI。当你落后时，它提议升级：

```text
A newer OpenSpec CLI is available (v1.6.0 → v1.7.0).
  Running from: /usr/local/lib/node_modules/@fission-ai/openspec
? Upgrade to v1.7.0 now? (Y/n)
```

答 yes，它就运行 `npm install -g @fission-ai/openspec@latest`，再用新 CLI 重跑更新，让新工作流在同一条命令里落地。它通过向已安装的二进制询问版本号来确认升级，而不信任 npm 的退出码；所以若 `PATH` 上更靠前的另一个安装仍在应答，它会告诉你，而不是宣称成功。答 no，它打印命令并用你现有的 CLI 更新。Ctrl-C 会停止该命令。

该提议只在交互式终端出现，且只在 npm 拥有该安装时出现 —— 那是 `npm install -g` 真正能修的唯一情形。其他情形改为给出与安装方式匹配的命令：

| OpenSpec 如何安装 | 你得到什么 |
|---------------------------|--------------|
| 全局 npm 安装 | 提示，并替你运行升级 —— 在交互式终端里；管道输出得到的则是打印出来的命令 |
| 全局 pnpm、bun、yarn 或 volta 安装 | 该管理器自己的命令：`pnpm add -g …@latest`、`bun add -g …@latest`、`yarn global add …@latest` 或 `volta install …@latest` |
| 作为项目的依赖 | 一条提示，让你更新该依赖，因为它的包管理器拥有 lockfile |
| 一个 `npx` / `dlx` 缓存 | `npx @fission-ai/openspec@latest update` —— 那条命令本身就是更新，所以没有第二步 |
| 一个 git 克隆 | 什么都不给 —— 你的版本就是该分支说了算的 |

无论何时打印什么，都会点名运行中的 CLI 是从哪个目录加载的 —— 这正是你升级了、却仍有个陈旧 shim 占着 `PATH` 时该查的东西。

当 npm 导出 `npm_config_registry` 时它问该 registry，否则问 `https://registry.npmjs.org`。不读 `.npmrc`：让文件内容决定外发请求去哪，是值得避开的流程，而且项目的 `.npmrc` 会随仓库旅行。在私有镜像上，请导出 `npm_config_registry` —— 或设 `OPENSPEC_NO_UPDATE_CHECK` 完全跳过检查。当 `CI` 被设为除显式关值（`false`、`0`、`no`、`off` 或空）之外的任何值、在 `NODE_ENV=test` 下、以及凡设置了 `OPENSPEC_NO_UPDATE_CHECK`（任意值）、`DO_NOT_TRACK=1` 或 `OPENSPEC_TELEMETRY=0` 时，检查被跳过。它在更新之前运行，最多能把更新推迟 1.5 秒 —— 超过就放弃，即使网络在静默丢包，且在 registry 不可达时保持安静。

**「最新」如何判定：** 技能文件记录生成它的版本，于是 OpenSpec 把它与已安装的 CLI 比较。命令文件不带版本戳，所以对一个有命令但无技能的工具（投递 `commands`），OpenSpec 把文件内容与它现在会生成的内容比较 —— 对这些文件的编辑算作漂移并被覆盖。投递 `skills` 或 `both` 时，只检查记录的版本，因此版本仍匹配的手改文件会被放过；用 `--force` 重写它。两种情况下，生成的文件都归 OpenSpec 所有 —— 把你自己的指令放在别处。

---

## Stores（独立 OpenSpec repo）

> **Beta。** Stores 及建于其上的功能（references、工作上下文、worksets）都是新的；命令名、参数、文件格式与 JSON 输出在版本之间可能变形。问题先行的走查见 [stores 指南](stores-beta/user-guide.md)。

store 是一个你已在本机注册的独立 OpenSpec repo —— 例如一个规划 repo 或一个契约 repo。注册 store 后，常规命令（`list`、`show`、`status`、`validate`、`new change`、`archive`……）就能从任何地方通过 `--store <id>` 在其中起作用。

### `openspec store setup`

创建并注册一个本地 store。在终端里不带参数时，OpenSpec 引导用户完成设置。Agent 与脚本应传显式输入并使用 `--json`。

```bash
openspec store setup [id] [options]
```

**选项：**

| 选项 | 说明 |
|--------|-------------|
| `--path <path>` | store 应住的文件夹（例如 `~/openspec/<id>`） |
| `--remote <url>` | 在新 store 的 `store.yaml` 里记录规范远端 |
| `--init-git` | 初始化一个 Git 仓库并做首次提交（默认） |
| `--no-init-git` | 跳过一切 Git 动作：不 init、不做首次提交 |
| `--json` | 输出 JSON |

非交互运行（`--json`、脚本、agent）必须同时传 store id 与 `--path`。在交互式终端里，setup 会提示位置，并给出一个在可见的、用户自有位置的、可编辑的默认建议（例如 `~/openspec/<id>`）；它从不默认到 OpenSpec 管理的资料目录。

示例：

```bash
openspec store setup
openspec store setup team-context
openspec store setup team-context --path ~/openspec/team-context --no-init-git
openspec store setup team-context --path ~/openspec/team-context --no-init-git --json
```

### `openspec store register`

注册一个已有的本地 store 文件夹。stores beta 期间，根可以在任何 change 存在之前、specs 被应用之前、或 change 被归档之前就注册；此时 `openspec/changes/`、`openspec/specs/`、`openspec/changes/archive/` 可以缺席，直到常规命令创建它们。一个声明了 `store: <id>` 的纯配置 repo 仍是另一个 store 的指针，除非移除该指针，否则不会被注册为 store 根。

```bash
openspec store register [path] [options]
```

**选项：**

| 选项 | 说明 |
|--------|-------------|
| `--id <id>` | store id；默认取 store 元数据或文件夹名 |
| `--yes` | 确认为健康的 OpenSpec 根创建 store 身份元数据 |
| `--json` | 输出 JSON |

### `openspec store unregister`

忘掉一个本地 store 注册，而不删除文件。

```bash
openspec store unregister <id> [--json]
```

当某 store 被移动、被克隆到别处、或不应再在本机由 OpenSpec 显示时，用它。

### `openspec store remove`

忘掉一个本地 store 注册并删除其本地文件夹。

```bash
openspec store remove <id> [--yes] [--json]
```

`remove` 在交互式终端里会先显示确切文件夹再删除。Agent、脚本与 JSON 调用方必须传 `--yes` 确认删除。OpenSpec 拒绝删除不含匹配 store 元数据的文件夹。

### `openspec store list`

列出本机已注册的 store。

```bash
openspec store list [--json]
openspec store ls [--json]
```

### `openspec store doctor`

检查本地 store 的注册、元数据与 Git 存在性。

```bash
openspec store doctor [id] [--json]
```

doctor 只作诊断；它报告缺失的根、元数据不匹配与无效的本地注册状态，而不修改 store。

### 从项目引用 store

项目 repo 可以在 `openspec/config.yaml` 里声明它的工作借用哪些 store：

```yaml
schema: spec-driven
references:
  - team-context
```

此后该 repo 里 `openspec instructions` 的输出（按产物与 `apply` 两个接口面、JSON 与人类模式）会带上每个被引用 store 的 specs 索引 —— spec id、取自各 spec 的 Purpose 段的一行摘要，以及取用命令（`openspec show <spec-id> --type spec --store <id>`）。索引每次运行都从已注册的检出实时构建；spec 内容从不被复制进输出。

references 是只读上下文。它们从不改变命令在哪里起作用：工作留在 repo 自己的根里，向被引用 store 写入仍是显式的 `--store` 动作。无法解析的 reference（例如本机未注册的 store）在索引里降级为带确切修法的警告，指令仍照常生成。`openspec doctor` 在一处报告 reference 健康。

### 记录 store 从哪克隆

store 可以把规范的克隆来源记录进它提交的身份文件，这样上手永不死在「请注册该 store」这一句：

```bash
openspec store setup team-context --path ~/openspec/team-context \
  --remote git@github.com:acme/team-context.git
```

远端落进首次提交里的 `.openspec-store/store.yaml`，于是每个克隆一出生就知道。对已有 store，手改 `store.yaml` 并提交。`store doctor` 显示记录的远端（以及该检出的实际 Git origin）；setup/register 的共享指导会点名它；register 会把该检出的 origin 记进机器本地注册表。

reference 声明也可以携带克隆源，于是还没有该 store 的队友会得到完整、可粘贴的修法（`git clone <remote> <path> && openspec store register <path> --id <id>`）：

```yaml
references:
  - { id: team-context, remote: "git@github.com:acme/team-context.git" }
```

记录远端不是同步：OpenSpec 从不自行克隆、拉取或推送。

### 声明一个默认 store

规划完全外部化的 repo —— 没有本地 `openspec/specs/` 或 `openspec/changes/` —— 可以一次性声明它的 store，而不必每条命令都传 `--store`：

```yaml
# openspec/config.yaml（openspec/ 下唯一的文件）
store: team-context
```

此后常规命令自动解析到所声明的 store；根横幅与 JSON `root` 块报告 `source: "declared"` 及 store id，而打印的提示仍带 `--store <id>`。该声明是兜底，绝不是覆盖：显式 `--store` 永远胜出，而带真实规划文件夹的目录忽略该指针（并报警告）。要把指针 repo 转成本地 OpenSpec 根，移除 `store:` 行并运行 `openspec init` —— 声明在场时 init 拒绝搭建骨架。

机器级变体一次覆盖所有 repo：`openspec config set defaultStore <id>`（见配置一节）。它只在 `--store`、本地根、项目指针全都解析失败之后才被查询；此时根横幅与 JSON `root` 块报告 `source: "global_default"`。

## Doctor（关系健康）

一个只读问题，一处回答：OpenSpec 根健康吗，它引用的 store 在本机可用吗？

```bash
openspec doctor [--store <id>] [--json]
```

报告分三块：根健康、store 元数据健康（含记录的远端与检出的 origin 不一致时的提示，以及 store 检出落后于上次抓取的 upstream 跟踪 ref 时的提示）、reference 健康（与 instructions 显示的同一批诊断，未解析 reference 带克隆修法）。任何严重级的健康发现都退出 0 —— agent 读 `status` 数组；只有命令失败（无根、未知 store）才退出 1。doctor 从不克隆、同步或修复。要拿汇总出的集合本身而非其健康，用 `openspec context`。

## 工作上下文（汇总的集合）

这份工作通过 OpenSpec 声明所关联的一切，汇总成一个工作集：OpenSpec 根及它引用的 store。

```bash
openspec context [--store <id>] [--json] [--code-workspace <path> [--force]]
```

JSON 简报可供 agent 消费（每个可用的被引用 store 带它的取用配方；未解析成员带与 instructions、doctor 相同的修法）。`--code-workspace` 还会写出一个含根与可用被引用 store（`ref:<id>` 文件夹）的 VS Code workspace 文件 —— 这是该命令唯一的写入，文件已存在时不给 `--force` 就拒绝。不可用成员被如实报告，从不猜测。

「工作上下文」是汇总出的集合；`openspec/config.yaml` 里的 `context:` 字段是注入指令的项目背景 —— 两件不同的事。`openspec doctor` 回答该集合是否健康；`openspec context` 回答该集合是什么。

## 个人 worksets

> **Beta。** Worksets 属于新的 beta 接口面；命令、参数与文件格式在版本之间可能变形。走查见 [stores 指南](stores-beta/user-guide.md#worksets-reopen-the-folders-you-work-on-together)。

workset 是你一起工作的那些文件夹的个人、具名视图 —— 一个规划根加你所选的其余内容 —— 存在你的机器上，按名称在你的工具里重新打开。它纯本地：从不提交、从不共享、从不从声明推导，而移除一个从不触碰成员文件夹。

```bash
openspec workset create [name] [--member <path> | --member <name>=<path>]... [--tool <id>] [--json]
openspec workset list [--json]
openspec workset open <name> [--tool <id>]
openspec workset remove <name> [--yes] [--json]
```

`create` 跑一段简短的引导流程（或用 `--member` 参数非交互地组合；第一个成员是主成员 —— 会话从那里开始）。`open` 启动所选工具：编辑器（VS Code、Cursor）打开一个含全部成员的窗口并返回；CLI agent（Claude Code、codex）接管当前终端，作为一个挂载了全部成员、不预填提示的会话，退出时结束。打开时缺失的成员文件夹被跳过并附注；其余照常打开。保存的工具偏好可在每次 open 时用 `--tool` 覆盖。

支持新工具是配置而非代码。每个工具属于两种启动方式之一 —— `workspace-file`（用生成的 `.code-workspace` 启动）或 `attach-dirs`（每成员一个附加参数）—— 而全局 `config.json` 里的 `openers` 键（用 `openspec config edit` 打开它）可按字段添加工具或调整内置项：

```json
{
  "openers": {
    "zed": { "style": "workspace-file" },
    "claude": { "attach_flag": "--dir" }
  }
}
```

全部 workset 状态住在全局数据目录的 `worksets/` 文件夹下（保存的视图加生成的 `<name>.code-workspace` 文件，每次 open 都重生成）；删掉该文件夹即移除一切痕迹。

---

## 浏览命令

### `openspec list`

列出项目里的 change 或 spec。

```
openspec list [options]
```

**选项：**

| 选项 | 说明 |
|--------|-------------|
| `--specs` | 列出 spec 而非 change |
| `--changes` | 列出 change（默认） |
| `--sort <order>` | 按 `recent`（默认）或 `name` 排序 |
| `--json` | 以 JSON 输出 |

**示例：**

```bash
# 列出所有进行中的 change
openspec list

# 列出所有 spec
openspec list --specs

# 供脚本的 JSON 输出
openspec list --json
```

**输出（文本）：**

```
Changes:
  add-dark-mode     No tasks      just now
```

---

### `openspec view`

显示用于探索 spec 与 change 的交互式仪表盘。

```
openspec view
```

打开一个基于终端的界面，用来浏览项目的规格与 change。

---

### `openspec show`

显示一个 change 或 spec 的详情。

```
openspec show [item-name] [options]
```

**参数：**

| 参数 | 必填 | 说明 |
|----------|----------|-------------|
| `item-name` | 否 | change 或 spec 的名称（省略则提示） |

**选项：**

| 选项 | 说明 |
|--------|-------------|
| `--type <type>` | 指定类型：`change` 或 `spec`（无歧义时自动检测） |
| `--json` | 以 JSON 输出 |
| `--no-interactive` | 禁用提示 |

**change 专用选项：**

| 选项 | 说明 |
|--------|-------------|
| `--deltas-only` | 只显示 delta specs（JSON 模式） |

**spec 专用选项：**

| 选项 | 说明 |
|--------|-------------|
| `--requirements` | 只显示需求，排除场景（JSON 模式） |
| `--no-scenarios` | 排除场景内容（JSON 模式） |
| `-r, --requirement <id>` | 按从 1 开始的序号显示指定需求（JSON 模式） |

**示例：**

```bash
# 交互式选择
openspec show

# 显示指定 change
openspec show add-dark-mode

# 显示指定 spec
openspec show auth --type spec

# 供解析的 JSON 输出
openspec show add-dark-mode --json
```

---

## 校验命令

### `openspec validate`

校验 change 与 spec 的结构问题，并把一个 change 的 MODIFIED 需求对照它们将替换的主 specs 检查。

```
openspec validate [item-name] [options]
```

spec delta 为零的 change 校验失败，除非它的 `.openspec.yaml` 声明了 `skip_specs: true`（用于纯重构、工具或文档工作 —— 见[配方 5](examples.md#recipe-5-a-refactor-with-no-behavior-change)）。

**参数：**

| 参数 | 必填 | 说明 |
|----------|----------|-------------|
| `item-name` | 否 | 要校验的具体条目（省略则提示） |

**选项：**

| 选项 | 说明 |
|--------|-------------|
| `--all` | 校验全部 change 与 spec |
| `--changes` | 校验全部 change |
| `--specs` | 校验全部 spec |
| `--archived` | 校验已归档 change 的所有任务是否完成（供提交前 lint） |
| `--type <type>` | 名称有歧义时指定类型：`change` 或 `spec` |
| `--strict` | 启用严格校验模式 |
| `--json` | 以 JSON 输出 |
| `--concurrency <n>` | 最大并行校验数（默认 6，或环境变量 `OPENSPEC_CONCURRENCY`） |
| `--no-interactive` | 禁用提示 |

`--archived` 是它自己的范围：它不校验 spec deltas（归档时已应用），而是核对 `changes/archive/` 下每个 change 的 `tasks.md` 复选框是否全部勾选，有任何未勾选即非零退出。这能抓住带着未完成工作归档的 change —— 在提交前钩子里很好用。

**示例：**

```bash
# 交互式校验
openspec validate

# 校验指定 change
openspec validate add-dark-mode

# 校验全部 change
openspec validate --changes

# 校验一切并输出 JSON（供 CI/脚本）
openspec validate --all --json

# 严格校验并提高并行度
openspec validate --all --strict --concurrency 12

# 若有已归档 change 仍有未勾选任务则失败
openspec validate --archived
```

**输出（文本）：**

```
Validating add-dark-mode...
  ✓ proposal.md valid
  ✓ specs/ui/spec.md valid
  ⚠ design.md: missing "Technical Approach" section

1 warning found
```

**输出（JSON）：**

```json
{
  "version": "1.0.0",
  "results": {
    "changes": [
      {
        "name": "add-dark-mode",
        "valid": true,
        "warnings": ["design.md: missing 'Technical Approach' section"]
      }
    ]
  },
  "summary": {
    "total": 1,
    "valid": 1,
    "invalid": 0
  }
}
```

---

## 生命周期命令

### `openspec archive`

归档一个已完成的 change，并把 delta specs 合并进主 specs。

```
openspec archive [change-name] [options]
```

**参数：**

| 参数 | 必填 | 说明 |
|----------|----------|-------------|
| `change-name` | 否 | 要归档的 change（省略则提示；没有东西能应答提示时为必填） |

**选项：**

| 选项 | 说明 |
|--------|-------------|
| `-y, --yes` | 跳过确认提示。没有东西能应答它们时必填 —— AI agent、CI 任务，或任何 stdin 已关闭的运行 |
| `--skip-specs` | 为本次归档跳过 spec 更新。永久没有 spec deltas 的 change 应改为在其 `.openspec.yaml` 里声明 `skip_specs: true` —— 这样它不带参数也能归档 |
| `--no-validate` | 跳过校验（需确认）。同时禁用 capability 退役 —— 没有校验器的裁决，什么都不退役 |

**示例：**

```bash
# 交互式归档（问哪个 change，再确认）
openspec archive

# 归档指定 change
openspec archive add-dark-mode

# 不带提示归档（agent、CI、脚本）
openspec archive add-dark-mode --yes

# 归档一个不影响 specs 的工具类 change
openspec archive update-ci-config --skip-specs
```

**退役一个 capability：** 把退役标记加进 change 元数据：

```yaml
# openspec/changes/retire-legacy/.openspec.yaml
schema: spec-driven
retire_capabilities: true
```

然后正常归档该 change：

```bash
openspec archive retire-legacy --yes
```

**保留你自己的元数据：** 以小写 `x-` 开头的顶层键归你所有。OpenSpec 从不读取、写入或报告它，所以带着工具特有数据的 change 上，`openspec validate --strict` 仍为绿色：

```yaml
# openspec/changes/add-dark-mode/.openspec.yaml
schema: spec-driven
x-tracker: SB-5497
x-jiraKey: ABC-1
```

前缀之后的名字由你取，大小写拼写随意，只要非空且不含空白。两个限制：前缀本身须小写，所以 `X-Tracker` 仍会被报告；扩展只在顶层 —— `initiative:` 里的键无论叫什么都被拒绝。任何其他无法识别的顶层键仍会被报告为无效果。

当 change 移除了某 capability 的最后一条需求时，OpenSpec 删除其现役 `spec.md`。同一 change 中其他 capability 的 delta 仍会更新各自的主 specs。没有该标记时，archive 在改动任何文件之前停下，并提示你加上它。

**它做什么：**

1. 校验该 change（除非 `--no-validate`）
2. 提示确认（除非 `--yes`）
3. 在改动任何主 spec 之前先占住归档目的地
4. 校验并合并现役 delta specs 进 `openspec/specs/` —— 某 capability 若其最后一条需求被该 change 移除则退役、其 spec 文件被删除，但这只在 change 的 `.openspec.yaml` 于 `schema:` 旁边声明了 `retire_capabilities: true` 时才发生
5. 把 change 文件夹移到 `openspec/changes/archive/YYYY-MM-DD-<name>/`
6. 若在拿到完整归档之前 spec 变更或最终移动失败，则恢复 specs，并把 change 留在或送回其现役路径
7. 若校验过的后备副本完成、但暂存源清理失败，则保留完整归档与已提交的 spec 状态以供恢复

**没有终端时：** AI agent、CI 任务或任何 stdin 已关闭的运行无法应答第 2 步，于是 archive 在触碰任何东西之前停下，退出 1，并点名要重跑的命令 —— `openspec archive <name> --yes`，带着你传过的其他参数。提前传 `--yes`（及 change 名）可省去这趟往返。

---

## 工作流命令

这些命令支持产物驱动的 OPSX 工作流。它们对查进度的人与判定下一步的 agent 都有用。

### `openspec new change`

在解析出的 OpenSpec 根里创建 change 目录及可选的入库元数据。

```bash
openspec new change <name> [options]
```

change 名必须用小写 kebab-case：小写字母、数字与单个连字符。不能含空格、下划线、大写字母、连续连字符或首尾连字符。允许以数字开头，于是你可以给名字加前缀来排序或分层，例如 `100-add-feature` 或 `00001-add-auth`。

**选项：**

| 选项 | 说明 |
|--------|-------------|
| `--description <text>` | 加到 `README.md` 的描述 |
| `--goal <text>` | 可选的目标元数据，随该 change 存储 |
| `--schema <name>` | 要用的工作流 schema |
| `--store <id>` | 作为 OpenSpec 根的 store id（store 是你已注册的独立 OpenSpec repo） |
| `--json` | 输出 JSON |

示例：

```bash
openspec new change add-billing-api
openspec new change add-billing-api --store team-context --json
```

### `openspec status`

显示一个 change 的产物完成状态。

```
openspec status [options]
```

**选项：**

| 选项 | 说明 |
|--------|-------------|
| `--change <id>` | change 名（省略则提示） |
| `--schema <name>` | 覆盖 schema（从 change 的配置自动检测） |
| `--json` | 以 JSON 输出 |

**示例：**

```bash
# 交互式状态检查
openspec status

# 指定 change 的状态
openspec status --change add-dark-mode

# 供 agent 使用的 JSON
openspec status --change add-dark-mode --json
```

**输出（文本）：**

```
Change: add-dark-mode
Schema: spec-driven
Progress: 2/4 artifacts complete

[x] proposal
[x] specs
[ ] design
[-] tasks (blocked by: design)
```

声明了 `skip_specs: true` 的 change，其 specs 阶段显示为 `[~] specs (skipped: change declares skip_specs)`，且不计入进度。

**输出（JSON）：**

```json
{
  "changeName": "add-dark-mode",
  "schemaName": "spec-driven",
  "isPlanningComplete": false,
  "isComplete": false,
  "applyRequires": ["tasks"],
  "artifacts": [
    {"id": "proposal", "outputPath": "proposal.md", "status": "done", "requires": []},
    {"id": "specs", "outputPath": "specs/**/*.md", "status": "done", "requires": ["proposal"]},
    {"id": "design", "outputPath": "design.md", "status": "ready", "requires": ["proposal"]},
    {"id": "tasks", "outputPath": "tasks.md", "status": "blocked", "requires": ["specs", "design"], "missingDeps": ["design"]}
  ]
}
```

`isPlanningComplete` 报告每个未被跳过的规划产物是否存在；被跳过的产物视为已满足而无需创建。它不报告实施任务是否完成。`isComplete` 保留为同值的兼容别名。

产物按依赖顺序列出 —— 依赖永远不会出现在需要它的东西之后 —— 而同一时刻变为就绪的产物（spec-driven 的 `specs` 与 `design` 都只需 `proposal`）保持 schema 声明的顺序，而非字母序。因此第一个 `ready` 条目就是下一步该写的产物。

---

### `openspec instructions`

取得用于创建产物或应用任务的丰富指令。AI agent 用它理解下一步该创建什么。

```
openspec instructions [artifact] [options]
```

**参数：**

| 参数 | 必填 | 说明 |
|----------|----------|-------------|
| `artifact` | 否 | 产物 ID，或工作流输入接口面：`apply` 或 `archive` |

**选项：**

| 选项 | 说明 |
|--------|-------------|
| `--change <id>` | change 名（非交互模式下必填） |
| `--schema <name>` | 覆盖 schema |
| `--json` | 以 JSON 输出 |

**特殊情形：** 用 `apply` 取任务实施指令。用 `archive` 为一个有效 change 取当前的、只读的归档输入（`context` 与 `operationGuidance`）；它不归档、不修改任何东西。

**示例：**

```bash
# 取下一个产物的指令
openspec instructions --change add-dark-mode

# 取指定产物的指令
openspec instructions design --change add-dark-mode

# 取 apply/实施指令
openspec instructions apply --change add-dark-mode

# 不归档，只取当前归档操作的输入
openspec instructions archive --change add-dark-mode --json

# 供 agent 消费的 JSON
openspec instructions design --change add-dark-mode --json
```

**输出包含：**

- 该产物的模板内容
- 取自配置的项目上下文
- 取自依赖产物的内容
- 取自配置的按产物规则
- `apply`/`archive` 的当前项目上下文与匹配的操作指导

操作输入每次调用都从解析出的 repo 或选中的 store 读取。项目上下文是必需的提示级输入：agent 读取它并应用相关的项目事实、约定与约束。操作指导是可选的附加建议：agent 考虑每一条，但只遵循适用且与内置工作流兼容的条目。两个字段都与显式用户选择、CLI 控制的状态、内置指令与产物规则保持分开。冲突的上下文会被报告；冲突或不适用的指导不被遵循，并解释原因。这些是生成型 agent 的行为契约，而非可强制的 CLI 检查。`instructions archive` 只返回选中的 change、可选输入与根元数据；它不含静态归档工作流。

对因 `skip_specs: true` 被跳过的产物，输出仅为一条警告（JSON 追加 `skipped`/`warning` 字段）—— 该产物不得被创建。

---

### `openspec templates`

显示某 schema 中所有产物解析后的模板路径。

```
openspec templates [options]
```

**选项：**

| 选项 | 说明 |
|--------|-------------|
| `--schema <name>` | 要检查的 schema（默认 `spec-driven`） |
| `--json` | 以 JSON 输出 |

**示例：**

```bash
# 显示默认 schema 的模板路径
openspec templates

# 显示自定义 schema 的模板
openspec templates --schema my-workflow

# 供程序化使用的 JSON
openspec templates --json
```

**输出（文本）：**

```
Schema: spec-driven

Templates:
  proposal  → ~/.openspec/schemas/spec-driven/templates/proposal.md
  specs     → ~/.openspec/schemas/spec-driven/templates/specs.md
  design    → ~/.openspec/schemas/spec-driven/templates/design.md
  tasks     → ~/.openspec/schemas/spec-driven/templates/tasks.md
```

---

### `openspec schemas`

列出可用工作流 schema 及其描述与产物流。

```
openspec schemas [options]
```

**选项：**

| 选项 | 说明 |
|--------|-------------|
| `--json` | 以 JSON 输出 |
| `--store <id>` | 用已注册 store 作为 OpenSpec 根 |

**示例：**

```bash
openspec schemas
```

**输出：**

```
Available schemas:

  spec-driven (package)
    The default spec-driven development workflow
    Flow: proposal → specs → design → tasks

  my-custom (project)
    Custom workflow for this project
    Flow: research → proposal → tasks
```

---

<a id="schema-commands"></a>
## Schema 命令

用于创建与管理自定义工作流 schema 的命令。

### `openspec schema init`

创建一个新的项目本地 schema。

```
openspec schema init <name> [options]
```

**参数：**

| 参数 | 必填 | 说明 |
|----------|----------|-------------|
| `name` | 是 | schema 名（kebab-case） |

**选项：**

| 选项 | 说明 |
|--------|-------------|
| `--description <text>` | schema 描述 |
| `--artifacts <list>` | 逗号分隔的产物 ID（默认 `proposal,specs,design,tasks`） |
| `--default` | 设为项目默认 schema |
| `--no-default` | 不提示设为默认 |
| `--force` | 覆盖已有 schema |
| `--json` | 以 JSON 输出 |

**示例：**

```bash
# 交互式创建 schema
openspec schema init research-first

# 非交互，指定产物
openspec schema init rapid \
  --description "Rapid iteration workflow" \
  --artifacts "proposal,tasks" \
  --default
```

**它创建什么：**

```
openspec/schemas/<name>/
├── schema.yaml           # schema 定义
└── templates/
    ├── proposal.md       # 各产物的模板
    ├── specs.md
    ├── design.md
    └── tasks.md
```

---

### `openspec schema fork`

把一个已有 schema 复制到你的项目以定制。

```
openspec schema fork <source> [name] [options]
```

**参数：**

| 参数 | 必填 | 说明 |
|----------|----------|-------------|
| `source` | 是 | 要复制的 schema |
| `name` | 否 | 新 schema 名（默认 `<source>-custom`） |

**选项：**

| 选项 | 说明 |
|--------|-------------|
| `--force` | 覆盖已有目标 |
| `--json` | 以 JSON 输出 |

**示例：**

```bash
# 复刻内置 spec-driven schema
openspec schema fork spec-driven my-workflow
```

---

### `openspec schema validate`

校验 schema 的结构与模板。

```
openspec schema validate [name] [options]
```

**参数：**

| 参数 | 必填 | 说明 |
|----------|----------|-------------|
| `name` | 否 | 要校验的 schema（省略则校验全部） |

**选项：**

| 选项 | 说明 |
|--------|-------------|
| `--verbose` | 显示详细校验步骤 |
| `--json` | 以 JSON 输出 |

**示例：**

```bash
# 校验指定 schema
openspec schema validate my-workflow

# 校验全部 schema
openspec schema validate
```

---

### `openspec schema which`

显示一个 schema 从哪解析（调试优先级时有用）。

```
openspec schema which [name] [options]
```

**参数：**

| 参数 | 必填 | 说明 |
|----------|----------|-------------|
| `name` | 否 | schema 名 |

**选项：**

| 选项 | 说明 |
|--------|-------------|
| `--all` | 列出所有 schema 及其来源 |
| `--json` | 以 JSON 输出 |

**示例：**

```bash
# 检查某 schema 从哪来
openspec schema which spec-driven
```

**输出：**

```
spec-driven resolves from: package
  Source: /usr/local/lib/node_modules/@fission-ai/openspec/schemas/spec-driven
```

**schema 优先级：**

1. 项目：`openspec/schemas/<name>/`
2. 用户：`~/.local/share/openspec/schemas/<name>/`
3. 包内：内置 schema

---

## 配置命令

### `openspec config`

查看与修改全局 OpenSpec 配置。

```
openspec config <subcommand> [options]
```

**子命令：**

| 子命令 | 说明 |
|------------|-------------|
| `path` | 显示配置文件位置 |
| `list` | 显示全部当前设置 |
| `get <key>` | 取某个值 |
| `set <key> <value>` | 设一个值 |
| `unset <key>` | 移除一个键 |
| `reset` | 重置为默认 |
| `edit` | 在 `$EDITOR` 中打开 |
| `profile [preset]` | 交互或按预设置配置工作流配置档 |

**示例：**

```bash
# 显示配置文件路径
openspec config path

# 列出全部设置
openspec config list

# 取某个值
openspec config get telemetry.enabled

# 设一个值（关闭匿名使用遥测）
openspec config set telemetry.enabled false

# 显式设一个字符串值
openspec config set user.name "My Name" --string

# 移除一项自定义设置
openspec config unset user.name

# 设机器级默认 store（当 --store、本地根、项目 store: 指针
# 都未解析时的兜底根）
openspec config set defaultStore team-plans

# 重置全部配置
openspec config reset --all --yes

# 在编辑器里编辑配置
openspec config edit

# 用基于动作的向导配置配置档
openspec config profile

# 快速预设置：把工作流切到 core（保留投递模式）
openspec config profile core
```

**遥测退出：** 未设置时 `telemetry.enabled` 默认为开（退出制模型）。设为 `false` 可关闭匿名使用统计与 `openspec update` 的版本检查。环境变量优先于配置：`OPENSPEC_TELEMETRY=0`、`DO_NOT_TRACK=1`，以及真值的 `CI`（例如 `true`/`1`/`yes`）无论配置值如何都关闭遥测。

`openspec config profile` 先给出当前状态摘要，然后让你选：
- 改投递 + 工作流
- 只改投递
- 只改工作流
- 保持当前设置（退出）

若保持当前设置，不写任何改动，也不显示更新提示。若配置无变化、但当前项目文件与你的全局配置档/投递不同步，OpenSpec 会给出警告并建议 `openspec update`。按 `Ctrl+C` 也会干净地取消流程（无栈回溯）并以 `130` 退出。工作流清单中 `[x]` 表示该工作流在全局配置里被选中。要把这些选择应用到项目文件，运行 `openspec update`（或在项目内被提示时选 `Apply changes to this project now?`）。

**交互示例：**

```bash
# 只改投递
openspec config profile
# 选：Change delivery only
# 选投递：Skills only

# 只改工作流
openspec config profile
# 选：Change workflows only
# 在清单里切换工作流，然后确认
```

---

## 实用命令

### `openspec feedback`

提交关于 OpenSpec 的反馈。创建一个 GitHub issue。

```
openspec feedback <message> [options]
```

**参数：**

| 参数 | 必填 | 说明 |
|----------|----------|-------------|
| `message` | 是 | 反馈摘要；长文本在 issue 标题里被缩短，并在正文中完整保留 |

**选项：**

| 选项 | 说明 |
|--------|-------------|
| `--body <text>` | 附在摘要之后的额外细节 |

**要求：** GitHub CLI（`gh`）必须已安装并已认证。

**示例：**

```bash
openspec feedback "Add support for custom artifact types" \
  --body "I'd like to define my own artifact types beyond the built-in ones."
```

---

### `openspec completion`

管理 OpenSpec CLI 的 shell 补全。

```
openspec completion <subcommand> [shell]
```

**子命令：**

| 子命令 | 说明 |
|------------|-------------|
| `generate [shell]` | 把补全脚本输出到 stdout |
| `install [shell]` | 为你的 shell 安装补全 |
| `uninstall [shell]` | 移除已安装的补全 |

**支持的 shell：** `bash`、`zsh`、`fish`、`powershell`

**示例：**

```bash
# 安装补全（自动检测 shell）
openspec completion install

# 为指定 shell 安装
openspec completion install zsh

# 生成脚本以便手动安装（bash）
openspec completion generate bash > ~/.bash_completion.d/openspec

# 卸载
openspec completion uninstall
```

**Windows（PowerShell）：** 为当前 PowerShell 宿主安装补全：

```powershell
$env:PROFILE = $PROFILE
openspec completion install powershell
. $PROFILE
```

`$env:PROFILE` 告诉 OpenSpec 本会话要配置哪个 profile。安装器会创建缺失的 profile 目录，并加入一个加载 `OpenSpecCompletion.ps1` 的托管块。重新加载 profile 即立刻启用补全。

要从当前宿主卸载，运行：

```powershell
$env:PROFILE = $PROFILE
openspec completion uninstall powershell
```

卸载后重启 PowerShell，以清除当前会话的补全。

补全是可选的。CLI 只在你在交互式终端里第一次运行命令时于 stderr 提示一次，此后不再提 —— 若你已装补全，它也保持安静。设 `OPENSPEC_NO_COMPLETIONS=1` 可完全抑制该提示。

---

## 退出码

| 码 | 含义 |
|------|---------|
| `0` | 成功 |
| `1` | 错误（校验失败、文件缺失等） |

---

## 环境变量

| 变量 | 说明 |
|----------|-------------|
| `OPENSPEC_TELEMETRY` | 设为 `0` 以关闭遥测与 `openspec update` 的版本检查（覆盖全局配置的 `telemetry.enabled`） |
| `DO_NOT_TRACK` | 设为 `1` 以关闭遥测与 `openspec update` 的版本检查（标准 DNT 信号；覆盖配置） |
| `OPENSPEC_CONCURRENCY` | 批量校验的默认并发数（默认 6） |
| `EDITOR` 或 `VISUAL` | `openspec config edit` 用的编辑器 |
| `NO_COLOR` | 设置后关闭彩色输出 |
| `OPENSPEC_NO_ANIMATION` | 设置后关闭 `openspec init` 的欢迎动画 |
| `OPENSPEC_NO_COMPLETIONS` | 设为 `1` 以抑制关于 shell 补全的一次性提示 |
| `OPENSPEC_NO_UPDATE_CHECK` | 设置后关闭 `openspec update` 对新发布 CLI 的检查（任意值，包括空）。设置了 `CI`（除 `false`/`0`/`no`/`off` 外）或 `NODE_ENV=test` 时也跳过 |
| `npm_config_registry` | `openspec update` 版本检查询问的 registry。必须是 `http(s)` URL，否则回落到 `https://registry.npmjs.org`。不读 `.npmrc` 文件 |

---

## 相关文档

- [命令](commands.md) —— AI 斜杠命令（`/opsx:propose`、`/opsx:apply` 等）
- [工作流](workflows.md) —— 常见模式与各命令的适用时机
- [定制](customization.md) —— 创建自定义 schema 与模板
- [入门](getting-started.md) —— 首次设置指南
