---
name: openspec-update-change
description: 更新某个 OpenSpec change：修订它既有的规划产物，并让它们彼此保持一致。当用户想改某个 change 的计划、把新决定并进去、或在某次编辑后让各产物重新对齐时使用。用户说「openspec update change」或「opsx update」时也使用。若用户指的是刷新生成文件的 openspec update CLI 命令，则改为运行那条命令。绝不改代码。
allowed-tools: Bash(openspec:*)
license: MIT
compatibility: Requires openspec CLI.
metadata:
  author: openspec
  version: "1.0"
---

修订某个 change 的既有规划产物，并让它们保持一致。绝不改代码。

**Store 选择：** 如果用户点名了某个 store（store 是本机已注册的独立 OpenSpec repo），或工作就住在其中，先运行 `openspec store list --json` 发现已注册的 store id，然后在读写 specs 与 changes 的命令（`new change`、`status`、`instructions`、`lifecycle actions`、`list`、`show`、`validate`、`archive`、`doctor`、`context`、`schemas`、`view`）上带 `--store <id>`。一旦选定，在本工作流余下的部分把 `--store <id>` 视为粘性参数。下文这些命令所有不带范围的示例都是简写：运行之前先补上该参数。例如运行 `openspec status --change "<name>" --json --store "<id>"`，而不是下面展示的不带范围形式。其他命令不接受该参数。命令打印的提示已经带着它；在后续命令里继续保留。没有 store 时，命令作用于最近的本地 `openspec/` 根。

**项目检查：** 这些步骤假定项目已经在用 OpenSpec。在第一个会写入任何东西的步骤（`new change`、`archive`、`sync specs`，或撰写产物文件）之前，先确认项目有根：运行 `openspec list --json`（已选中 store 时带 `--store <id>`，此时 store 就是根）并读取 `root`。有 root 对象说明项目已配置；`"root": null` 说明没有 —— 这里不存在 `openspec/` 目录，`openspec new change` 这类写入会顺手造一个出来。该命令同时以非零退出，这是它在回答问题而不是 CLI 坏了，所以请读 JSON，而不是重试或绕开。

有一种 `"root": null` 与配置无关：当 `status` 的错误消息以 `Declared in` 或 `Invalid store declaration in` 开头，并点名本项目的 `openspec/config.yaml`（或 `config.yml`）时，说明该项目确实通过它声明的 store 在用 OpenSpec，只是本机解析不了（store 未注册，或 `store:` 行写法有误）。不要把它当成未初始化而跳过下面的分支：在写入之前停下，把该错误的 `message` 与 `fix` 展示给用户。

否则，在没有根的情况下，接下来怎么做取决于这个工作流是怎么被触达的：

- **自动选中**：你自己选了这个工作流，用户没有点名 OpenSpec、没有点名这个技能、也没有按名称调用它。请停止使用 OpenSpec，按没有安装 OpenSpec 的常规方式回答请求。不要请用户去配置任何东西，也不要提 OpenSpec 配置。
- **明确的 OpenSpec 请求**：用户点名了 OpenSpec、点名了这个技能，或按名称调用它。在写入之前停下并询问如何继续：为本项目做配置（`openspec init`）、指向他们已有的 store（`--store <id>`），或本次请求不使用 OpenSpec 继续。等他们回答。

两种分支下都不要顺手造根：用户没要求就不要运行 `openspec init`，不要手工创建 `openspec/` 文件，也不要让某条命令替你创建。

**Input**: 可选指定 change 名称。省略时先看能否从对话上下文推断。若含糊或有歧义，必须提示可选的 change。

修订既有产物。若某产物缺失，指出它，并从 `openspec status --change "<name>" --json` 里展示下一个就绪产物。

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

   把最近修改的那个标为「（推荐）」，因为它多半就是用户想更新的。

   始终声明：「正在使用 change：<name>」，以及如何覆盖（例如 `openspec-update-change <other>`）。

2. **取该 change 的产物信息**
   ```bash
   openspec status --change "<name>" --json
   ```
   解析 JSON 以了解当前状态。响应包含：
   - `schemaName`：所用的工作流 schema（例如 "spec-driven"）
   - `artifacts`：产物数组及其状态（"done"、"skipped"、"ready"、"blocked"）
   - `isPlanningComplete`：布尔值，表示所有规划产物是否完成。更早的 CLI 版本用 `isComplete` 表达同一值。
   - `planningHome`、`changeRoot`、`artifactPaths` 与 `actionContext`：路径与范围上下文。用它们，不要假设是 repo 内相对路径。

   产物 id 与路径来自当前生效的 schema —— 不要假设它们，也不要按硬编码的产物名分支。自定义 schema 必须原样可用。

   要编辑的文件是 `artifactPaths.<id>.existingOutputPaths` —— 磁盘上确实存在的具体文件，对 glob 产物（例如 `specs/**/*.md`）已展开，外加上「部分填充的 glob 产物」下允许的、已确认过的具体路径（第 4 步）。不要写 `resolvedOutputPath`：对 glob 产物它仍是 glob 模式，不是真实文件。

3. **弄清请求**
   - 用户要的是具体修订（「design 现在改用 X」），那就是起始那处编辑。
   - 若他们只说「更新一下」「让它自洽」，当作一致性评审：读既有产物，互相比对，找矛盾、缺口与重复。

4. **阅读与对齐**
   - 读请求涉及的产物以及该 change 的其他既有产物。
   - 把请求的编辑在对话里起草，不要直接写文件。先想清楚它到底改了什么；第 5 步负责所有写入。再拿草稿去核对其他每个既有产物 —— 两个方向都要查：改后面的产物也可能要求改前面的，不只是反过来。构建顺序是有用的阅读顺序，不是「哪些产物可以改」的约束。
   - 记下所有因此不一致、缺失或矛盾的地方。
   - 对已存在的文件（`existingOutputPaths`）提出修订。若某产物没有既存输出文件且状态为 `ready` 或 `blocked`，记下它并 说明如何用 `openspec instructions "<artifact-id>" --change "<name>" --json` 创建下一个就绪产物。`skipped` 产物不要碰；不要把它们当成缺失，也不要推给 continue 工作流。
   - glob 产物（例如 `specs/**/*.md`）只要有一个文件匹配就标为 `done`，而 continue 工作流只处理 `ready` 产物。当对齐发现某个 `existingOutputPaths` 非空的 glob 产物缺文件时：
     1. 运行 `openspec instructions "<artifact-id>" --change "<name>" --json` 并用其 `instruction` 与 `template`。把 `context` 与 `rules` 当作约束；不要抄进文件。若说明报告 `skipped: true`，不要创建该文件。从磁盘读当前依赖文件；若必需的、未被跳过的依赖缺失，停下并请用户先补回来。
     2. 在 `changeRoot` 内选一个符合 `artifactPaths.<id>.outputPath` 且尚不存在的具体路径。确认解析任何符号链接父目录之后它仍位于 `changeRoot` 之内。glob 形式的 `resolvedOutputPath` 不是合法目标。
     3. 把这个新文件纳入第 5 步的拟修订清单，并且只在用户确认后才创建。
     4. 确认之后、创建之前，立即刷新 status 与 instructions。确认该产物仍在范围内、未被跳过、且处于部分填充状态；重复上面的具体路径检查。
     5. 用「目标已存在即失败」的创建操作。若 `instruction` 把创建交给别的技能或命令，只有当它能遵守已确认的路径与这些守则才调用；否则停下。任何检查不通过，或已确认的草稿不再成立，就停下并与用户对齐，而不是替换既有内容或换一个路径。
   - 若该 change 本已自洽，如实说明，不提任何修订。

5. **确认并应用，一次一个产物**
   - 本工作流的所有产物写入都发生在这一步；更早的步骤不改产物。
   - 逐条展示每处拟修订及理由 —— 包括第 4 步起草的那处请求编辑。用户确认之后才写。
   - 用户否决某处修订就不要写 —— 该产物保持原样。
   - 需要大改时，先取该产物的 rules 与 template：
     ```bash
     openspec instructions "<artifact-id>" --change "<name>" --json
     ```

6. **指向下一步（只做指引 —— 绝不代为执行）**
   - `existingOutputPaths` 为空且状态为 `ready` 或 `blocked` 的产物 -> 给出下一个就绪产物对应的 CLI 命令。
   - change 已实施（任务已勾选 / 已 apply）-> 代码可能已与修订后的计划不符；告诉用户哪些实施任务需要重做。
   - 全部完成且已实施 -> 建议用 `openspec archive "<name>"` 归档。

**输出**

每次调用后展示：
- 修订了哪些产物（以及哪些拟修订被否决）
- 在已部分填充的 glob 产物下创建了什么文件
- 缺失的产物留到单独一步处理（就绪或受阻的，不含被跳过的产物）
- 该 change 现状与推荐的下一步技能

**守则**
- 只动规划产物 —— 绝不改实施代码。若修订后的计划意味着代码要改，修订完计划后停下，并指出它要求哪些代码改动。
- 用 `openspec status` 报告的产物 id 与路径；绝不按硬编码的产物名分支。
- 只编辑 `existingOutputPaths` 里的具体文件，外加上「部分填充的 glob 产物」下已确认的具体路径（第 4 步）；绝不写入 glob 形式的 `resolvedOutputPath`。
- 不推进构建前沿：若某产物 `existingOutputPaths` 为空且状态为 `ready` 或 `blocked`，缺失的产物放到单独一步创建。`skipped` 产物不要碰。唯一允许的新文件范围，是 `existingOutputPaths` 非空的 glob 产物下已确认的具体路径。
- 每次编辑都要先在用户确认后写。
- 若请求改的是该 change 的**意图**而不是细化它，要求一个未被占用的新名字，并推荐 `openspec new change "<new-change-name>"`。
