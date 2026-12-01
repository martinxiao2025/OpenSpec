---
name: openspec-new-change
description: 用实验性的产物工作流起一个新的 OpenSpec change。当用户想以一步步的结构化方式新增功能、修 bug 或做改动时使用。用户说「openspec new change」或「opsx new」时也使用。
allowed-tools: Bash(openspec:*)
license: MIT
compatibility: Requires openspec CLI.
metadata:
  author: openspec
  version: "1.0"
---

用实验性的产物驱动方式起一个新的 change。

**Store 选择：** 如果用户点名了某个 store（store 是本机已注册的独立 OpenSpec repo），或工作就住在其中，先运行 `openspec store list --json` 发现已注册的 store id，然后在读写 specs 与 changes 的命令（`new change`、`status`、`instructions`、`lifecycle actions`、`list`、`show`、`validate`、`archive`、`doctor`、`context`、`schemas`、`view`）上带 `--store <id>`。一旦选定，在本工作流余下的部分把 `--store <id>` 视为粘性参数。下文这些命令所有不带范围的示例都是简写：运行之前先补上该参数。例如运行 `openspec status --change "<name>" --json --store "<id>"`，而不是下面展示的不带范围形式。其他命令不接受该参数。命令打印的提示已经带着它；在后续命令里继续保留。没有 store 时，命令作用于最近的本地 `openspec/` 根。

**项目检查：** 这些步骤假定项目已经在用 OpenSpec。在第一个会写入任何东西的步骤（`new change`、`archive`、`sync specs`，或撰写产物文件）之前，先确认项目有根：运行 `openspec list --json`（已选中 store 时带 `--store <id>`，此时 store 就是根）并读取 `root`。有 root 对象说明项目已配置；`"root": null` 说明没有 —— 这里不存在 `openspec/` 目录，`openspec new change` 这类写入会顺手造一个出来。该命令同时以非零退出，这是它在回答问题而不是 CLI 坏了，所以请读 JSON，而不是重试或绕开。

有一种 `"root": null` 与配置无关：当 `status` 的错误消息以 `Declared in` 或 `Invalid store declaration in` 开头，并点名本项目的 `openspec/config.yaml`（或 `config.yml`）时，说明该项目确实通过它声明的 store 在用 OpenSpec，只是本机解析不了（store 未注册，或 `store:` 行写法有误）。不要把它当成未初始化而跳过下面的分支：在写入之前停下，把该错误的 `message` 与 `fix` 展示给用户。

否则，在没有根的情况下，接下来怎么做取决于这个工作流是怎么被触达的：

- **自动选中**：你自己选了这个工作流，用户没有点名 OpenSpec、没有点名这个技能、也没有按名称调用它。请停止使用 OpenSpec，按没有安装 OpenSpec 的常规方式回答请求。不要请用户去配置任何东西，也不要提 OpenSpec 配置。
- **明确的 OpenSpec 请求**：用户点名了 OpenSpec、点名了这个技能，或按名称调用它。在写入之前停下并询问如何继续：为本项目做配置（`openspec init`）、指向他们已有的 store（`--store <id>`），或本次请求不使用 OpenSpec 继续。等他们回答。

两种分支下都不要顺手造根：用户没要求就不要运行 `openspec init`，不要手工创建 `openspec/` 文件，也不要让某条命令替你创建。

**Input**: 用户的请求应包含 change 名称（kebab-case）或对要建内容的描述。

**步骤**

1. **未提供明确输入时，问他们要建什么**

   向用户提问（开放式，不给预设选项）：
   > 「你想做哪个 change？说说你要建什么或修什么。」

   从描述里推出 kebab-case 名称（例如「加用户登录」→ `add-user-auth`）。

   **重要**：没弄清用户要建什么之前，不要继续。

2. **确定工作流 schema**

   除非用户明确要求别的工作流，否则用默认 schema（省略 `--schema`）。

   **仅在用户提到以下内容时才换 schema：**
   - 具体的 schema 名称 → 用 `--schema <name>`
   - 「显示工作流」或「有哪些工作流」 → 运行 `openspec schemas --json` 让他们选

   **其他情况**：省略 `--schema`，用默认值。

3. **创建 change 目录**

   先运行 `openspec instructions create --json`（选中 store 时带 `--store "<store-id>"`）。这就是上面的**项目检查**：用它代替 `openspec list --json`，同样读它的 `root` 与 `status`。若 JSON 里没有 `root` 字段，说明 CLI 早于 `instructions create`：按原文用 `openspec list --json` 做**项目检查**，并不做生命周期动作继续往下。

   响应可能含 `lifecycle`（`before`、`handling`）或 `lifecycleError`。更早的 CLI 两者都不给。随后执行一次：
   - 若有 `lifecycleError`：报告它的 `issues` 与 `fix`，并停下，不创建任何文件。
   - 若有 `lifecycle.before`：按 `lifecycle.handling` 处理。

   ```bash
   openspec new change "<name>"
   ```
   仅在用户要求特定工作流时才加 `--schema <name>`。
   这会在 CLI 解析出的规划位置创建一个脚手架化的 change。

4. **显示产物状态**
   ```bash
   openspec status --change "<name>" --json
   ```
   使用返回的 `planningHome`、`changeRoot`、`artifactPaths` 与 `nextSteps`，不要假设是 repo 内相对路径。

5. **取第一个产物的说明**
   第一个产物取决于 schema（例如 spec-driven 是 `proposal`）。
   查状态输出，找到状态为 "ready" 的第一个产物。
   ```bash
   openspec instructions <first-artifact-id> --change "<name>"
   ```
   它会输出创建第一个产物所需的模板与上下文。

6. **停下，等用户指示**

**输出**

完成上述步骤后，归纳：
- change 名称与位置
- 所用的 schema/工作流及其产物顺序
- 当前状态（0/N 个产物已完成）
- 第一个产物的模板
- 提示语：「准备好写第一个产物了吗？说说这个 change 是做什么的，我来起草；也可以让我继续。」

**守则**
- 暂不创建任何产物 —— 只展示说明
- 不要越过「展示第一个产物模板」这一步
- 名称不合法（不是 kebab-case）就要求给一个合法名称
- 若同名 change 已存在，问用户是接着那个 change 做，还是换个名字另起一个
- 使用非默认工作流时传 --schema
- 生命周期动作只从第 3 步的读取结果里取，绝不用 `openspec lifecycle actions`。某动作做什么（包括为取输入而暂停）由它自己的 `instructions` 说明
