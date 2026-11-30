# CLI

> `openspec` 终端命令。

<!-- CLI 自身的安装、更新和卸载见 installation.md。 -->

## 命令

**环境配置**

| 命令 | 作用 |
|---|---|
| [`openspec init`](#openspec-init) | 在项目中初始化 OpenSpec。 |
| [`openspec update`](#openspec-update) | 更新 OpenSpec 已安装的指令文件。 |
| [`openspec config`](#openspec-config) | 查看和修改全局配置。 |

**Change 与 spec**

| 命令 | 作用 |
|---|---|
| [`openspec list`](#openspec-list) | 列出 change，或加 `--specs` 列出 spec。 |
| [`openspec show`](#openspec-show) | 以 markdown 或 JSON 打印一个 change 或 spec。 |
| [`openspec view`](#openspec-view) | 一屏看全 specs 和 changes 的仪表盘。 |
| [`openspec validate`](#openspec-validate) | 检查 change 和 spec 的结构问题。 |
| [`openspec archive`](#openspec-archive) | 把已完成的 change 移入归档，并更新主 specs。 |

**工作流与 schema**

其中大多数由你的智能体在工作流中运行。

| 命令 | 作用 |
|---|---|
| [`openspec new`](#openspec-new) | 创建一个新的 change 目录。 |
| [`openspec status`](#openspec-status) | 单个或全部进行中 change 的产物完成状态。 |
| [`openspec instructions`](#openspec-instructions) | 创建产物、执行 apply 或归档时用的指令。 |
| [`openspec templates`](#openspec-templates) | 某个 schema 各产物解析后的模板路径。 |
| [`openspec schemas`](#openspec-schemas) | 列出可用的工作流 schema。 |
| [`openspec schema`](#openspec-schema) | 查看、fork 或创建 schema（实验性）。 |

**多仓库（beta）**

| 命令 | 作用 |
|---|---|
| [`openspec store`](#openspec-store) | 创建和管理 store：在你机器上注册的独立 OpenSpec 仓库。 |
| [`openspec doctor`](#openspec-doctor) | 报告解析出的 OpenSpec 根的关系健康状况。 |
| [`openspec context`](#openspec-context) | 打印解析出的 OpenSpec 根的工作上下文。 |
| [`openspec workset`](#openspec-workset) | 组合、保存并打开个人工作视图。 |

**实用工具**

| 命令 | 作用 |
|---|---|
| [`openspec version`](#openspec-version) | 报告已安装版本，并可选择检查更新。 |
| [`openspec install`](#openspec-install) | 安装独立版 `openspec`，无需 Node.js 即可运行。 |
| [`openspec feedback`](#openspec-feedback) | 提交关于 OpenSpec 的反馈。 |
| [`openspec completion`](#openspec-completion) | 安装或生成 shell 补全。 |

**已弃用**

| 命令 | 作用 |
|---|---|
| [`openspec change`](#openspec-change) | change 的 show、list、validate 的名词形式。CLI 会给出警告并指向动词优先的命令。 |
| [`openspec spec`](#openspec-spec) | spec 的 show、list、validate 的名词形式，同样会给出警告。 |

每个命令都接受 `-h, --help`。裸 `openspec` 命令还接受：

- `-V, --version`：打印 CLI 版本。
- `--no-color`：关闭彩色输出。

## openspec init

在项目中初始化 OpenSpec。

```bash
openspec init                        # 当前目录，交互式工具选择
openspec init --tools claude,cursor  # 指定工具，不提问
openspec init --tools none           # 只建 openspec/ 结构，不写工具文件
```

不带 `--tools` 时，在交互式终端里 init 会提示你选工具。非交互环境下，它会配置在项目中检测到的工具。一个都没检测到时，它以退出码 1 结束并列出合法 id；除非已安装[全局 skills](../start/setup.md#install-the-skills-once-for-every-project)，那时项目会直接使用那些 skills。

**仅 store 的仓库**

当 `openspec/config.yaml` 含 `store:` 行、且仓库没有本地 specs 或 changes 时，从仓库根目录运行 init：

```bash
# 在代码仓库里安装 Claude Code 集成文件
openspec init --scope project --tools claude
```

- **集成文件**：写在代码仓库里。
- **`openspec/config.yaml`**：逐字节保留。
- **`openspec/specs/` 与 `openspec/changes/`**：不会在代码仓库里创建。

从子目录运行 init 会以退出码 1 结束，并提示你改在仓库根目录运行。`--language` 同样以退出码 1 结束，因为语言属于外部 store 的配置。请在该 store 的根目录运行 init，或直接编辑那份配置。

**参数**

| 参数 | 说明 |
|---|---|
| `path` | 要初始化的项目目录。默认：当前目录。不存在时会创建。 |

**选项**

| 参数 | 作用 |
|---|---|
| `--tools <tools>` | 逗号分隔的工具 id、`all` 或 `none`。跳过选择界面。id 列在[支持的工具](supported-tools.md)。 |
| `--language <language>` | 向新项目配置里加一条语言指令。仓库的 `store:` 行指向外部 store 时会被拒绝。 |
| `--force` | 不提问就移除旧版 OpenSpec 布局的文件。交互运行时默认会先确认清理。 |
| `--profile <profile>` | 为本次运行覆盖全局配置 profile：`core`（标准工作流集合）或 `custom`（全局配置里保存的工作流）。 |
| `--no-animation` | 显示静态欢迎界面，而不是动画界面。 |
| `--copilot-cloud`、`--no-copilot-cloud` | 写入或不写入 GitHub 托管 Copilot agent 所需的文件。它需要项目里有 skills。见 [GitHub Copilot](supported-tools.md#github-copilot)。 |
| `--scope <scope>` | 把 skills 装到本机（`global`），或随仓库提交（`project`）。 |

不带 `--scope` 时，已有仓库的 skills 留在项目里。在这类仓库里用 `--scope global` 会把 skills 装到本机，并不提问就移除仓库里的副本。对新配置，`--scope` 优先于 `OPENSPEC_SKILLS_SCOPE`，后者优先于机器的 `skillsScope` 设置。默认是 global，除非所选工具需要项目作用域，或你要求托管 Copilot。

**输出**

skills 装在项目里（`--scope project`）时，OpenSpec 会把它们写一次，写到 `.agents/skills/`。需要它们的工具会在自己的文件夹里得到链接。Windows 使用副本。

```
▌ OpenSpec structure created
✔ Setup complete for Claude Code

OpenSpec Setup Complete

Created: Claude Code
7 skills in .agents/skills/ (also in .claude/skills/)
Config: openspec/config.yaml (schema: spec-driven)

Getting started:
  Start your first change: /openspec-propose "your idea"
```

skills 装在本机时，摘要行显示 `7 skills in ~/.agents/skills/ for every project on this machine`，项目里只有 `openspec/`。

`--tools none` 只创建 `openspec/` 文件夹，不配置任何工具。在已初始化的项目上，init 会原地重写已安装文件，摘要显示 `Refreshed: Claude Code` 和 `Config: openspec/config.yaml (exists)`。

**退出码**

- `0`：配置完成。
- `1`：`--tools`、`--profile` 或 `--scope`（或 `OPENSPEC_SKILLS_SCOPE`）取值非法；非交互运行且未检测到工具也没给 `--tools`；全局安装失败或所选工具都无法使用它；或 store-only 调用非法。

## openspec update

更新 OpenSpec 已安装的指令文件。

```bash
openspec update             # 刷新文件比 CLI 旧的工具
openspec update --force     # 即使文件是最新的也重写
openspec update --dry-run   # 列出 update 会改什么，什么也不改
```

在终端里运行 update，可把已有项目切换到全局 skills。按回车保留项目内 skills。维护者提交删除后，队友在自己的检出里运行 update 来配置各自的工具。没有终端时，运行会保持当前作用域。

update 会用当前运行的 CLI 刷新已安装的指令，降级之后也一样。待执行的全局刷新会作为一条说明出现在 dry-run 计划里。设置 `OPENSPEC_NO_UPDATE_CHECK=1` 可跳过 CLI 升级提示。

**参数**

| 参数 | 说明 |
|---|---|
| `path` | 要更新的项目目录。默认：当前目录。 |

**选项**

| 参数 | 作用 |
|---|---|
| `--force` | 即使是最新的，也重写每个已配置工具的文件。 |
| `--dry-run` | 报告 update 将新增、修改或删除的每个文件，且不写入任何东西。不检查 CLI 升级，也不提问。与 `--force` 组合可预览强制更新。 |
| `--json` | 配合 `--dry-run` 时以 JSON 打印计划；单独使用时以退出码 1 结束。 |

**预览一次更新**

`--dry-run` 规划的是非交互运行会做的更新：同一条代码路径，但把每次写入和删除记录下来而不是执行。真实 update 会触碰的每个文件都会列出，包括：

- 把 OpenSpec 文件从工具的旧目录移出（`.kimi/` 到 `.kimi-code/`，`.windsurf/` 到 `.devin/`，`.codex/` 和 `.agent/` 到 `.agents/`）；
- 当 profiles 之前的安装拿到全局配置时，保存它；
- 同步 GitHub Copilot 云端 agent 文件；
- 加上 `--force` 时，配置只存在于旧布局产物里的工具并清理这些产物，包括已退役的全局 Codex 提示词。

```bash
openspec update --dry-run
```

```
2 file(s) would change:
  update  .agents/skills/openspec-propose/SKILL.md  (openspec)
  add     ~/.config/openspec/config.json  (openspec)
```

`--dry-run --json` 以单个 JSON 文档打印同样的计划：

```json
{
  "changes": [
    { "path": ".agents/skills/openspec-propose/SKILL.md", "action": "update", "tool": "openspec" },
    { "path": "~/.config/openspec/config.json", "action": "add", "tool": "openspec" }
  ],
  "notes": [],
  "failures": []
}
```

| 字段 | 内容 |
|---|---|
| `changes[].path` | 相对项目的路径。项目之外的文件（例如全局 skill 或全局配置）从主目录显示为 `~/...`，若也在主目录之外则显示为绝对路径。 |
| `changes[].action` | `add`、`update` 或 `delete`。新字节与旧字节相同的文件不会列出。 |
| `changes[].tool` | 该文件所属的已配置工具，例如 `claude`。不属于任何单一工具的文件标为 `openspec`：`.agents/skills/` 里的共享 skills、全局配置，以及旧布局清理。 |
| `notes[]` | `{ code, message }`，对应终端用户会被询问或警告的步骤。`legacy-tool-directories`：交互运行会先询问的移动，`changes` 会把它列为已执行。`legacy-artifacts`：发现了旧版 OpenSpec 布局的文件，例如 `openspec-proposal.md` 斜杠命令或 `AGENTS.md` 里的 OpenSpec 标记块。不带 `--force` 时非交互 update 不会动它们，`changes` 也不会列出；`--dry-run --force` 会列出它们的清理。普通刷新时为空。 |
| `failures[]` | `{ tool, error }`，对应真实 update 会失败的每个工具，包括它无法完成的写入：文件该在的位置是目录、目录该在的位置是文件，或文件/文件夹没有写权限。对该工具，`changes` 停在真实 update 停下的地方；其他工具仍会规划。只有在写入时才由磁盘报告的错误（例如空间不足）无法预知。 |

规划之前就失败（例如没有 OpenSpec 目录）时，仍会打印恰好一个 JSON 文档：空计划加一个 `status` 数组，含 `severity`、`code`（`update_error`）和 `message`。退出码为 1。

**输出**

当每个工具的文件都已是 CLI 版本：

```
✓ All 1 tool(s) up to date (v1.7.0)
  Tools: claude

Use --force to refresh files anyway.
```

当某个工具的文件来自更旧的 CLI（或用 `--force` 时会先打印 `Force updating 1 tool(s): claude`）：

```
Updating 1 tool(s): claude (1.6.0 → 1.7.0)

✔ Updated Claude Code

✓ Updated: Claude Code (v1.7.0)
Tools: Claude Code
```

如果 update 触及了基于 IDE 的工具（例如 Cursor 或 Kiro），结尾会显示 `Restart your IDE to refresh skills.`。

在没有 OpenSpec 的目录里，update 会拒绝执行：

```
✖ Error: No OpenSpec directory found. Run 'openspec init' first.
```

**退出码**

- `0`：文件已更新，或一切已是最新。
- `1`：该路径下没有 OpenSpec 目录，或更新失败。


## openspec config

查看和修改全局配置。

```bash
openspec config list                  # 查看当前设置
openspec config set profile core      # 修改一个值
openspec config profile               # 交互式工作流选择器
```

| 子命令 | 作用 |
|---|---|
| `path` | 打印配置文件位置。 |
| `list` | 显示全部当前设置。 |
| `get <key>` | 打印单个值，原始格式，便于脚本使用。 |
| `set <key> <value>` | 设置一个值，并做类型转换。 |
| `unset <key>` | 删除某个键，让其默认值生效。 |
| `reset` | 把所有配置重置为默认。 |
| `edit` | 用 `$EDITOR` 打开配置文件。 |
| `profile [preset]` | 配置安装哪些工作流。 |

配置是你机器上的全局设置，以 JSON 存放在 `config path` 指向的位置：设置了 `$XDG_CONFIG_HOME` 时用 `$XDG_CONFIG_HOME/openspec/config.json`，否则 macOS、Linux 用 `~/.config/openspec/config.json`，Windows 用 `%APPDATA%\openspec\config.json`。每个子命令都接受 `--scope <scope>`，但目前只有 `global` 可用。其他作用域会以退出码 1 结束，并报 `Error: Project-local config is not yet implemented`。

### openspec config path

```bash
openspec config path
```

```
/Users/you/.config/openspec/config.json
```

### openspec config list

```bash
openspec config list          # 可读的设置加 profile 摘要
openspec config list --json   # 原始配置的 JSON
```

**选项**

| 参数 | 作用 |
|---|---|
| `--json` | 以 JSON 打印配置对象。 |

**输出**

逐项列出每个设置，然后给出 profile 摘要。它会标明 profile 是显式设置还是默认值，并把 `delivery` 标记为已弃用：

```
featureFlags: {}
profile: core
delivery: skills

Profile settings:
  profile: core (default)
  delivery: skills (retired in 2.0, ignored)
  workflows: propose, explore, apply, update, sync, archive (from core profile)
```

### openspec config get

```bash
openspec config get profile
```

**参数**

| 参数 | 说明 |
|---|---|
| `key` | 要读取的键。点号可进入嵌套值（`featureFlags.workspaces`）。 |

**输出**

就是裸值，方便脚本使用。对象以紧凑 JSON 打印：

```
core
```

**退出码**

- `0`：已打印值。
- `1`：该键没有值，什么也不打印。

### openspec config set

```bash
openspec config set profile core
openspec config set featureFlags.workspaces true
```

**参数**

| 参数 | 说明 |
|---|---|
| `key` | 要写入的键，嵌套值用点号。 |
| `value` | 新值。`true`/`false` 转为布尔，数字字符串转为数字。 |

**选项**

| 参数 | 作用 |
|---|---|
| `--string` | 把值存为字符串，跳过类型转换。 |
| `--allow-unknown` | 允许 schema 不认识的键。 |

**输出**

```
Set featureFlags.workspaces = true
```

`delivery` 仍被接受，所以旧脚本还能用，但它不再改变任何东西（[升级到 2.0](../help/upgrade-to-2.md)）：

```
Set delivery = "skills"
Note: delivery no longer changes anything; OpenSpec 2.0 installs skills only.
```

未知键和非法值会在保存前以退出码 1 失败：

```
Error: Invalid configuration key "bogus.key". Unknown top-level key "bogus".
Use "openspec config list" to see available keys.
Pass --allow-unknown to bypass this check.
```

```
Error: Invalid configuration - profile: Invalid option: expected one of "core"|"custom"
```

如果配置文件存在但不是 JSON 对象——无论是完全不是合法 JSON，还是根是 `null` 或数组之类——`config set`、`config unset` 和 `config profile` 都会以退出码 1 结束，并保持文件不变。用 `openspec config edit` 修复，或用 `openspec config reset --all` 替换：

```
Error: /home/you/.config/openspec/config.json could not be parsed, so it was left unchanged.
Fix it with "openspec config edit", or reset it with "openspec config reset --all".
```

在修好之前，遥测和 `openspec update` 里的后台更新检查都保持关闭。显式运行 `openspec version --check` 仍会执行。

### openspec config unset

```bash
openspec config unset profile
```

删除该键，让默认值重新生效。带内置默认值的键始终算作已设置，所以即使你从未设置过，它也会报告成功：

```
Unset profile (reverted to default)
```

完全没有值的键会打印 `Key "featureFlags.nothere" was not set`。两种情况都以退出码 0 结束。无法解析的配置文件则以退出码 1 结束，和 `config set` 一样。

### openspec config reset

```bash
openspec config reset --all      # 会要求确认
openspec config reset --all -y   # 不提示
```

**选项**

| 参数 | 作用 |
|---|---|
| `--all` | 必填。重置一切。 |
| `-y, --yes` | 跳过确认提示。 |

**输出**

```
Configuration reset to defaults
```

不带 `--all` 时以退出码 1 结束并打印用法行。

**退出码**

- `0`：重置完成，或你在提示处回答了 no。
- `1`：缺少 `--all`。
- `130`：用 Ctrl-C 取消了提示。

### openspec config edit

```bash
openspec config edit
```

用 `$EDITOR`（回退到 `$VISUAL`）打开配置文件；文件缺失时先按默认值创建。编辑器关闭后会校验文件。非法 JSON 或非法配置以退出码 1 结束。

编辑器取值可以带参数和带引号的路径，例如 `code --wait` 或 `"/Applications/Sublime Text.app/Contents/SharedSupport/bin/subl" -w`。它按空格切分而不经过 shell，所以 `$VAR`、`~` 和 `;` 会按字面传入。编辑器无法启动、或以非零状态退出时，打印一行错误并以退出码 1 结束。

没有配置编辑器时以退出码 1 结束：

```
Error: No editor configured
Set the EDITOR or VISUAL environment variable to your preferred editor
Example: export EDITOR=vim
```

### openspec config profile

```bash
openspec config profile        # 交互式选择器（需要终端）
openspec config profile core   # 直接应用核心预设
```

**参数**

| 参数 | 说明 |
|---|---|
| `preset` | 可选的预设名。只有 `core`。它选中核心工作流。 |

不带预设时，交互式选择器会显示你当前的工作流，让你修改（复选框列表），打印差异，并在 OpenSpec 项目里提议替你运行 `openspec update`。在终端之外它会以退出码 1 结束：

```
Interactive mode required. Use `openspec config profile core` or set config via environment/flags.
```

**输出**

改过的配置要等项目更新后才生效：

```
Config updated. Run `openspec update` in your projects to apply.
```

**退出码**

- `0`：profile 已保存，或你保持了当前设置。
- `1`：未知预设、没有终端，或提议的 `openspec update` 失败。
- `130`：用 Ctrl-C 取消了选择器。


## openspec list

列出 change，或加 `--specs` 列出 spec。

```bash
openspec list                    # 进行中的 change，最近修改优先
openspec list --archived         # 已归档的 change
openspec list --all              # 进行中和已归档的 change
openspec list --specs            # 带需求数量的 spec
openspec list --json             # 机器可读，含解析出的根
```

行来自解析出的根下的 `openspec/changes/` 和 `openspec/specs/`。默认的 change 列表会跳过 `openspec/changes/archive/`。

**选项**

| 参数 | 作用 |
|---|---|
| `--specs` | 列出 spec 而非 change。 |
| `--changes` | 列出 change。这是默认。 |
| `--archived` | 只列已归档的 change。不能与 `--specs` 组合。 |
| `--all` | 列出进行中和已归档的 change。不能与 `--specs` 组合。优先于 `--archived`。 |
| `--sort <order>` | `recent`（最近修改优先）或 `name`。默认：`recent`。spec 始终按名称排序。 |
| `--json` | 打印 JSON 而非表格。 |
| `--store <id>` | 用已注册的 store 作为 OpenSpec 根，而不是当前项目。 |

**输出**

每个 change 一行：名称、任务状态、最后修改时间。状态列显示 `No tasks`、`2/5 tasks` 或 `✓ Complete`。

```
Changes:
  add-rate-limit     No tasks      just now
```

`--all` 会把进行中和已归档的 change 分组在两个标题下，每组使用所选的排序：

```
Changes:
  add-rate-limit     No tasks      just now

Archived Changes:
  2026-08-10-add-login     ✓ Complete    2d ago
```

```
Specs:
  api     requirements 1
```

`--json` 会加上任务计数和 `status`（`no-tasks`、`in-progress` 或 `complete`）：

```json
{
  "changes": [
    {
      "name": "add-rate-limit",
      "completedTasks": 0,
      "totalTasks": 0,
      "lastModified": "2026-08-11T13:44:40.171Z",
      "status": "no-tasks"
    }
  ],
  "root": {
    "path": "/Users/you/projects/my-app",
    "source": "nearest"
  }
}
```

带 `--archived` 或 `--all` 时，每个 change 对象都会带一个 `archived` 布尔值。合并后的数组使用所选的排序。已归档的 change 若其被跟踪任务文件里仍有未勾选任务，状态仍可能是 `in-progress`。两个参数都不带时，JSON 形态保持不变。

空列表会打印 `No active changes found.`、`No archived changes found.`、`No changes found.` 或 `No specs found.`，仍以退出码 0 结束。

一个 change 就是 `openspec/changes/` 下直接的一个目录。与 spec 不同，change 不能嵌套在命名空间文件夹里。像 `changes/mobile/` 这种只包着一个 change（`changes/mobile/refresh-token/`）的文件夹，会以状态 `not a change` 列出，随后是一条点名嵌套目录的警告。`--json` 会给该条目加一个 `nested` 数组，并加一个顶层 `warnings` 数组。`show`、`status`、`validate` 和 `archive` 会以同样的信息拒绝该文件夹。修复方法是把 change 上移，并把命名空间并入它的名字：

```bash
mv openspec/changes/mobile/refresh-token openspec/changes/mobile-refresh-token
rmdir openspec/changes/mobile
```

**退出码**

- `0`：已打印列表，即使为空。
- `1`：找不到 OpenSpec 根（在项目之外，且没有 `--store`）。

## openspec show

以 markdown 或 JSON 打印一个 change 或 spec。

```bash
openspec show add-rate-limit              # change：打印 proposal.md
openspec show add-rate-limit --diff       # change：追加需求差异
openspec show api                         # spec：打印 spec.md
openspec show api --json --no-scenarios   # 不含场景文本的 spec JSON
```

不指定名称时，show 会问你要 change 还是 spec，然后列出条目供选择。在交互式终端之外，它以退出码 1 结束，并打印直接可用的形式。

**参数**

| 参数 | 说明 |
|---|---|
| `item-name` | 要显示的 change 或 spec，按文件夹名（`add-rate-limit`、`api`）。 |

**选项**

| 参数 | 作用 |
|---|---|
| `--json` | 打印结构化 JSON，而非原始 markdown。 |
| `--type <change\|spec>` | change 与 spec 同名时指定类型。 |
| `--no-interactive` | 永不提示：缺少名称即报错。 |
| `--deltas-only` | JSON，change：把输出限制为增量。change 的 JSON 本就只含增量，所以输出与单纯 `--json` 相同。 |
| `--requirements-only` | `--deltas-only` 的已弃用别名。会在 stderr 警告。 |
| `--diff` | change：追加逐需求的增量差异。对 spec 会忽略并警告。 |
| `--requirements` | JSON，spec：保留需求文本，清空 `scenarios` 数组。 |
| `--no-scenarios` | JSON，spec：与 `--requirements` 输出相同。 |
| `-r, --requirement <id>` | JSON，spec：按从 1 起的位置输出单个需求。不能与 `--requirements` 组合。 |
| `--store <id>` | 用已注册的 store 作为 OpenSpec 根，而不是当前项目。 |

不适用于所解析类型的参数会被忽略，并在 stderr 上警告。

**输出**

文本模式是原始透传：change 打印它的 `proposal.md`，spec 打印它的 `spec.md`。

```
# Add rate limiting

## Why
Unauthenticated clients can exhaust the API.

## What Changes
- Add per-client rate limiting to the public API.
```

对 change，`--diff` 先打印 proposal，然后是一个 `Specifications Changed (diffs)` 小节。ADDED 需求包含完整文本。REMOVED 需求保留作者写的 Reason 和 Migration。RENAMED 需求显示 FROM 和 TO。MODIFIED 需求显示与对应主需求的统一 diff。

如果 MODIFIED 的标题只有在忽略大小写或空白后才匹配，输出会同时给出 diff 和一条警告，说明归档匹配是精确匹配。如果主 spec 或需求缺失，输出会警告并打印完整的增量块。没有任何文本差异的 MODIFIED 块会打印 `(no textual changes)`。

change 加 `--json` 时是增量形态：

```json
{
  "id": "add-rate-limit",
  "title": "Add rate limiting",
  "deltaCount": 1,
  "deltas": [
    {
      "spec": "api",
      "operation": "ADDED",
      "description": "Add requirement: The API SHALL limit each client to 100 requests per minute.",
      "requirement": {
        "name": "Rate limit",
        "text": "The API SHALL limit each client to 100 requests per minute.",
        "scenarios": [
          {
            "name": "Client exceeds the limit",
            "rawText": "- **WHEN** a client sends its 101st request within a minute\n- **THEN** the API responds 429"
          }
        ]
      },
      ...
    }
  ],
  "root": {
    "path": "/Users/you/projects/my-app",
    "source": "nearest"
  }
}
```

每个需求都带 `name`，即 `Requirement:` 之后的标题文本。归档就是拿这个名字来匹配 MODIFIED、REMOVED 和 RENAMED 条目。每个场景也带 `name`，即 `Scenario:` 之后的标题文本。标题末尾的一串 `#` 不算名字的一部分。

`--json --diff` 保持同样的顶层形态。MODIFIED 增量会多一个 `diff` 字符串、一个 `warning` 字符串，或两者都有。其他操作不变。空的 `diff` 字符串表示主块与增量块文本完全相同。

spec 加 `--json` 时会列出它的需求和场景。需求与场景的 `name` 字段和 change 的 JSON 相同：

```json
{
  "id": "api",
  "title": "api",
  "overview": "Public HTTP API behavior.",
  "requirementCount": 1,
  "requirements": [
    {
      "name": "Health endpoint",
      "text": "The API SHALL expose a health endpoint.",
      "scenarios": [
        {
          "name": "Health check succeeds",
          "rawText": "- **WHEN** a client requests GET /health\n- **THEN** the API responds 200"
        }
      ]
    }
  ],
  "metadata": {
    "version": "1.0.0",
    "format": "openspec"
  },
  "root": {
    "path": "/Users/you/projects/my-app",
    "source": "nearest"
  }
}
```

未知名称会给出相近建议：`Unknown item 'does-not-exist'. Did you mean: add-rate-limit, api?`。同时匹配 change 和 spec 的名称会报错，并要求指定 `--type`。

**退出码**

- `0`：已打印条目。
- `1`：名称未知或有歧义；在终端之外没给名称；`-r` 索引越界；`--requirements` 与 `-r` 组合；或 `--diff` 时读不到增量或主 spec。

## openspec view

打印一屏的 specs 与 changes 仪表盘。

```bash
openspec view   # 一屏显示项目摘要
```

view 打印一次仪表盘后退出，不读取任何按键。change 按任务进度分组：Draft（还没有任务）、Active（任务进行中，带进度条和百分比）、Completed（所有任务已勾选）。spec 按需求数量列出，最多的在前。

**选项**

| 参数 | 作用 |
|---|---|
| `--store <id>` | 用已注册的 store 作为 OpenSpec 根，而不是当前项目。 |

**输出**

```
OpenSpec Dashboard

════════════════════════════════════════════════════════════
Summary:
  ● Specifications: 1 specs, 1 requirements
  ● Draft Changes: 1
  ● Active Changes: 0 in progress
  ● Completed Changes: 0

Draft Changes
────────────────────────────────────────────────────────────
  ○ add-rate-limit

Specifications
────────────────────────────────────────────────────────────
  ▪ api                            1 requirement

════════════════════════════════════════════════════════════

Use openspec list --changes or openspec list --specs for detailed views
```

只要有任何 change 的任务在进行中，就会出现一行 `Task Progress` 摘要。

每个进行中的 change 还会在任务进度条下方显示它的 schema 和产物状态：

```text
    └─ [spec-driven] proposal✓ specs→ design→ tasks✓
```

| 标记 | 产物状态 |
|---|---|
| `✓` | 它的输出已存在。tasks 产物只要存在就算完成，即使清单还没做完。 |
| `→` | 它已就绪，可以创建。 |
| 无标记 | 它因缺少依赖被阻塞。 |
| `(skipped)` | 该 change 跳过了它。 |

如果某个工作流无法加载，view 会打印警告，并保留该 change 的任务进度可见。用 `openspec status --change <name>` 单独检查该工作流。执行过 `openspec view --store <id>` 后，给 status 传同样的 `--store <id>`。

**退出码**

- `0`：已打印仪表盘。
- `1`：找不到 OpenSpec 根（在项目之外，且没有 `--store`）。


## openspec validate

检查 change 和 spec 的结构问题。

```bash
openspec validate add-rate-limit   # 按名称校验一个 change 或 spec
openspec validate --all            # 校验所有 change 和 spec
```

不给名称也不加批量参数时，validate 会提示你选条目。在交互式终端之外，它以退出码 1 结束，并打印批量参数。

**参数**

| 参数 | 说明 |
|---|---|
| `item-name` | 要校验的 change 或 spec，按文件夹名（`add-rate-limit`、`api`）。 |

**选项**

| 参数 | 作用 |
|---|---|
| `--all` | 校验所有 change 和 spec。 |
| `--changes` | 校验所有 change。 |
| `--specs` | 校验所有 spec。 |
| `--archived` | 检查已归档 change 的任务完成情况，不校验已应用的规范增量。 |
| `--strict` | 把警告当作失败。 |
| `--type <change\|spec>` | change 与 spec 同名时指定类型。 |
| `--json` | 打印结构化报告而非文本。 |
| `--report <mode>` | 批量输出：`full`（默认）或 `findings`。需要显式的批量范围。 |
| `--concurrency <n>` | 批量运行时的最大并行校验数。默认：`OPENSPEC_CONCURRENCY`，否则 6。 |
| `--no-interactive` | 永不提示：缺失或有歧义的名称直接报错。 |
| `--store <id>` | 用已注册的 store 作为 OpenSpec 根，而不是当前项目。 |

**输出**

批量运行会为每个条目打印一行状态，随后是任何发现，最后是总计：

```
✓ change/add-rate-limit
✓ spec/api
Totals: 2 passed, 0 failed (2 items)
```

**任务复选框发现**

进度只统计复选框，别的都不算，所以用纯项目符号写成的任务文件会被读成零任务：`openspec list` 和 `openspec status` 报告没有工作，`openspec archive` 也没有可标为未完成的东西。Validate 会对每个"列了工作却没有复选框"的被跟踪任务文件报一条 `WARNING`：

```text
⚠ [WARNING] tasks.md: This change counts as 0 tasks: no line in its tracked task files is a checkbox, so "openspec list" and "openspec status" report no work and "openspec archive" has nothing to flag as incomplete. Write each task as "- [ ] 1.1 Description".
```

只有当这个 change 被跟踪的整个集合里完全没有复选框时才会报警。一份纯文字文件旁边有真实的清单，不会被报告；写作中的 change 只要出现一个复选框，就会立刻保住它的进度。`--strict` 会把该警告变成失败。行号在 `--json` 报告里。

围栏代码块、HTML 注释、YAML front matter 和缩进代码不会被扫描，所以粘贴的终端示例永远不会被误当成任务清单。

**归档合并发现**

对 change，validate 会针对当前主 specs 运行归档的合并构建器，但不写文件。它会把合并冲突（例如缺失的 `MODIFIED` 目标或冲突的 `ADDED` 需求）报为 `INFO`：

```text
ℹ [INFO] api/spec.md: Archive would refuse this delta: api MODIFIED failed for header "### Requirement: Rate limiting" - not found
```

这些发现即使校验通过也会出现，文本和 JSON 输出都有。`INFO` 永远不改变退出码，`--strict` 下也一样：缺失的目标可能属于某个尚未归档的同批 change。已经同步进主 specs 的增量遵循归档现有的合并规则。

该检查不运行归档后续的合并后规范校验或退役检查。报告干净并不保证归档一定成功。

如果合并预检无法启动，会有一条 `INFO` 发现解释原因。已有的校验发现和退出码保持不变。

失败的条目会列出每个问题和修复：

```
Change 'add-rate-limit' has issues
✗ [ERROR] api/spec.md: ADDED "Rate limiting" must include at least one scenario
Next steps:
  - Ensure change has deltas in specs/: use headers ## ADDED/MODIFIED/REMOVED/RENAMED Requirements
  - Each requirement MUST include at least one #### Scenario: block
  - Debug parsed deltas: openspec show add-rate-limit --json --deltas-only
```

`--json` 会为整次运行打印一份报告：

```json
{
  "items": [
    {
      "id": "add-rate-limit",
      "type": "change",
      "valid": true,
      "issues": [],
      "durationMs": 2
    }
  ],
  "summary": {
    "totals": {
      "items": 1,
      "passed": 1,
      "failed": 0
    },
    "byType": {
      "change": {
        "items": 1,
        "passed": 1,
        "failed": 0
      }
    }
  },
  "version": "1.0",
  "root": {
    "path": "/Users/you/projects/my-app",
    "source": "nearest"
  }
}
```

`issues` 条目带 `level`，取值为 `ERROR`、`WARNING` 或 `INFO`。

**退出码**

- `0`：所有被校验的条目都通过，包括空的批量范围。
- `1`：有条目失败；报告请求非法；`openspec/config.yaml` 无法读取或不是合法 YAML；或运行失败（例如未知名称或没有 OpenSpec 根）。无法读取或解析的配置会在检查任何条目之前中止运行；加 `--json` 时，会作为单条 `status` 记录报告，代码为 `unreadable_config` 或 `unparseable_config`。

### --report full|findings

为显式的批量校验范围选择输出方式：

- **`full`**：每个条目。这是默认。显式写 `--report full` 会保持现有输出形态，不添加报告元数据。
- **`findings`**：只输出有问题的条目，包括带警告或信息的通过条目。每个条目仍会被校验。总计、严格模式行为和退出码都不变。

```bash
openspec validate --all --report findings
openspec validate --archived --report findings --json
```

**范围**

| 参数 | findings 的 `report.scope` |
|---|---|
| `--all` | `all` |
| `--changes` | `changes` |
| `--specs` | `specs` |
| `--changes --specs`，或 `--all` 加任一参数 | `all` |
| `--archived` | `archived` |

两种显式报告模式都会拒绝位置参数形式的条目名、缺失批量范围，以及归档与进行中范围混用。

#### Findings 文本输出

**人类可读输出**：stdout 打印 `Scope: <scope> (<count> items)`，然后是总计。没有任何带问题的条目时：

```text
Scope: all (2 items)
No item findings.
Totals: 2 passed, 0 failed (2 items)
```

带问题的条目标签、严重级别标签、路径和信息会打印到 stderr。进行中范围的失败会在总计之后保留 `Details:` 重跑提示。根横幅和进度输出可能出现在报告之前。

#### Findings JSON 输出

`--report findings --json` 打印一个文档。下面这个例子有两项干净条目：

```json
{
  "report": {
    "kind": "validation-findings",
    "version": "1.0",
    "scope": "all",
    "returnedItems": 0,
    "totalItems": 2
  },
  "itemFindings": [],
  "summary": {
    "totals": { "items": 2, "passed": 2, "failed": 0 },
    "byType": {
      "change": { "items": 1, "passed": 1, "failed": 0 },
      "spec": { "items": 1, "passed": 1, "failed": 0 }
    }
  },
  "root": { "path": "/Users/you/projects/my-app", "source": "nearest" }
}
```

- **`report.kind` 与 `report.version`**：标识 `validation-findings` 形态，版本 `1.0`。没有顶层 `version` 或 `items`。
- **`report.returnedItems` 与 `report.totalItems`**：分别是返回的记录数和校验过的全部条目数。
- **`itemFindings`**：`issues` 数组非空的完整条目记录，包含 `ERROR`、`WARNING` 和 `INFO` 问题。每条记录保留 `id`、`type`、`valid`、`issues` 和 `durationMs`。已归档条目使用 `type: "change"`。
- **`summary`**：整次运行的总计和按类型计数，不是返回子集的计数。空范围的总计为零，并以退出码 0 结束。
- **`root`**：与完整报告相同的选定根元数据。

**记录保真**：返回的条目保持完整报告里的顺序，以及条目或问题上的任何附加字段。过滤不会改写信息或位置，包括可选的 `line` 和 `column` 字段。

**命令失败**：根选择或条目发现失败时，保留现有的 `status` 诊断并以退出码 1 结束。它们不会返回已完成的 findings 报告，也不会返回成功的空报告。

#### 非法的报告请求

两种显式报告模式都会在根选择或条目发现之前拒绝这些请求：

- 不支持的报告值，包括空字符串。
- 位置参数形式的条目名，即使同时给了批量参数。
- 没有显式批量范围。
- `--archived` 与 `--all`、`--changes` 或 `--specs` 组合。

JSON 模式下，被拒绝的请求以退出码 1 结束，只带一个单元素 `status` 数组，没有 `root` 或报告负载：

```bash
openspec validate --all --report bogus --json
```

```json
{
  "status": [
    {
      "severity": "error",
      "code": "invalid_validation_report_request",
      "message": "Unknown validation report 'bogus'.",
      "fix": "Use --report full|findings with --all, --changes, --specs, or --archived, without an item name. Do not combine archived and active scopes."
    }
  ]
}
```

人类可读模式把错误打印到 stderr。不带值的裸 `--report` 是 Commander 的语法错误，会输出到 stderr，带 `--json` 时也一样；它不使用这套诊断信封。

#### 在外部过滤完整报告

想要自定义的 JSON 视图，可以用 `jq` 或 PowerShell 过滤完整报告。下面这些脚本示例会保留校验退出码，并让命令错误文档原样通过。

Bash 配合 `jq`：

```bash
if validation_json=$(openspec validate --all --json); then
  validation_exit=0
else
  validation_exit=$?
fi
printf '%s\n' "$validation_json" |
  jq 'if has("items") then .items |= map(select(.issues | length > 0)) else . end'
exit "$validation_exit"
```

PowerShell：

```powershell
$validationJson = openspec validate --all --json
$validationExit = $LASTEXITCODE
$validationReport = $validationJson | ConvertFrom-Json
if ($validationReport.PSObject.Properties.Name -contains 'items') {
  $validationReport.items = @($validationReport.items | Where-Object { $_.issues.Count -gt 0 })
}
$validationReport | ConvertTo-Json -Depth 100
exit $validationExit
```

这些自定义视图保留完整报告的键，但会略去干净条目。它们既不是完整的 full-v1 报告，也不是带版本的 `--report findings` 形态。


## openspec archive

把已完成的 change 移入归档，并更新主 specs。

```bash
openspec archive add-rate-limit -y                # 归档一个 change，合并它的增量
openspec archive add-rate-limit -y --skip-specs   # 归档但不碰 specs
```

不给名称时，archive 会提示你选一个 change。在交互式终端之外，它以退出码 1 结束，并打印重跑命令。

**参数**

| 参数 | 说明 |
|---|---|
| `change-name` | 要归档的 change，按文件夹名（`add-rate-limit`）。 |

**选项**

| 参数 | 作用 |
|---|---|
| `-y, --yes` | 对每个确认都答 yes：规范更新、未完成任务、跳过校验。 |
| `--skip-specs` | 归档时不碰主 specs（基础设施、工具或纯文档类 change）。 |
| `--no-validate` | 跳过校验。archive 会先要你确认，`-y` 即代为回答。 |
| `--json` | 打印结构化结果而非文本。需要 `--yes` 来确认规范更新。 |
| `--store <id>` | 用已注册的 store 作为 OpenSpec 根，而不是当前项目。 |

**输出**

成功运行会报告任务状态、预览规范更新、应用它们，并给出归档文件夹名：

```
Task status: ✓ Complete

Specs to update:
  api: update
Applying changes to openspec/specs/api/spec.md:
  + 1 added
Totals: + 1, ~ 0, - 0, → 0
Specs updated successfully.
Change 'add-rate-limit' archived as '2026-08-11-add-rate-limit'.
```

change 文件夹整体移到 `openspec/changes/archive/2026-08-11-add-rate-limit/`，名称前加上今天的日期。每个增量合并进它的主 spec：上面的 ADDED 需求被追加到 `openspec/specs/api/spec.md`。不带 `-y` 时，archive 会先展示预览并在更新前询问。拒绝更新仍会归档该 change，只是不动 specs。

`--json --yes` 时：

```json
{
  "archive": {
    "change": "add-rate-limit",
    "archivedAs": "2026-08-11-add-rate-limit",
    "path": "/Users/you/projects/my-app/openspec/changes/archive/2026-08-11-add-rate-limit",
    "specsUpdated": true,
    "totals": {
      "added": 1,
      "modified": 0,
      "removed": 0,
      "renamed": 0
    }
  },
  "root": {
    "path": "/Users/you/projects/my-app",
    "source": "nearest"
  }
}
```

archive 会先校验 change，校验不通过就拒绝：

```
Validation errors in change delta specs:
  ✗ ADDED "Rate limiting" must include at least one scenario

Validation failed. Please fix the errors before archiving.
To skip validation (not recommended), use --no-validate flag.
```

未完成任务会警告但不阻塞。交互式 archive 会问是否继续，`-y` 则自行继续：

```
Task status: 1/2 tasks
Warning: 1 incomplete task(s) found. Continuing due to --yes flag.
```

**退出码**

- `0`：change 已归档，无论是否更新了 specs。
- `1`：校验失败、change 名称未知，或需要确认却读不到回答。

## openspec new

创建一个新的 change 目录。

```bash
openspec new change add-caching                                # 仅元数据
openspec new change add-search --goal "Users can search docs"  # 记录目标
```

`new` 只有一个子命令 `new change <name>`。它创建 `openspec/changes/<name>/`，里面只有一个 [`.openspec.yaml` 元数据文件](configuration/change-metadata.md)：

```yaml
schema: spec-driven
created: 2026-08-11
```

产物（proposal、specs、design、tasks）不会在这里搭骨架。你稍后再写，`openspec status` 会告诉你下一个是哪个。

**参数**

| 参数 | 说明 |
|---|---|
| `name` | change 的文件夹名（`add-caching`）。 |

**选项**

| 参数 | 作用 |
|---|---|
| `--description <text>` | 同时在 change 目录里用这段文字创建 `README.md`。 |
| `--goal <text>` | 在 `.openspec.yaml` 里存一行 `goal:`。 |
| `--schema <name>` | 该 change 的工作流 schema。默认：`spec-driven`，也是唯一随包发布的 schema。 |
| `--json` | 以 JSON 打印创建的 change，而非文本。 |
| `--store <id>` | 用已注册的 store 作为 OpenSpec 根，而不是当前项目。 |

**输出**

```
Created change 'add-caching' at openspec/changes/add-caching/
Schema: spec-driven
Next: openspec status --change add-caching
```

找不到 `openspec/` 目录时，`new change` 会在你所在位置创建一个并说明：

```
Created change 'add-caching' at openspec/changes/add-caching/
Schema: spec-driven
Next: openspec status --change add-caching

Note: no OpenSpec root was found here, so one was created at openspec/.
Run `openspec init` to finish setting this project up, or delete that directory if you meant a different project.
```

这条提示和其他人类可读输出一起走 stdout，`--json` 时永不出现。

`--json` 时，在一个已有 `openspec/` 的项目里：

```json
{
  "change": {
    "id": "add-caching",
    "path": "/Users/you/projects/my-app/openspec/changes/add-caching",
    "metadataPath": "/Users/you/projects/my-app/openspec/changes/add-caching/.openspec.yaml",
    "schema": "spec-driven"
  },
  "root": {
    "path": "/Users/you/projects/my-app",
    "source": "nearest"
  }
}
```

找不到 `openspec/` 目录、由 `new change` 创建了一个时，JSON 形态相同。`root.path` 是你运行命令的目录，`root.source` 为 `implicit`：

```json
"root": {
  "path": "/Users/you/projects/my-app",
  "source": "implicit"
}
```

**退出码**

- `0`：change 已创建。
- `1`：change 已存在，或 schema 未知。

## openspec status

报告一个 change 或所有进行中 change 的产物完成状态。

```bash
openspec status --change add-rate-limit          # 清单视图
openspec status --change add-rate-limit --json   # 结构化报告
openspec status --all                            # 所有进行中的 change
openspec status --all --json                     # 一份批量报告
```

存在进行中的 change 时，`--change` 和 `--all` 必须恰好用其中一个。两个都不给时，status 以退出码 1 结束并列出可用 change，即使只有一个也一样：

```text
✖ Error: Missing required option --change (or --all for every active change). Available changes:
  add-rate-limit
```

项目没有进行中的 change 时，status 打印 `No active changes. Create one with: openspec new change <name>`，即使两个参数都没给也以退出码 0 结束。`--all --json` 时同样的空状态是 `{ "changes": [], "message": "No active changes.", "root": ... }`。

**选项**

| 参数 | 作用 |
|---|---|
| `--change <id>` | 要报告的 change，按文件夹名。 |
| `--all` | 报告所有进行中的 change，按名称排序。不能与 `--change` 组合。 |
| `--schema <name>` | 覆盖从 `openspec/config.yaml` 自动检测到的 schema。未知名称即报错。 |
| `--json` | 打印结构化报告而非文本。 |
| `--store <id>` | 用已注册的 store 作为 OpenSpec 根，而不是当前项目。 |

**输出**

schema 各产物的清单：`[x]` 已完成，`[ ]` 可以写，`[-]` 因依赖的产物还不存在而阻塞。

```
Change: add-rate-limit
Schema: spec-driven
Change root: /Users/you/projects/my-app/openspec/changes/add-rate-limit
Progress: 2/4 artifacts complete

[x] proposal
[x] specs
[ ] design
[-] tasks (blocked by: design)

Next: openspec instructions design --change "add-rate-limit" --json
```

`Next:` 行给出推进该 change 的那一条命令，因此在新会话里靠 `openspec status` 就足以接着做。规划未完成时它指向下一个就绪产物，所有规划产物都存在后则指向 `openspec instructions apply`：

```
[x] proposal
[x] specs
[x] design
[x] tasks

All planning artifacts complete!
Next: openspec instructions apply --change "add-rate-limit" --json
```

只要解析出的根是 store，它就会带上 `--store <id>`，并给出与 JSON `nextSteps` 句子相同的命令。

`--json` 会加上逐产物依赖、解析后的文件路径和建议的下一步。已裁剪：

```json
{
  "changeName": "add-rate-limit",
  "schemaName": "spec-driven",
  "isComplete": false,
  "nextSteps": [
    "Run openspec instructions design --change \"add-rate-limit\" --json before writing that artifact."
  ],
  "artifacts": [
    {
      "id": "proposal",
      "outputPath": "proposal.md",
      "status": "done",
      "requires": []
    },
    {
      "id": "design",
      "outputPath": "design.md",
      "status": "ready",
      "requires": [
        "proposal"
      ]
    },
    {
      "id": "tasks",
      "outputPath": "tasks.md",
      "status": "blocked",
      "requires": [
        "specs",
        "design"
      ],
      "missingDeps": [
        "design"
      ]
    }
  ]
}
```

`--all --json` 时，`changes` 里是每个 change 相同的状态对象，但没有逐 change 的 `root`。选定的根在外层出现一次。下面示例裁剪了上面展示的逐 change 状态字段：

```json
{
  "changes": [
    {
      "changeName": "add-rate-limit",
      "schemaName": "spec-driven",
      "artifacts": []
    }
  ],
  "root": {
    "path": "/Users/you/projects/my-app",
    "source": "nearest"
  }
}
```

如果某个 change 无法加载，批量继续。它的条目里含 `changeName` 和一个 `status` 诊断，其他条目照常可用。命令以退出码 1 结束，JSON 模式也一样，这样 CI 不会把不完整的报告当成成功。JSON 输出仍是一份可解析的文档。

**退出码**

- `0`：所有请求的状态都已打印；空的 `--all` 报告也以 0 结束。
- `1`：某个请求的 change 加载失败、缺少 `--change` 或 `--all`、两个参数被组合使用、change 不存在，或 schema 覆盖值未知。


## openspec instructions

打印创建产物、apply 或 archive 的指令。你的 agent 在工作流中运行它，以获取下一步的指令文本。

```bash
openspec instructions proposal --change add-rate-limit   # 如何写一个产物
openspec instructions apply --change add-rate-limit      # 如何实施该 change
openspec instructions archive --change add-rate-limit    # 归档的输入
```

**参数**

| 参数 | 说明 |
|---|---|
| `artifact` | schema 里的产物 id（`spec-driven` 中为 `proposal`、`specs`、`design`、`tasks`），或保留字 `apply` 与 `archive`。 |

**选项**

| 参数 | 作用 |
|---|---|
| `--change <id>` | 要为其生成指令的 change。必填。 |
| `--schema <name>` | 覆盖 schema。否则从 `config.yaml` 自动检测。 |
| `--json` | 打印结构化对象而非文本。 |
| `--store <id>` | 用已注册的 store 作为 OpenSpec 根，而不是当前项目。 |

**输出**

产物形式打印一个指令块：任务、要写入的文件、怎么写、该产物的模板，以及完成它会解锁什么。

```
<artifact id="proposal" change="add-rate-limit" schema="spec-driven">

<task>
Create the proposal artifact for change "add-rate-limit".
Initial proposal document outlining the change
</task>

<output>
Write to: /Users/you/projects/my-app/openspec/changes/add-rate-limit/proposal.md
</output>

<instruction>
Create the proposal document that establishes WHY this change is needed.
...
```

`apply` 打印上下文文件、任务进度和工作指令：

```
## Apply: add-rate-limit
Schema: spec-driven

### Context Files
- proposal: /Users/you/projects/my-app/openspec/changes/add-rate-limit/proposal.md
- specs: /Users/you/projects/my-app/openspec/changes/add-rate-limit/specs/api/spec.md
- tasks: /Users/you/projects/my-app/openspec/changes/add-rate-limit/tasks.md

### Progress
1/3 complete

### Tasks
- [x] 1.1 Add rate limit middleware
- [ ] 1.2 Return 429 with Retry-After header
- [ ] 1.3 Add tests for burst traffic

### Instruction
Read context files, work through pending tasks, mark complete as you go.
Pause if you hit blockers or need clarification.

No project context or operation guidance configured.
```

缺少必需产物时，`apply` 改为报告 `### ⚠️ Blocked` 并列出它们。`archive` 打印 change 名称，以及配置里的项目上下文和操作指引；都没配置时只说明这一点。

`--json` 时每种形式返回一个对象。产物形式开头是：

```json
{
  "changeName": "add-rate-limit",
  "artifactId": "proposal",
  "schemaName": "spec-driven",
  "changeDir": "/Users/you/projects/my-app/openspec/changes/add-rate-limit",
  ...
```

随后是 `outputPath`、`existingOutputPaths`、完整的 `instruction` 与 `template` 字符串、`dependencies`、`unlocks` 和 `root`。`apply` 形式带 `contextFiles`、`progress`、`tasks`、`taskTrackingConfigured`、`state`（`blocked`、`ready`、`all_done`）和 `instruction`。

每个 `tasks` 条目带 `id`、`description`、`done`、`sourcePath` 和 `line`。`sourcePath` 是提供该任务的被跟踪文件的绝对路径。`line` 是该任务复选框在该文件中的行号（从 1 起）。`description` 是任务完整文本：折成多行的任务会以单行返回，并去掉末尾的 `\` 换行。

`taskTrackingConfigured` 始终是布尔值：schema 设置了非空的 [`apply.tracks`](schemas/schema-yaml.md#tracks) 时为 `true`，即使没有文件匹配；否则为 `false`。若匹配到的跟踪文件读不出来，`unavailableTrackingFiles` 含其绝对 `path` 和错误 `reason`。所有匹配文件都可读时该字段省略。可读文件仍会计入 `tasks` 与 `progress`，但在每个匹配文件都被读取之前，`state` 不会成为 `all_done`。

**退出码**

- `0`：已打印指令。
- `1`：未知产物、未知 change、未知 schema，或缺少 `--change`。每种错误都会列出有效值。

## openspec templates

打印某个 schema 各产物解析后的模板路径。

```bash
openspec templates          # 默认 schema：spec-driven
openspec templates --json   # 产物 id 到路径的映射
```

**选项**

| 参数 | 作用 |
|---|---|
| `--schema <name>` | 要解析的 schema。默认：`spec-driven`。 |
| `--json` | 打印产物 id 到模板路径的 JSON 映射。 |

**输出**

```
Schema: spec-driven
Source: package

proposal:
  /usr/local/lib/node_modules/@fission-ai/openspec/schemas/spec-driven/templates/proposal.md
specs:
  /usr/local/lib/node_modules/@fission-ai/openspec/schemas/spec-driven/templates/spec.md
design:
  /usr/local/lib/node_modules/@fission-ai/openspec/schemas/spec-driven/templates/design.md
tasks:
  /usr/local/lib/node_modules/@fission-ai/openspec/schemas/spec-driven/templates/tasks.md
```

`Source` 给出 schema 解析自何处：`project`（你项目里的 `openspec/schemas/`）、`user`（全局覆盖）或 `package`（CLI 内置）。项目优先于 user，user 优先于 package。

```json
{
  "proposal": {
    "path": "/usr/local/lib/node_modules/@fission-ai/openspec/schemas/spec-driven/templates/proposal.md",
    "source": "package"
  },
  "specs": {
    "path": "/usr/local/lib/node_modules/@fission-ai/openspec/schemas/spec-driven/templates/spec.md",
    "source": "package"
  },
  "design": {
    "path": "/usr/local/lib/node_modules/@fission-ai/openspec/schemas/spec-driven/templates/design.md",
    "source": "package"
  },
  "tasks": {
    "path": "/usr/local/lib/node_modules/@fission-ai/openspec/schemas/spec-driven/templates/tasks.md",
    "source": "package"
  }
}
```

**退出码**

- `0`：已打印路径。
- `1`：未知 schema。错误会列出可用 schema。

## openspec schemas

列出可用的工作流 schema。

```bash
openspec schemas          # 名称、描述、产物顺序
openspec schemas --json   # 机器可读，供 agent 使用
```

**选项**

| 参数 | 作用 |
|---|---|
| `--json` | 以 JSON 输出（供 agent 使用）。 |

**输出**

```
Available schemas:

  spec-driven
    Default OpenSpec workflow - proposal → specs → design → tasks
    Artifacts: proposal → specs → design → tasks
```

来自你项目的 schema 标为 `(project)`，全局覆盖标为 `(user override)`。

```json
[
  {
    "name": "spec-driven",
    "description": "Default OpenSpec workflow - proposal → specs → design → tasks",
    "artifacts": [
      "proposal",
      "specs",
      "design",
      "tasks"
    ],
    "source": "package"
  }
]
```

**退出码**

- `0`：已列出 schema。
- `1`：无法读取 schema 列表。

## openspec schema

查看、复刻或创建 schema（实验性）。每个子命令都会先在 stderr 打印 `Note: Schema commands are experimental and may change.`。

```bash
openspec schema which spec-driven          # 某个 schema 从哪里解析
openspec schema fork spec-driven my-flow   # 把 schema 复制进项目
openspec schema init my-schema             # 从零创建 schema
```

| 子命令 | 作用 |
|---|---|
| `which` | 显示某个 schema 的解析来源。 |
| `validate` | 检查 schema 的结构与模板。 |
| `fork` | 把现有 schema 复制进项目以便定制。 |
| `init` | 创建项目本地的 schema。 |

Schema 从三处解析，先匹配者胜：

| 来源 | 位置 |
|---|---|
| `project` | 当前项目里的 `openspec/schemas/`。 |
| `user` | `~/.local/share/openspec/schemas/`（遵循 `XDG_DATA_HOME` 与 Windows 的 `%LOCALAPPDATA%`）。 |
| `package` | 随 CLI 发布的 schema。`spec-driven` 在这里。 |

### openspec schema which

显示 CLI 会使用该 schema 的哪一份副本。

```bash
openspec schema which spec-driven
openspec schema which --all        # 所有 schema，按来源分组
```

**参数**

| 参数 | 说明 |
|---|---|
| `name` | 要查找的 schema。除非设置了 `--all`，否则必填。两者都没有时 which 以退出码 1 结束。 |

**选项**

| 参数 | 作用 |
|---|---|
| `--all` | 列出所有 schema 及其解析来源。 |
| `--json` | 以 JSON 打印解析结果。 |

**输出**

```
Schema: spec-driven
Source: package
Path: /usr/local/lib/node_modules/@fission-ai/openspec/schemas/spec-driven
```

高优先级副本遮蔽另一份时，`Shadows:` 段会列出被遮蔽的副本。`--json` 时：

```json
{
  "name": "my-flow",
  "source": "project",
  "path": "/Users/you/projects/my-app/openspec/schemas/my-flow",
  "shadows": []
}
```

未知名称以退出码 1 结束并列出可用 schema。

### openspec schema validate

检查 schema 的结构与模板。

```bash
openspec schema validate spec-driven   # 单个 schema，任意来源
openspec schema validate               # 所有项目本地 schema
```

它验证 `schema.yaml` 存在且可解析、结构符合 schema 格式、每个产物的模板文件都位于该 schema 的 `templates/` 目录内，以及依赖图没有环或未知引用（包括 `apply.requires` 里的）。`apply.tracks` 值若与某个产物的 `generates` 值不完全相等，会打印一行 `warning:` 但不使校验失败，因为此时 OpenSpec 无法判断那个文件属于哪个产物的进度。

**选项**

| 参数 | 作用 |
|---|---|
| `--json` | 打印结构化报告而非文本。 |
| `--verbose` | 打印每个校验步骤。 |

**输出**

```
✓ Schema 'spec-driven' is valid
```

不给名称时，每个项目 schema 在 `Validation Results:` 标题下一行。失败的 schema 列出问题，运行以退出码 1 结束：

```
✗ Schema 'my-schema' has errors:
  error: Template file 'tasks.md' not found for artifact 'tasks'
```

### openspec schema fork

把现有 schema 复制进项目，以便定制。

```bash
openspec schema fork spec-driven my-flow
```

**参数**

| 参数 | 说明 |
|---|---|
| `source` | 要复制的 schema，可来自任意来源位置。 |
| `name` | 副本名称。kebab-case（`my-workflow`）。默认：`<source>-custom`。 |

**选项**

| 参数 | 作用 |
|---|---|
| `--force` | 覆盖已存在的目标 schema。 |
| `--json` | 以 JSON 打印结果。 |

**输出**

```
✔ Forked 'spec-driven' to 'my-flow'

Source: /usr/local/lib/node_modules/@fission-ai/openspec/schemas/spec-driven (package)
Destination: /Users/you/projects/my-app/openspec/schemas/my-flow
```

复刻结果落在 `openspec/schemas/`，其 `schema.yaml` 里的 `name:` 字段会被改写为新名称：

```
openspec/schemas/my-flow/
├── schema.yaml
└── templates/
    ├── design.md
    ├── proposal.md
    ├── spec.md
    └── tasks.md
```

目标已存在即报错，除非传 `--force`。保留源名称的复刻会遮蔽原 schema。

### openspec schema init

用起始模板创建项目本地的 schema。

```bash
openspec schema init my-schema --description "Lightweight flow" --artifacts proposal,tasks
```

在交互式终端里既没 `--description` 也没 `--artifacts` 时，init 会提示输入描述、勾选产物，以及是否把该 schema 设为项目默认。终端之外则使用下面的默认值。

**参数**

| 参数 | 说明 |
|---|---|
| `name` | 新 schema 的名称。kebab-case（`my-workflow`）。 |

**选项**

| 参数 | 作用 |
|---|---|
| `--description <text>` | schema 描述。默认：`Custom workflow schema for <name>`。 |
| `--artifacts <list>` | 逗号分隔的产物 id，取自 `proposal`、`specs`、`design`、`tasks`。默认：全部四个。 |
| `--default` | 把 `schema: <name>` 写入已有的 `openspec/config.yaml` 或 `openspec/config.yml`。两者都不存在时创建 `openspec/config.yaml`。新 change 将使用该 schema。 |
| `--no-default` | 跳过关于默认 schema 的提示。 |
| `--force` | 覆盖同名已有 schema。 |
| `--json` | 以 JSON 打印结果。 |

schema 创建与 `--default` 的配置更新是一次操作。若 OpenSpec 无法校验或写入配置，配置与任何已有 schema 都保持不变。

**输出**

```
✔ Created schema 'my-schema'

Schema created at: /Users/you/projects/my-app/openspec/schemas/my-schema

Artifacts: proposal, tasks
```

磁盘上的结构：

```
openspec/schemas/my-schema/
├── schema.yaml
└── templates/
    ├── proposal.md
    └── tasks.md
```

`schema.yaml` 把所选产物与其依赖连起来。包含 `tasks` 时还会得到一个跟踪 `tasks.md` 的 `apply` 阶段。用 `openspec new --schema my-schema` 使用该 schema。

## openspec store


## openspec store

创建并管理 store：注册在你机器上的独立 OpenSpec 仓库。

```bash
openspec store setup team-context --path ~/openspec/team-context   # 创建并注册
openspec store register ~/stores/design-system                     # 注册已有检出
openspec store list                                                # 查看已注册项
```

注册信息存放在每台机器各自的注册表中：`~/.local/share/openspec/stores/registry.yaml`；设置了 `XDG_DATA_HOME` 时为 `$XDG_DATA_HOME/openspec/stores/registry.yaml`。每个子命令都接受 `--json`，以打印结构化报告而非文本。缺少子命令或未知子命令时运行 `openspec store` 会以退出码 1 结束并列出子命令。

| 子命令 | 作用 |
|---|---|
| `setup [id]` | 创建 store 文件夹并注册它。 |
| `register [path]` | 注册已有的 store 文件夹。 |
| `unregister <id>` | 忘记注册。文件夹留在磁盘上。 |
| `remove <id>` | 忘记注册并删除文件夹。 |
| `list`（别名 `ls`） | 列出已注册的 store。 |
| `doctor [id]` | 检查已注册 store 的注册、元数据和 Git 状态。 |

### openspec store setup

创建 store 文件夹并注册它。

```bash
openspec store setup team-context --path ~/openspec/team-context
```

交互式终端里，setup 会提示缺失的名称和位置，并在创建任何东西前确认。终端之外，缺少名称或 `--path` 会以退出码 1 结束并给出该传的参数。对已注册的 store 重跑 setup 会报告 `Registry: already registered`。

当 `--path` 位于另一个 Git 仓库内时，setup 以 `store_setup_inside_git_repo` 报退出码 1，因为在那里初始化 store 会把一个仓库嵌进另一个仓库。`--no-init-git` 不创建仓库，因此跳过该检查。当你的主目录本身就是 Git 仓库（例如 dotfiles 仓库）时，用它把 store 保持在 `~/openspec/<id>`。

**参数**

| 参数 | 说明 |
|---|---|
| `id` | store 名称。它成为你传给 `--store` 的 id。 |

**选项**

| 参数 | 作用 |
|---|---|
| `--path <path>` | store 应存放的文件夹（`~` 会展开）。 |
| `--init-git` | 初始化 Git 仓库并生成首次提交。默认。 |
| `--no-init-git` | 跳过所有 Git 动作：不 init，不首次提交。 |
| `--remote <url>` | 记录在 `store.yaml` 中的规范克隆源。 |

**输出**

```
Store ready: team-context
Location: /Users/you/stores/team-context
OpenSpec root: ready
Registry: registered

Next: run normal OpenSpec commands against this store, for example:
  openspec new change <change-id> --store team-context
Share this store by committing and pushing it like any Git repo.
```

`--json` 报告创建了什么、注册在何处：

```json
{
  "store": {
    "id": "design-system",
    "root": "/Users/you/stores/design-system",
    "metadata_path": "/Users/you/stores/design-system/.openspec-store/store.yaml"
  },
  "registry": {
    "path": "/Users/you/.local/share/openspec/stores/registry.yaml",
    "registered": true,
    "already_registered": false
  },
  "git": {
    "is_repository": true,
    "initialized": true,
    "committed": true
  },
  "created_files": [
    "openspec/",
    "openspec/specs/",
    "openspec/changes/",
    "openspec/changes/archive/",
    "openspec/config.yaml",
    "openspec/specs/.gitkeep",
    "openspec/changes/archive/.gitkeep",
    ".openspec-store/store.yaml"
  ],
  "status": []
}
```

### openspec store register

注册已有的 store 文件夹，例如你克隆来的同事的 store。

```bash
openspec store register ~/stores/design-system
```

文件夹必须含有一个健康的 `openspec/` 根。存在 `.openspec-store/store.yaml` 时，register 复用记录的 id。没有它时，register 会在创建该元数据前询问。在交互式终端之外，改为传 `--yes`。一台机器每个 store id 只能注册一个检出。同一 id 下的第二个路径，或同一路径挂在第二个 id 下，都以退出码 1 结束。

**参数**

| 参数 | 说明 |
|---|---|
| `path` | 要注册的 store 文件夹（`~` 会展开）。必填。 |

**选项**

| 参数 | 作用 |
|---|---|
| `--id <id>` | store id。默认取元数据或文件夹名。 |
| `--yes` | 为健康的 OpenSpec 根确认创建 store 身份元数据。 |

**输出**

```
Store registered: design-system
Location: /Users/you/stores/design-system
OpenSpec root: ready
Registry: registered
```

`--json` 打印与 `store setup --json` 相同的文档形态。

### openspec store unregister

忘记注册。文件夹留在磁盘上。

```bash
openspec store unregister design-system
```

```
Unregistered store: design-system
Files kept at: /Users/you/stores/design-system
```

### openspec store remove

忘记注册并删除文件夹。

```bash
openspec store remove design-system --yes
```

交互式时 remove 会在删除前询问。使用 `--json` 或在交互式终端之外，删除需要 `--yes`：

```
Error: Pass --yes to delete store files non-interactively.
Fix: openspec store remove design-system --yes
```

当文件夹缺少匹配的 store 元数据，或其中含有另一个已注册的 store（例如以 Git submodule 引入的 store）时，remove 以退出码 1 结束且不删除任何东西。此时错误为 `store_remove_contains_registered_store`：先运行 `openspec store unregister <nested-id>`，或用 `openspec store unregister <id>` 忘记该 store 但不删文件。

**选项**

| 参数 | 作用 |
|---|---|
| `--yes` | 确认删除本地 store 文件夹。 |

**输出**

```
Removed store: design-system
Deleted: /Users/you/stores/design-system
```

### openspec store list

列出已注册的 store。`ls` 是别名。

```bash
openspec store list
```

```
OpenSpec stores (2)

ID              Location
design-system   /Users/you/stores/design-system
team-context    /Users/you/stores/team-context
```

没有任何注册时，list 打印 `No stores registered.` 以及接下来要运行的 setup 和 register 命令。

### openspec store doctor

检查已注册 store 的注册、元数据和 Git 状态。

```bash
openspec store doctor                # 所有已注册 store
openspec store doctor team-context  # 单个 store
```

**输出**

```
Store doctor

team-context
  Location: /Users/you/stores/team-context
  OpenSpec root: ok
  Metadata: ok
  Git: repository detected (commits: yes, uncommitted changes: no, remote: none)
  Issues: none
```

**退出码**

- `0`：报告已打印，即使某个 store 报告问题。
- `1`：报告无法运行（例如未知 store id）。

## openspec doctor

报告解析出的 OpenSpec 根的关系健康状况。

```bash
openspec doctor                       # 你 cwd 上方最近的 openspec/ 根
openspec doctor --store team-context  # 已注册的 store 作为根
```

doctor 是只读的：它从不克隆、同步或修复。它报告根是否健康，以及 `openspec/config.yaml` 声明的每个引用是否在本机可解析。你 cwd 上方没有根且未给 `--store` 时，它以退出码 1 结束并列出你已注册的 store。

**选项**

| 参数 | 作用 |
|---|---|
| `--store <id>` | 用已注册的 store 作为 OpenSpec 根，而不是当前项目。 |
| `--json` | 以 JSON 打印健康报告。 |

**输出**

```
Doctor

Root
  Location: /Users/you/projects/my-app
  OpenSpec root: ok

References
  - team-context: ok (/Users/you/stores/team-context)
```

用 `--store` 时，根就是该 store，报告会多一行 store：

```
Using OpenSpec root: team-context (/Users/you/stores/team-context)
Doctor

Root
  Location: /Users/you/stores/team-context
  OpenSpec root: ok
  Store: team-context (metadata ok)

References
  (none declared)
```

```json
{
  "root": {
    "path": "/Users/you/projects/my-app",
    "source": "nearest",
    "healthy": true,
    "status": []
  },
  "store": null,
  "references": [
    {
      "store_id": "team-context",
      "root": "/Users/you/stores/team-context",
      "status": []
    }
  ],
  "status": []
}
```

**退出码**

- `0`：报告已打印，包括列出问题的情况。
- `1`：没有解析出根（你 cwd 上方没有 `openspec/` 且未给 `--store`），或 `--store` id 未知。

## openspec context

打印解析出的 OpenSpec 根的工作上下文：该根，以及 `openspec/config.yaml` 声明的每个被引用 store，各自附带一条 fetch 命令。

```bash
openspec context                       # 你 cwd 上方最近的 openspec/ 根
openspec context --store team-context  # 已注册的 store 作为根
openspec context --json                # agent 简报
```

在本机无法解析的引用会归入 `Not available on this machine` 段，各自带一条修复办法。

**选项**



| 参数 | 作用 |
|---|---|
| `--store <id>` | 用已注册的 store 作为 OpenSpec 根，而不是当前项目。 |
| `--json` | 以 JSON 打印 agent 简报。 |
| `--code-workspace <path>` | 同时为该集合写一个 VS Code workspace 文件。 |
| `--force` | 覆盖已存在的 `--code-workspace` 文件。 |

**输出**

```
Working context for my-app (/Users/you/projects/my-app)

OpenSpec root
  my-app  /Users/you/projects/my-app

Referenced stores
  team-context  /Users/you/stores/team-context
    Fetch: openspec show <spec-id> --type spec --store team-context
```

用 `--store` 时，该 store 就是整个集合：

```
Using OpenSpec root: team-context (/Users/you/stores/team-context)
Working context for team-context (/Users/you/stores/team-context)

OpenSpec root
  team-context  /Users/you/stores/team-context

No references declared; the working set is this root alone.
```

```json
{
  "root": {
    "path": "/Users/you/projects/my-app",
    "source": "nearest",
    "role": "openspec_root"
  },
  "members": [
    {
      "role": "referenced_store",
      "id": "team-context",
      "path": "/Users/you/stores/team-context",
      "fetch": "openspec show <spec-id> --type spec --store team-context",
      "status": []
    }
  ],
  "status": []
}
```

**写入 workspace 文件**

`--code-workspace` 在你给的路径写一个 VS Code workspace 文件：根占一个文件夹，每个可用的被引用 store 占一个 `ref:<id>` 文件夹。不可用的引用被跳过，并在摘要行中点名，`Wrote /Users/you/projects/my-app/openspec.code-workspace (2 folders)`。摘要打印到 stderr，因此 `--json` 的 stdout 仍是一份 JSON 文档。文件已存在时以退出码 1 结束，除非传 `--force`。

```json
{
  "folders": [
    {
      "name": "my-app",
      "path": "/Users/you/projects/my-app"
    },
    {
      "name": "ref:team-context",
      "path": "/Users/you/stores/team-context"
    }
  ]
}
```

**退出码**

- `0`：报告已打印。
- `1`：没有解析出根（你 cwd 上方没有 `openspec/` 且未给 `--store`），或 `--code-workspace` 写入被拒绝。

## openspec workset

组合、保存并打开个人工作视图。workset 是一份已保存、有名字的文件夹列表，供你一起跨着工作。

```bash
openspec workset create checkout --member ~/projects/checkout-api --member web=~/projects/checkout-web
openspec workset list
openspec workset remove checkout --yes
```

| 子命令 | 作用 |
|---|---|
| `create [name]` | 组合并保存一份你选定的、有名字的文件夹工作视图。 |
| `list`、`ls` | 显示已保存的 workset 及其成员。 |
| `open <name>` | 在你的工具（编辑器窗口或 agent 会话）中打开已保存的 workset。 |
| `remove <name>` | 删除已保存的 workset（成员文件夹从不被触碰）。 |

workset 纯属本地：

- 状态存在一个文件夹里：`~/.local/share/openspec/worksets/`（设置了 `XDG_DATA_HOME` 时为 `$XDG_DATA_HOME/openspec/worksets/`；Windows 上为 `%LOCALAPPDATA%\openspec\worksets\`）。
- 不向成员文件夹写入任何东西，也不提交、不共享。
- 删掉那一个文件夹就抹去所有痕迹。

### openspec workset create

保存一份有名字的文件夹工作视图。

```bash
openspec workset create checkout \
  --member ~/projects/checkout-api \
  --member web=~/projects/checkout-web
```

交互式终端里，create 会提示补上参数没给的内容：名称、逐个文件夹、一个工具，然后问是否现在打开。终端之外，缺少名称或成员即报错。名称已保存永远是错误。先删除它。

**参数**

| 参数 | 说明 |
|---|---|
| `name` | workset 名称。kebab-case：小写字母、数字、单个连字符。交互式终端之外必填。 |

**选项**

| 参数 | 作用 |
|---|---|
| `--member <member>` | 成员文件夹，写成 `<path>` 或 `<name>=<path>`，可重复。第一个是主成员。路径必须是已存在的文件夹，标签默认取文件夹自身名。 |
| `--tool <id>` | 打开该 workset 时首选的工具。内置 id：`code`（VS Code）、`cursor`（Cursor）。`claude` 与 `codex` 暂时禁用。 |
| `--json` | 以 JSON 打印保存的 workset。 |

**输出**

```
Saved workset 'checkout' (2 members) to your machine.
Open it any time with: openspec workset open checkout
```

### openspec workset list

显示已保存的 workset 及其成员，按名称排序。

```bash
openspec workset list   # 别名：ls
```

**选项**

| 参数 | 作用 |
|---|---|
| `--json` | 以 JSON 打印 workset。 |

**输出**

每个 workset 一块：名称、它有的工具（若有），然后每个成员一行 `name  path`。什么都没保存时，list 打印 `No worksets saved. Create one with: openspec workset create`。

```
checkout
  checkout-api  /Users/you/projects/checkout-api
  web           /Users/you/projects/checkout-web
checkout-tool  (opens in VS Code)
  checkout-api  /Users/you/projects/checkout-api
```

`--json` 时：

```json
{
  "worksets": [
    {
      "name": "checkout",
      "members": [
        {
          "name": "checkout-api",
          "path": "/Users/you/projects/checkout-api"
        },
        {
          "name": "web",
          "path": "/Users/you/projects/checkout-web"
        }
      ]
    }
  ],
  "status": []
}
```

### openspec workset open

在你的工具中打开已保存的 workset。编辑器类工具（`code`、`cursor`）会得到一个生成的 `.code-workspace` 文件，窗口打开后命令即返回。CLI agent 类工具（`claude`、`codex`）本会接管这个终端并挂上每个成员。该流程正在重做，它们暂时禁用，所以目前 workset 在 IDE 中打开。

```bash
openspec workset open checkout                # 使用保存的工具，或弹提示
openspec workset open checkout --tool cursor  # 这一次临时用该工具
```

**参数**

| 参数 | 说明 |
|---|---|
| `name` | 要打开的 workset。 |

**选项**

| 参数 | 作用 |
|---|---|
| `--tool <id>` | 这一次临时用该工具打开。 |

既无 `--tool` 也无保存的工具时，open 会提示你选一个已安装的工具。在交互式终端之外则改为以退出码 1 结束。

- 已不存在的成员文件夹会被跳过并警告。主成员缺失时，下一个存活的成员成为本次打开的主成员。一个成员文件夹都不存在时，打开失败。
- `--json` 被拒绝：open 把终端交给工具，没有 JSON 模式。
- 启动失败时，错误末尾给出手动路径：workspace 文件的路径和成员列表。

**退出码**

- 与工具一致：命令以工具自身的退出码结束，信号则变成 `128+n`（Ctrl-C 后为 `130`）。
- `1`：未知 workset、没有可用成员文件夹，或没有可用工具。

### openspec workset remove

删除已保存的 workset 及其生成的 `.code-workspace` 文件。成员文件夹从不被触碰。

```bash
openspec workset remove checkout --yes
```

交互式终端里，remove 会展示该 workset 并请你确认。使用 `--json` 或在终端之外时需要 `--yes`，没有则以退出码 1 结束。

**选项**

| 参数 | 作用 |
|---|---|
| `--yes` | 非交互式确认删除。 |
| `--json` | 以 JSON 打印删除结果。 |

**输出**

```
Removed workset 'checkout'. Member folders were not touched.
```

## openspec version

报告正在运行的 OpenSpec 版本，以及这份副本是如何安装的。

```bash
openspec version                 # 本地版本与安装详情
openspec version --json          # 结构化本地报告
openspec version --check         # 同时检查更新
openspec version --check --json  # 结构化本地与更新报告
```

不带 `--check` 时，该命令是本地操作，不发网络请求。它可在 OpenSpec 项目之外运行。已有的 `openspec --version` 参数仍是最短写法，只打印裸版本号。

**选项**

| 参数 | 作用 |
|---|---|
| `--json` | 打印一份带版本的 JSON 文档而非文本。 |
| `--check` | 检查是否有更新版本。npm、项目与源码安装会请求配置的 npm 源。独立安装改为请求 GitHub releases（见下文）。 |

**输出**

全局 npm 安装时：

```text
OpenSpec 1.13.2 (npm, global)
```

安装范围是 `global`、`project`、`temporary`（如 npx 这类临时运行器）、`source`（检出）或 `standalone`（[独立安装](../start/installation.md#install)）。无法识别的详情 OpenSpec 会省略，而不是猜测。

`--json` 把未知详情保留为显式 `null`：

```json
{
  "schemaVersion": 1,
  "version": "1.13.2",
  "install": {
    "location": "/opt/homebrew/lib/node_modules/@fission-ai/openspec",
    "packageManager": "npm",
    "scope": "global"
  }
}
```



带 `--check` 时，若有可用更新，会加上最新版本号，并在 OpenSpec 能为该安装确定安全命令时附上该命令：

```text
OpenSpec 1.13.2 (npm, global)
Update available: 1.14.0
  npm install -g @fission-ai/openspec@latest
```

```json
{
  "schemaVersion": 1,
  "version": "1.13.2",
  "install": {
    "location": "/opt/homebrew/lib/node_modules/@fission-ai/openspec",
    "packageManager": "npm",
    "scope": "global"
  },
  "update": {
    "status": "available",
    "latest": "1.14.0",
    "command": "npm install -g @fission-ai/openspec@latest",
    "canSelfUpgrade": true
  }
}
```

更新状态取值：

| 状态 | 含义 |
|---|---|
| `available` | 可以安装一个比当前版本更新的安全版本。 |
| `current` | 检查完成，未发现更新版本。 |
| `disabled` | 设置了 `OPENSPEC_NO_UPDATE_CHECK`，或（仅 npm 安装）注册源覆盖被拒绝。`latest` 为 `null`。 |
| `offline` | 注册源或 GitHub 不可用、拒绝请求（例如限流），或返回不可用的响应。`latest` 为 `null`。 |

对独立安装，更新命令是 `openspec install`，检查范围与该命令能取到的一致：GitHub 上附带 `SHA256SUMS` 的最新稳定版本。几分钟前刚发布、文件还没挂上的版本不会被推荐。npm 注册源设置对此检查不适用。

因为 `--check` 是显式请求，即使遥测关闭（`DO_NOT_TRACK`、`OPENSPEC_TELEMETRY=0`、`telemetry.enabled: false`）以及在 CI 中也会运行。只有 `OPENSPEC_NO_UPDATE_CHECK` 能关掉它，或对 npm 安装而言，被拒绝的非 HTTPS 注册源覆盖。`openspec update` 里的后台检查对这些情况仍保持关闭。禁用与离线检查仍以退出码 0 结束，因为更新可用性只是建议性的。该命令从不升级 OpenSpec；`canSelfUpgrade` 只报告现有的 `openspec update` 路径能否安全升级这份副本。

**退出码**

- `0`：本地报告已打印，包括禁用或离线的更新检查。
- `1`：命令语法无效，例如不支持的 `--upgrade` 参数。

## openspec install

安装独立版 `openspec`。从 npm 或 Homebrew 安装运行时用它切换，从独立安装运行时用它就地升级。

```bash
openspec install          # 最新版本
openspec install 1.15.0   # 指定版本
```

它运行[安装脚本](../start/installation.md#install)，该脚本挑出文件已全部挂上的最新版本与适配你机器的文件，并用该版本的 `SHA256SUMS` 校验：

- **从包管理器安装时**：安装到 `~/.local/bin`（Windows：`%LOCALAPPDATA%\Programs\openspec`），并打印移除旧副本的命令，例如 `npm uninstall -g @fission-ai/openspec`。它从不自行移除那份副本。
- **从独立安装升级时**：在原位以其自身名称替换正在运行的文件。

之后它会说明 `openspec` 现在运行的是哪份副本，因为 PATH 上更靠前的包管理器副本在你移除它之前仍会继续运行。

**参数**

| 参数 | 说明 |
|---|---|
| `version` | 要安装的版本，如 `1.15.0`。可选，默认最新。 |

`OPENSPEC_INSTALL_DIR` 与 `OPENSPEC_INSTALL_NAME` 可改选其他文件夹或文件名。

**退出码**

- `0`：已安装。
- `1`：该版本不是发布版本，或下载、安装失败。你当前的副本保持原样。

## openspec feedback

提交关于 OpenSpec 的反馈。

```bash
openspec feedback "Validate output is hard to scan"
openspec feedback "Archive fails on Windows" --body "Steps: init, propose, archive. Error: EPERM."
```

CLI 通过你的 `gh` CLI 把你的消息作为 GitHub issue 提交到 `Fission-AI/OpenSpec` 仓库。标题成为 `Feedback: <message>`。正文使用 bug 表单的标题结构：你的消息放在 `What happened` 下，`--body` 文本放在 `Details` 下，另有一个 `Minimal steps to reproduce` 段请你补上复现步骤，因为 CLI 填不了。页脚加上 CLI 版本、平台和时间戳。issue 打上 `feedback` 标签。若仓库没定义该标签，CLI 会不带标签重试并说明。

**参数**

| 参数 | 说明 |
|---|---|
| `message` | 一行摘要。成为 issue 标题。必填。 |

**选项**

| 参数 | 作用 |
|---|---|
| `--body <text>` | 加到 issue 正文的详细描述。 |

**输出**

成功时：

```
✓ Feedback submitted successfully!
Issue URL: https://github.com/Fission-AI/OpenSpec/issues/1234
```

未安装 `gh`，或 `gh` 未登录时，不提交任何东西。CLI 在 `--- FORMATTED FEEDBACK ---` 标记之间打印你格式化后的反馈，然后给出一个链接，打开 bug 报告表单并预填标题、发生了什么（你的消息与 `--body` 文本）、CLI 版本和环境（平台与 Node 版本）。其余表单你在浏览器里完成。未登录路径会加一句 `To auto-submit in the future: gh auth login`。

**退出码**

- `0`：issue 已创建，或走了手动提交兜底（没有 `gh`，或 `gh` 未登录）。
- `1`：未给消息。
- `gh` 自身的退出码：`gh` 在认证后失败（网络、限流、issue 功能被禁用）。CLI 会先重新打印你的反馈和手动提交 URL。

## openspec completion

安装或生成 shell 补全。

```bash
openspec completion install        # 检测你的 shell，安装，配置启动文件
openspec completion generate zsh   # 把脚本打印到 stdout
```

支持的 shell：`zsh`、`bash`、`fish`、`powershell`。每个子命令都接受一个可选的 shell 参数。省略时 CLI 从环境检测你的 shell。

| 子命令 | 作用 |
|---|---|
| `generate [shell]` | 把补全脚本打印到 stdout。 |
| `install [shell]` | 写入脚本并配置你的 shell 启动文件。 |
| `uninstall [shell]` | 移除脚本与配置块。 |

用 Nix 安装时补全已就绪：flake 包在标准位置带上了 Bash、Fish 和 Zsh 脚本，因此不需要 `install`（见[安装](../start/installation.md#nix)）。

### openspec completion generate

打印脚本，不写任何文件。

```
#compdef openspec

# Zsh completion script for OpenSpec CLI
# Auto-generated - do not edit manually

_openspec() {
  local context state line
  typeset -A opt_args
...
```

### openspec completion install

写入脚本并编辑你的 shell 配置。配置编辑位于 `# OPENSPEC:START` 与 `# OPENSPEC:END` 标记之间。已有脚本会先备份（`.backup-<timestamp>` 副本）。

| Shell | 脚本位置 | 编辑的配置 |
|---|---|---|
| zsh | `~/.zsh/completions/_openspec` | `ZDOTDIR` 是绝对路径时为 `$ZDOTDIR/.zshrc`，否则 `~/.zshrc` |
| bash | `~/.local/share/bash-completion/completions/openspec` | `~/.bashrc` |
| fish | `~/.config/fish/completions/openspec.fish` | 无：fish 会自动加载。 |
| powershell | 你的 profile 旁的 `OpenSpecCompletion.ps1` | `$PROFILE` |

装了 Oh My Zsh 时，脚本改放到 `$ZSH_CUSTOM/completions/_openspec`（默认 `~/.oh-my-zsh/custom/completions/_openspec`）。

相对路径或以 `~` 开头的 `ZDOTDIR` 会被忽略，改为编辑 `~/.zshrc`。脚本已是最新时再次运行 install，仍会把配置块加到 zsh 实际读取的那个 `.zshrc`。

**选项**

| 参数 | 作用 |
|---|---|
| `--verbose` | 同时打印安装路径、备份路径，以及编辑了哪个配置文件。 |

**输出**

```
✓ Completion script installed and .zshrc configured successfully

Restart your shell or run: exec zsh
```

### openspec completion uninstall

移除脚本和带标记的配置块。它在改动你的配置前会询问（默认：否）。

对 zsh，它会清理 install 编辑的那个 `.zshrc`；若旧版本在 `ZDOTDIR` 下往 `~/.zshrc` 留过块，也会一并清理。某个块无法移除时，uninstall 会点名该文件并以退出码 1 结束。

**选项**

| 参数 | 作用 |
|---|---|
| `-y, --yes` | 跳过确认提示。 |

**输出**

```
✓ Completion script removed from /Users/you/.zsh/completions/_openspec. Removed OpenSpec configuration from ~/.zshrc
```

**退出码**

- `0`：脚本已生成、安装或移除。取消的卸载也以 0 结束。
- `1`：shell 不受支持或未检测到，或安装、卸载某步失败。

## openspec change

`show`、`list`、`validate` 的已弃用名词形式。每次运行都会警告并指向动词前置命令，然后照旧执行：

```
Warning: The "openspec change ..." commands are deprecated. Prefer verb-first commands (e.g., "openspec list", "openspec validate --changes").
Warning: "openspec change list" is deprecated. Use "openspec list".
add-rate-limit
```

| 已弃用 | 改用 |
|---|---|
| `openspec change show <name>` | `openspec show <name>` |
| `openspec change list` | `openspec list` |
| `openspec change validate <name>` | `openspec validate <name>`（所有 change：`openspec validate --changes`） |

各参数见动词前置章节。

## openspec spec

`show`、`list`、`validate` 的已弃用名词形式。每次运行都会警告并指向动词前置命令，然后照旧执行：

```
Warning: The "openspec spec ..." commands are deprecated. Prefer verb-first commands (e.g., "openspec show", "openspec validate --specs").
api
```

| 已弃用 | 改用 |
|---|---|
| `openspec spec show <id>` | `openspec show <id>` |
| `openspec spec list` | `openspec list --specs` |
| `openspec spec validate <id>` | `openspec validate <id>`（所有 spec：`openspec validate --specs`） |

各参数见动词前置章节。
