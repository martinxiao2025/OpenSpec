---
name: openspec-continue-change
description: 通过创建下一个产物继续推进某个 OpenSpec change。当用户想推进 change、创建下一个产物或继续工作流时使用。用户说「openspec continue」或「opsx continue」时也使用。
allowed-tools: Bash(openspec:*)
license: MIT
compatibility: Requires openspec CLI.
metadata:
  author: openspec
  version: "1.0"
---

通过创建下一个产物继续推进某个 change。

**Store 选择：** 如果用户点名了某个 store（store 是本机已注册的独立 OpenSpec repo），或工作就住在其中，先运行 `openspec store list --json` 发现已注册的 store id，然后在读写 specs 与 changes 的命令（`new change`、`status`、`instructions`、`lifecycle actions`、`list`、`show`、`validate`、`archive`、`doctor`、`context`、`schemas`、`view`）上带 `--store <id>`。一旦选定，在本工作流余下的部分把 `--store <id>` 视为粘性参数。下文这些命令所有不带范围的示例都是简写：运行之前先补上该参数。例如运行 `openspec status --change "<name>" --json --store "<id>"`，而不是下面展示的不带范围形式。其他命令不接受该参数。命令打印的提示已经带着它；在后续命令里继续保留。没有 store 时，命令作用于最近的本地 `openspec/` 根。

**项目检查：** 这些步骤假定项目已经在用 OpenSpec。在第一个会写入任何东西的步骤（`new change`、`archive`、`sync specs`，或撰写产物文件）之前，先确认项目有根：运行 `openspec list --json`（已选中 store 时带 `--store <id>`，此时 store 就是根）并读取 `root`。有 root 对象说明项目已配置；`"root": null` 说明没有 —— 这里不存在 `openspec/` 目录，`openspec new change` 这类写入会顺手造一个出来。该命令同时以非零退出，这是它在回答问题而不是 CLI 坏了，所以请读 JSON，而不是重试或绕开。

有一种 `"root": null` 与配置无关：当 `status` 的错误消息以 `Declared in` 或 `Invalid store declaration in` 开头，并点名本项目的 `openspec/config.yaml`（或 `config.yml`）时，说明该项目确实通过它声明的 store 在用 OpenSpec，只是本机解析不了（store 未注册，或 `store:` 行写法有误）。不要把它当成未初始化而跳过下面的分支：在写入之前停下，把该错误的 `message` 与 `fix` 展示给用户。

否则，在没有根的情况下，接下来怎么做取决于这个工作流是怎么被触达的：

- **自动选中**：你自己选了这个工作流，用户没有点名 OpenSpec、没有点名这个技能、也没有按名称调用它。请停止使用 OpenSpec，按没有安装 OpenSpec 的常规方式回答请求。不要请用户去配置任何东西，也不要提 OpenSpec 配置。
- **明确的 OpenSpec 请求**：用户点名了 OpenSpec、点名了这个技能，或按名称调用它。在写入之前停下并询问如何继续：为本项目做配置（`openspec init`）、指向他们已有的 store（`--store <id>`），或本次请求不使用 OpenSpec 继续。等他们回答。

两种分支下都不要顺手造根：用户没要求就不要运行 `openspec init`，不要手工创建 `openspec/` 文件，也不要让某条命令替你创建。

**Input**: 可选指定 change 名称。省略时先看能否从对话上下文推断。若含糊或有歧义，必须提示可选的 change。

**步骤**

1. **选 change**

   提供了名称就用它。否则：
   - 用户提到过某个 change 就从对话上下文推断
   - 只有一个进行中的 change 就自动选中
   - 有歧义就运行 `openspec list --json` 拿到按最近修改排序的可选 change，让用户选一个

   提示时，把最近修改的前 3-4 个 change 作为选项，展示：
   - change 名称
   - 状态（例如「0/5 个任务」「已完成」「无任务」）
   - 最近修改时间（取自 `lastModified` 字段）

   把最近修改的那个标为「（推荐）」，因为它多半就是用户想继续的。

   始终声明：「正在使用 change：<name>」，以及如何覆盖（例如 `openspec-continue-change <other>`）。

2. **查当前状态**
   ```bash
   openspec status --change "<name>" --json
   ```
   解析 JSON 以了解当前状态。响应包含：
   - `schemaName`：所用的工作流 schema（例如 "spec-driven"）
   - `artifacts`：产物数组及其状态（"done"、"skipped"、"ready"、"blocked"）
   - `isPlanningComplete`：布尔值，表示所有规划产物是否完成。更早的 CLI 版本用 `isComplete` 表达同一值。
   - `planningHome`、`changeRoot`、`artifactPaths` 与 `actionContext`：路径与范围上下文。用它们，不要假设是 repo 内相对路径。

3. **按状态行动**：

   ---

   **动手之前，先补完写了一半的产物**：
   - 输出是 glob 模式的产物（例如 `specs/**/*.md`）在出现第一个匹配文件时就显示为 `done`，所以写文件过程中被打断，会留下 `done` 但仍有文件缺失
   - 对每个这样的 `done` 产物，先取它的说明，并读它已完成的依赖以确定应有的文件。然后把那些文件与 `artifactPaths.<id>.existingOutputPaths` 比对。对 spec-driven 的 `specs`，读 proposal，按它列出的每个能力核对是否存在 `specs/<capability-path>/spec.md`；比对前先把每个应有路径相对 `changeRoot` 解析，并确认解析符号链接之后它仍位于 `changeRoot` 之内 —— 其各级父目录、以及文件本身（若已存在）都要检查
   - 未通过该检查的应有路径绝不写入；停下并告诉用户。若有缺失，只写缺失的文件，各自写到已检查过的路径 —— 当 `instruction` 字段把创建交给某个技能或命令时，只有当它能把每个文件写到已检查过的路径才调用；否则停下并告诉用户 —— 然后**停下**，这算本次调用写下的那**一个**产物。若无法判断某文件是被有意省略，问用户

   ---

   **若所有规划产物都已完成（`isPlanningComplete: true`，或旧字段 `isComplete: true`）**：
   - 向用户道贺
   - 显示最终状态，含所用 schema
   - 建议：「规划已完成！计划已可供评审。等你准备好，就让我来实施它。」
   - 停下

   ---

   **若有产物可以创建**（状态里出现 `status: "ready"` 的产物）：
   - 从状态输出里取第一个 `status: "ready"` 的产物
   - 取它的说明：
     ```bash
     openspec instructions <artifact-id> --change "<name>" --json
     ```
   - 解析 JSON。关键字段：
     - `context`：项目背景（对你的约束 —— 绝不写进产物）
     - `rules`：产物专属规则（对你的约束 —— 绝不写进产物）
     - `template`：写产物文件所用的结构
     - `instruction`：schema 专属指引
     - `resolvedOutputPath`：写产物所用的已解析路径或模式
     - `dependencies`：需阅读作为上下文的已完成产物（带 `skipped: true` 的条目没有文件 —— 不要去找）
     - `skipped`/`warning`：当 change 声明了 skip_specs 且该产物不该被创建时出现 —— 换一个产物
   - **创建产物文件**：
     - 读所有已完成的依赖文件作为上下文 —— 始终从磁盘重读，哪怕之前在对话里见过（用户可能改过）
     - 创建任何东西之前先定好输出路径。若说明里的 `resolvedOutputPath` 是 glob 模式，用 schema 说明与该 change 的上下文在 `changeRoot` 内选一个具体路径，并确认解析符号链接之后它仍位于 `changeRoot` 之内 —— 各级父目录、以及文件本身（若已存在）都要检查；若不成立就停下并告诉用户。否则输出路径就是 `resolvedOutputPath`
     - 若 `instruction` 字段把创建交给某个技能或命令，只有当它能把产物写到该输出路径才调用；否则停下并告诉用户
     - 否则自己写：
       - 用 `template` 作结构 —— 填好各节
       - 写的时候把 `context` 与 `rules` 作为约束应用 —— 但绝不抄进文件
       - 把文件写到该输出路径
     - 无论哪种方式，都确认产物文件确实存在于该输出路径
   - 展示创建了什么、现在解锁了什么
   - 创建完**一个**产物后停下

   ---

   **若没有产物可创建（全部受阻）**：
   - 在合法 schema 下不应出现
   - 显示状态并建议排查问题

4. **创建产物后展示进度**
   ```bash
   openspec status --change "<name>"
   ```

**输出**

每次调用后展示：
- 创建了哪个产物
- 所用的 schema 工作流
- 当前进度（N/M 已完成）
- 现在解锁了哪些产物
- 提示语：「要继续吗？让我继续，或告诉我下一步做什么。」

**产物创建准则**

产物类型及其用途取决于 schema。说明输出里的 `instruction` 字段是每个产物的权威指引 —— 即使产物名字很眼熟（proposal.md、tasks.md 等）也照它执行，因为自定义 schema 可能为同名文件定义不同内容或不同流程。

若 `instruction` 字段要求用某个技能或命令来创建产物，就调用它而不是直接写 —— 但必须是在你已选好并检查过输出路径之后，且它确实能写在那儿。

**守则**
- 每次调用只创建一个产物
- 创建新产物前始终读依赖产物 —— 从磁盘重读，而不是从对话记忆（文件可能已变）
- 绝不跳过产物，也不乱序创建
- 上下文不清就先问用户再创建
- 写完后确认产物文件存在，再标记进度
- 用 schema 的产物顺序，不要假设具体产物名
- **重要**：`context` 与 `rules` 是对**你**的约束，不是文件内容
  - 不要把 `<context>`、`<rules>`、`<project_context>` 块抄进产物
  - 它们指导你写什么，但绝不应当出现在输出里
