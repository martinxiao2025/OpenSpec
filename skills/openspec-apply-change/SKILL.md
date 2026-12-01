---
name: openspec-apply-change
description: 实施 OpenSpec change 中的任务。当用户想开始实施、继续实施或逐项推进任务时使用。用户说「openspec apply」「opsx apply」或「openspec implement」时也使用。
allowed-tools: Bash(openspec:*)
license: MIT
compatibility: Requires openspec CLI.
metadata:
  author: openspec
  version: "1.0"
---

实施 OpenSpec change 中的任务。

**Store 选择：** 如果用户点名了某个 store（store 是本机已注册的独立 OpenSpec repo），或工作就住在其中，先运行 `openspec store list --json` 发现已注册的 store id，然后在读写 specs 与 changes 的命令（`new change`、`status`、`instructions`、`lifecycle actions`、`list`、`show`、`validate`、`archive`、`doctor`、`context`、`schemas`、`view`）上带 `--store <id>`。一旦选定，在本工作流余下的部分把 `--store <id>` 视为粘性参数。下文这些命令所有不带范围的示例都是简写：运行之前先补上该参数。例如运行 `openspec status --change "<name>" --json --store "<id>"`，而不是下面展示的不带范围形式。其他命令不接受该参数。命令打印的提示已经带着它；在后续命令里继续保留。没有 store 时，命令作用于最近的本地 `openspec/` 根。

**项目检查：** 这些步骤假定项目已经在用 OpenSpec。在第一个会写入任何东西的步骤（`new change`、`archive`、`sync specs`，或撰写产物文件）之前，先确认项目有根：运行 `openspec list --json`（已选中 store 时带 `--store <id>`，此时 store 就是根）并读取 `root`。有 root 对象说明项目已配置；`"root": null` 说明没有 —— 这里不存在 `openspec/` 目录，`openspec new change` 这类写入会顺手造一个出来。该命令同时以非零退出，这是它在回答问题而不是 CLI 坏了，所以请读 JSON，而不是重试或绕开。

有一种 `"root": null` 与配置无关：当 `status` 的错误消息以 `Declared in` 或 `Invalid store declaration in` 开头，并点名本项目的 `openspec/config.yaml`（或 `config.yml`）时，说明该项目确实通过它声明的 store 在用 OpenSpec，只是本机解析不了（store 未注册，或 `store:` 行写法有误）。不要把它当成未初始化而跳过下面的分支：在写入之前停下，把该错误的 `message` 与 `fix` 展示给用户。

否则，在没有根的情况下，接下来怎么做取决于这个工作流是怎么被触达的：

- **自动选中**：你自己选了这个工作流，用户没有点名 OpenSpec、没有点名这个技能、也没有按名称调用它。请停止使用 OpenSpec，按没有安装 OpenSpec 的常规方式回答请求。不要请用户去配置任何东西，也不要提 OpenSpec 配置。
- **明确的 OpenSpec 请求**：用户点名了 OpenSpec、点名了这个技能，或按名称调用它。在写入之前停下并询问如何继续：为本项目做配置（`openspec init`）、指向他们已有的 store（`--store <id>`），或本次请求不使用 OpenSpec 继续。等他们回答。

两种分支下都不要顺手造根：用户没要求就不要运行 `openspec init`，不要手工创建 `openspec/` 文件，也不要让某条命令替你创建。

**Input**: 可选指定 change 名称（例如 `openspec-apply-change add-auth`）。省略时先看能否从对话上下文推断。若含糊或有歧义，必须提示可选的 change。

**步骤**

1. **选 change**

   提供了名称就用它。否则：
   - 用户提到过某个 change 就从对话上下文推断
   - 只有一个进行中的 change 就自动选中
   - 有歧义就运行 `openspec list --json` 拿到可选 change，让用户选一个

   始终声明：「正在使用 change：<name>」，以及如何覆盖（例如 `openspec-apply-change <other>`）。

2. **查状态以了解 schema**
   ```bash
   openspec status --change "<name>" --json
   ```
   解析 JSON 以了解：
   - `schemaName`：所用的工作流（例如 "spec-driven"）
   - `planningHome`、`changeRoot`、`actionContext`：规划范围与编辑约束
   - 哪个产物里有任务（spec-driven 通常是 "tasks"，其他 schema 查状态）

3. **取 apply 说明**

   ```bash
   openspec instructions apply --change "<name>" --json
   ```

   它返回：
   - `contextFiles`：产物 ID -> 具体文件路径数组（随 schema 变化 —— 可能是 proposal/specs/design/tasks，也可能是 spec/tests/implementation/docs）
   - 进度（总数、已完成、剩余）
   - 任务列表，含状态、来源路径与来源行号
   - 基于当前状态的动态说明
   - 可选 `context`：所选根下当前必需的项目说明输入
   - 可选 `operationGuidance`：apply 的当前建议性指引
   - `missingArtifacts`（存在时）：没有产出的必需产物 id
   - 可选 `lifecycle`（`before`、`completed`、`handling`）或 `lifecycleError`：本次运行的项目生命周期动作。更早的 CLI 两者都不给。两者都不存在时，跳过下面所有生命周期步骤。

   **处理状态：**
   - 若 `state: "blocked"`：展示消息并暂停实施。跳过生命周期动作。
     - 若 `missingArtifacts` 非空：把缺失的产物和 CLI `instruction` 字段里给出的恢复步骤展示出来。后续命令继续带上已选中的 store。
     - 否则按 CLI 说明，从既有规划产物创建或修好 schema 配置的跟踪文件。受阻期间不要假设其他产物已就绪，也不要开始实施。
   - 若 `state: "all_done"`：报告所有被跟踪任务均已完成，并建议归档前视情况做回顾或校验。跳过 `lifecycle.before`。若存在 `lifecycle.completed`，先读完每个 `contextFiles` 路径，再按 `lifecycle.handling` 处理。若存在 `lifecycleError`，报告它并结束。
   - 其他情况：进入实施

   把 `context` 视为必需的提示层输入。阅读并考虑它，在实施时应用
   相关的项目事实、约定与约束。把 `operationGuidance` 视为可选的补充建议。
   阅读并考虑每一条，遵循其中适用且与内置工作流兼容的条目。

   这两个字段都要与 CLI 返回的状态、缺失产物、任务、进度、`contextFiles` 以及内置
   `instruction` 分开。它们不是任务完成的证据，不替代内置说明，也不允许绕过
   受阻状态。若 context 与内置说明、用户的明确选择或 CLI 控制的值冲突，报告冲突
   并保留起控制作用的值。若指引不适用或与这些控制性输入冲突，不要遵循，并说明原因。
   这些是提示层的行为约定，不是可强制执行的检查。

4. **读上下文文件**

   读完 apply 说明输出里 `contextFiles` 下的每个文件路径。
   文件取决于所用 schema：
   - **spec-driven**：proposal、specs、design、tasks
   - 其他 schema：遵循 CLI 输出里的 contextFiles

   除非用户另行要求，不要把 `context` 或 `operationGuidance` 原文抄进实施文件
   或规划产物。

   准备实施时，每次开始或恢复、且在任何编辑之前，执行一次：
   - 若存在 `lifecycleError`：报告其 `issues` 与 `fix`，并在动任何东西之前停下。
   - 若存在 `lifecycle.before`：按 `lifecycle.handling` 处理。

5. **展示当前进度**

   显示：
   - 所用 schema
   - 进度：「N/M 个任务已完成」
   - 剩余任务概览
   - CLI 给出的动态说明

6. **实施任务（循环到完成或受阻）**

   对每个待办任务：
   - 说明正在做哪个任务
   - 做所需的代码改动
   - 保持改动最小且有聚焦
   - 编辑前确认返回的 `sourcePath` 与 `line` 处复选框仍与任务描述一致；不一致就重跑 apply 说明并用刷新后的位置
   - 在返回的 `sourcePath` 与 `line` 处把任务标记完成：`- [ ]` → `- [x]`
   - 重跑 apply 说明，确认该任务确已完成且进度已变
   - 继续下一个任务

   这些重跑中忽略 `lifecycle` 与 `lifecycleError`。生命周期动作只来自第 3 步的读取。

   **遇到以下情况暂停：**
   - 任务不清楚 → 请求澄清
   - 实施中暴露出设计问题 → 建议更新产物
   - 任务所需的工作超出 spec 与 tasks 所述，或你动了念头要靠删减、收窄、推迟或对既定行为接受例外来让它凑合 → 把新增范围摆出来并询问；不要默默吸收
   - 出现错误或阻碍 → 报告并等指示
   - 用户打断

7. **完成或暂停时展示状态**

   显示：
   - 本次会话完成的任务
   - 总体进度：「N/M 个任务已完成」
   - 若全部完成（在跟踪任务的 schema 上，最新 apply 响应为 `state: "all_done"`；在不跟踪任务的 schema 上，实施完成且未暂停）：报告完成，并建议归档前视情况做回顾或校验。随后若第 3 步的 `lifecycle.completed` 存在，按 `lifecycle.handling` 处理一次。若存在 `lifecycleError`，报告它并结束。
   - 若暂停：说明原因并等指示。不要处理 `lifecycle.completed`。

**实施过程中的输出**

```
## 实施中：<change-name>（schema: <schema-name>）

正在做任务 3/7：<task description>
[...实施过程...]
✓ 任务完成

正在做任务 4/7：<task description>
[...实施过程...]
✓ 任务完成
```

**完成时的输出**

```
## 实施完成

**Change：** <change-name>
**Schema：** <schema-name>
**进度：** 7/7 个任务已完成 ✓

### 本次会话完成
- [x] 任务 1
- [x] 任务 2
...

所有被跟踪任务已完成。归档前请视情况回顾或校验这个 change。
回顾已完成的工作，然后提议归档这个 change。
```

**暂停时的输出（遇到问题）**

```
## 实施已暂停

**Change：** <change-name>
**Schema：** <schema-name>
**进度：** 4/7 个任务已完成

### 遇到的问题
<问题描述>

**选项：**
1. <option 1>
2. <option 2>
3. 其他思路

你想怎么做？
```

**守则**
- 一路做任务，直到完成或受阻
- 开始前始终读上下文文件（来自 apply 说明输出）
- 任务含糊就先暂停、问清楚再实施
- 实施暴露问题就暂停并建议更新产物
- 代码改动保持最小，且限定在每个任务范围内
- 每完成一个任务立刻更新其复选框
- 出错、受阻或需求不清就暂停 —— 不要猜
- 任务所需工作超出 spec 所述时，摆出新增范围并暂停 —— 绝不默默收窄、推迟或简化掉既定行为
- 只有既定行为被完整实现后才标 `- [x]`，部分完成或推迟都不算
- 用 CLI 输出里的 contextFiles，不要假设文件名
- 用每个任务的 sourcePath 与 line 更新它精确的复选框
- 不要把 context 或操作指引当成任务完成的证据
- 应用相关的项目上下文；与控制性工作流输入冲突时报告冲突
- 考虑每一条指引；不适用的或相互冲突的，说明原因
- 不要把运行时上下文或操作指引抄进实施文件或规划产物
- 保留 CLI 控制的 blocked/ready/all-done 行为与完成判定
- 生命周期动作只从第 3 步的读取结果里取，绝不用 `openspec lifecycle actions`
- `lifecycle.before` 在编辑前处理一次；`lifecycle.completed` 在 Apply 实施结束时处理一次（在跟踪任务的 schema 上为 `state: "all_done"`，或不跟踪任务的 schema 上完成且未暂停时），受阻或暂停时绝不处理
- 某动作做什么（包括为取输入而暂停）由它自己的 `instructions` 说明

**与流体工作流的结合**

本技能支持「对 change 随时动手」的模型：

- **随时可调用**：所有产物完成之前（若任务已存在）、部分实施之后、与其他动作交错进行
- **允许更新产物**：实施暴露设计问题时，建议更新产物 —— 不锁阶段，灵活推进
