# CLI 设置（config.json）

> config.json 的每个字段：openspec CLI 在你机器上的行为。

## 位置

CLI 把机器级设置保存在 macOS 和 Linux 的 `~/.config/openspec/config.json`，Windows 的 `%APPDATA%\openspec\config.json`。在所有平台上，只要设置了 `$XDG_CONFIG_HOME`，它都优先。`openspec config` 命令负责读取和编辑它。

## 字段

| 键 | 类型 | 必填 | 作用 |
| --- | --- | --- | --- |
| `profile` | string：`core` 或 `custom` | 否 | 决定 `openspec init` 安装哪套工作流 |
| `delivery` | string：`both`、`skills` 或 `commands` | 否 | 2.0 中已弃用：仍会读取，但不再改变任何东西 |
| `workflows` | 字符串列表 | 否 | `custom` profile 安装的工作流列表 |
| `featureFlags` | map：开关 → 布尔值 | 否 | 布尔型功能开关 |
| `defaultStore` | string | 否 | 机器级的后备 store，用于根解析 |
| `skillsScope` | string：`global` 或 `project` | 否 | 项目里还没有 skills 时，`openspec init` 把它们装到哪 |
| `openers` | map：工具 id → 设置 | 否 | workset 可以在哪些工具中打开，以及各自的启动方式 |
| `telemetry` | map | 否 | 遥测退出开关、匿名 id 和提示已读状态 |

### profile

`openspec init` 安装哪套工作流。默认 `core`：propose、explore、apply、update、sync 和 archive。设为 `custom` 时，改按 `workflows` 列表安装。

### delivery

在 OpenSpec 2.0 中已弃用，因为 2.0 只安装 skills。该值仍被接受并读取，所以旧配置依然有效，但它不再改变 `init` 和 `update` 安装什么。默认 `skills`。在 1.x 里，它用于在 skills、斜杠命令或两者之间选择（见[升级到 2.0](../../help/upgrade-to-2.md)）。

### workflows

`custom` profile 安装的工作流；当 profile 为 `core` 时忽略。合法 id：`propose`、`explore`、`new`、`continue`、`apply`、`update`、`ff`、`sync`、`archive`、`bulk-archive`、`verify`、`onboard`。

### featureFlags

按开关名索引的布尔开关，用 `openspec config set featureFlags.<flag> true` 设置。目前 CLI 不读取任何开关。

### defaultStore

用于根解析的机器级后备 store id，仅当 `--store` 参数、本地 `openspec/`、项目 `store:` 指针都无法解析时才会被查询。完整的优先级阶梯见[根解析](../../multi-repo/stores.md#where-artifacts-get-created-when-using-stores)。

### skillsScope

执行 `openspec config set skillsScope project`，可让本机新建的仓库把 skills 留在项目里。默认是 `global`。已有 skills 的项目保持不变。切换某个仓库见[项目配置](../../start/setup.md#install-the-skills-once-for-every-project)。

### openers

workset 可以打开的工具，按工具 id 索引。在终端里用 `openspec config edit` 编辑全局 `config.json` 中的 `openers`。

| 字段 | 约定 |
| --- | --- |
| `style` | `workspace-file` 或 `attach-dirs`。新工具必填；内置工具可选。 |
| `label` | 工具选择器中显示的非空字符串。新工具默认取 id。 |
| `command` | 非空的可执行文件名或路径。新工具默认取 id。参数放在 `args` 里，不要写进这个字符串。 |
| `args` | 字符串数组，在 workspace 文件或 attach 参数之前传入。新工具默认为 `[]`。 |
| `attach_flag` | 非空字符串，在 `attach-dirs` 下与每个成员路径配对。新工具默认为 `--add-dir`。`workspace-file` 下忽略。 |

**内置工具覆盖：** `code`、`cursor`、`claude` 和 `codex` 会保留你省略的任何字段。设置 `args` 会替换整个参数列表；`[]` 会清空它。

**启动方式：** `workspace-file` 把生成的 `.code-workspace` 路径传给可执行文件。`attach-dirs` 为每个成员传入一对 flag/路径，包括主成员。

**可用性：** `attach-dirs` 打开器（包括 Claude Code 和 Codex）默认停用。你无法用 `--tool` 选择或保存它们，OpenSpec 也会拒绝打开已经指定了这类打开器的 workset。配置覆盖无法启用 `attach-dirs` 启动方式。

**校验：** 未知字段、类型错误，以及没有 `style` 的新工具，会在 workset 命令读取打开器表时报错。

下面的示例新增 VS Code Insiders，并在内置 VS Code 打开器每次启动时传入 `--new-window`：

```json
{
  "openers": {
    "code-insiders": {
      "style": "workspace-file",
      "label": "VS Code Insiders"
    },
    "code": {
      "args": ["--new-window"]
    }
  }
}
```

对应的 `code-insiders` 或 `code` 可执行文件必须已安装并在 `PATH` 中可用。

### telemetry

CLI 会保存你的匿名 id 以及首次运行提示是否展示过。把 `telemetry.enabled` 设为 `false` 可关闭遥测。你也可以在环境里用 `OPENSPEC_TELEMETRY=0` 或 `DO_NOT_TRACK=1` 退出。

## 示例

一份填好的 config.json：

```json
{
  "profile": "core",
  "featureFlags": {},
  "telemetry": {
    "anonymousId": "5f8a2c1e-4b6d-4f9a-9c3d-7e1b2a8d4c6f",
    "noticeSeen": true
  }
}
```
