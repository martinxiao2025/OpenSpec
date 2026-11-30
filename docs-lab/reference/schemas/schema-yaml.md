# schema.yaml

> 一个 schema 定义的全部字段，供阅读或编写时参考。

`schema.yaml` 列出一个工作流要创建的规划文件，同时定义它们的顺序以及向实施阶段的交接。

<a id="location"></a>
## 位置

项目 schema 位于 `openspec/schemas/<name>/`：

```text
openspec/schemas/review-first/
├── schema.yaml
└── templates/
    ├── proposal.md
    └── tasks.md
```

OpenSpec 会在三个地方查找这个目录，第一个匹配到的胜出。

| 副本 | 目录 |
|---|---|
| **1. 项目** | `<project>/openspec/schemas/<name>/` |
| **2. 用户，macOS 与 Linux** | `~/.local/share/openspec/schemas/<name>/` |
| **2. 用户，Windows** | `%LOCALAPPDATA%\openspec\schemas\<name>\` |
| **3. 包内** | 随 CLI 一起安装的 schemas |

如果设置了 `XDG_DATA_HOME`，用户目录在所有平台上都会移到 `$XDG_DATA_HOME/openspec/schemas/<name>/`。

目录名是 `--schema`、`config.yaml` 和 [`.openspec.yaml`](../configuration/change-metadata.md#schema) 使用的查找键。如果 `name` 字段与目录名不同，OpenSpec 查找时仍使用目录名。

[`openspec schema which <name>`](../cli.md#openspec-schema-which)会打印当前生效的目录，以及它遮蔽的低优先级副本。

## 顶层字段

| 字段 | 约定 |
|---|---|
| `name` | **必填**。一个非空字符串，存为 schema 名。查找仍使用目录名。 |
| `version` | **必填**。一个正整数，存为 schema 修订号。该值不改变 OpenSpec 的行为。 |
| `description` | 可选字符串，由 `openspec schemas` 打印。没有值就没有描述。 |
| `artifacts` | **必填**。一个非空的[产物条目](#artifact-fields)列表。 |
| `apply` | 可选的 [apply 设置](#apply-fields)。没有该块时，OpenSpec 使用 [apply 默认值](#apply-defaults)。 |

<a id="artifact-fields"></a>
## 产物字段

`artifacts` 下的每个条目定义一个规划文件或一组文件。

| 字段 | 约定 |
|---|---|
| `id` | **必填**。唯一的非空字符串，用于依赖、项目规则、命令和 apply 设置。 |
| `generates` | **必填**。相对路径或 glob，告诉智能体把产物写到 change 文件夹里的哪个位置。 |
| `description` | **必填**。字符串，在发给智能体的指令里标识该产物。 |
| `template` | **必填**。指向 schema 的 `templates/` 文件夹里该产物格式的相对路径。 |
| `instruction` | 可选指引，告诉智能体要产出什么内容。 |
| `requires` | 必须先完成的产物 ID 列表。默认：`[]`。 |

### `generates`

路径从 change 文件夹开始。对一个名为 `add-auth` 的 change：

```yaml
generates: proposal.md
```

产物会写到这里：

```text
openspec/changes/add-auth/proposal.md
```

glob 可以匹配多个文件：

```yaml
generates: specs/**/*.md
```

这会匹配 `openspec/changes/add-auth/specs/` 下的 Markdown 文件。

OpenSpec 在 `generates` 里识别这些 glob 形式：

- **通配符与字符类**：包含 `*`、`?` 或 `[` 的值，例如 `specs/**/*.md` 和 `review-[ab].md`。
- **花括号展开**：如 `review-{api,ui}.md` 这样的备选，以及 `file-{1..3}.md` 这样的范围。
- **扩展 glob（extglob）**：如 `@(proposal|design).md`、`+(proposal|design).md` 和 `!(proposal|design).md`。

**字面文件名**：单独的句首 `!` 并不会构成 glob。要指定名为该字面值的文件，请写 `generates: '!review.md'`。像 `(proposal|design).md` 这样的普通圆括号、以及 `review-{api}.md` 这样的单元素花括号，同样按字面处理。

OpenSpec 会拒绝绝对路径、包含 `..` 段的路径，以及花括号或圆括号嵌套超过 16 层的 glob，例如 `{a,{b,{c,...}}}`。真实模式一两层就够了。它也会拒绝展开后超过 1,024 个模式的 glob，例如重复十一次的 `{a,b}`，或 `file-{1..5000}.md` 这样的范围。错误信息为 `Artifact output pattern expands to more than 1024 patterns`。真实模式只会展开成少数几个。

#### 完成判定

OpenSpec 只检查输出是否存在，不读取文件内容来判断产物是否完成。

| `generates` 值 | 何时算完成 |
|---|---|
| `proposal.md` | 该文件存在。 |
| `specs/**/*.md` | glob 至少匹配到一个文件。 |

### `template`

路径从 schema 的 `templates/` 文件夹开始。在 `review-first` schema 里：

```yaml
template: proposal.md
```

OpenSpec 会读取这个文件：

```text
openspec/schemas/review-first/templates/proposal.md
```

OpenSpec 把模板内容作为输出格式交给智能体，不会把模板复制进 change 文件夹。

OpenSpec 会拒绝绝对路径和包含 `..` 段的路径。

### `requires`

- **依赖**：`requires` 里的每个 ID 都必须指向同一 schema 中的另一个产物。
- **就绪状态**：一个产物在其所有依赖完成后才会就绪。
- **非法图**：缺失的 ID、重复的 ID 和依赖成环都会导致校验失败。
- **并列**：多个产物同时就绪时，它们在 `artifacts` 中的顺序决定 OpenSpec 先返回哪个。

<a id="apply-fields"></a>
## Apply 字段

`apply` 定义实施开始前必须存在什么。

| 字段 | 约定 |
|---|---|
| `requires` | **必填**。在 apply 指令就绪前必须存在的产物列表，非空。 |
| `tracks` | 可选，指向 change 文件夹里 Markdown 任务文件的相对路径或 glob。默认：`null`。 |
| `instruction` | 可选指引，在 apply 就绪时发给智能体。默认使用 OpenSpec 的内置指引。 |

产物的 `requires` 控制规划顺序，`apply.requires` 控制 apply 指令何时就绪。

### `tracks`

路径从 change 文件夹开始。对一个名为 `add-auth` 的 change，`tracks: tasks.md` 读取：

```text
openspec/changes/add-auth/tasks.md
```

像 `tracks: "**/tasks.md"` 这样的 glob 会读取每个匹配文件，例如 `backend/tasks.md` 和 `frontend/tasks.md`。OpenSpec 会合并它们的任务和进度。请让产物的 `generates` 字段使用相同的值，好让状态和清单跟踪同一批文件。`generates` 的花括号限制（16 层深、展开 1,024 个模式）在这里同样适用。

如果没有文件匹配，或匹配文件里没有带任务文本的复选框，apply 会保持阻塞。OpenSpec 识别这些复选框形式：

```markdown
- [ ] Pending task
- [x] Completed task
* [X] Completed task
+ [ ] Pending task
1. [ ] Pending task
2) [x] Completed task
```

任何 Markdown 列表标记都可以：`-`、`*`、`+`，或最多九位数字后跟 `.` 或 `)`。允许前导空格。任务文本可以折行到下面几行。OpenSpec 会把这些折行读作任务的一部分，直到遇到空行、标题、代码围栏或另一个列表项。[spec-driven 页面的 tasks.md 一节](spec-driven/index.md#tasksmd)定义了默认 schema 产出的更严格格式。

被跟踪的文件决定 apply 状态：

- **`blocked`**：没有文件匹配，或没有可读文件包含带任务文本的复选框。
- **`ready`**：至少有一个任务待完成，或有匹配文件无法读取而另一个文件提供了任务。
- **`all_done`**：所有被跟踪任务都已勾选，且所有匹配文件都已读取。

如果某个匹配文件无法读取，apply 会保留可读文件中的任务和进度，但不会把 change 标为 `all_done`。[apply 的 JSON 输出](../cli.md#openspec-instructions)会指明每个不可用文件及其原因。

OpenSpec 会拒绝绝对路径和包含 `..` 段的路径。

<a id="apply-defaults"></a>
### Apply 默认值

| 行为 | 默认 |
|---|---|
| 必需产物 | schema 中的全部产物 |
| 进度跟踪 | 无被跟踪文件 |
| 智能体指引 | 内置 apply 指引 |

## 完整示例

```yaml
name: review-first
version: 1
description: Proposal and implementation checklist

artifacts:
  - id: proposal
    generates: proposal.md
    description: Why the change is needed and what it affects
    template: proposal.md
    instruction: |
      Explain the problem, the proposed change, and its impact.
    requires: []

  - id: tasks
    generates: tasks.md
    description: Trackable implementation checklist
    template: tasks.md
    instruction: |
      Break the approved proposal into ordered implementation tasks.
    requires:
      - proposal

apply:
  requires:
    - tasks
  tracks: tasks.md
  instruction: |
    Work through the pending tasks and mark each one complete.
```

## 校验

[`openspec schema validate <name>`](../cli.md#openspec-schema-validate)会检查：

- 字段类型和必填字段
- 相对路径
- 产物 ID、依赖和成环
- `apply.requires` 的 ID：每个都必须是该 schema 中的产物
- 模板文件

`apply.requires` 含未知 ID 的 schema 无法加载，因此每个用到它的命令都会报错。

当 `apply.tracks` 与某个产物的 `generates` 值不完全相等时，校验会警告但不失败。OpenSpec 通过比较这两个字符串来找到被跟踪的产物，否则它无法判断该文件属于哪个产物的进度。这包括 `task.md` 这样的拼写错误，也包括 `tracks: tasks/main.md` 对 `generates: tasks/*.md` 的情况——glob 确实产出了该文件，但字符串仍不相同。无论哪种情况，apply 都会继续读取该文件，但 `openspec list` 和 `openspec status` 统计的是 `tasks.md`。

校验抓不到这些错误：

| 错误 | 后果 |
|---|---|
| 字段拼错，例如 `instrution` | OpenSpec 忽略它，校验不会报告拼写错误。 |
| `name` 与 schema 目录不同 | 校验通过。OpenSpec 查找时仍使用目录名。 |
