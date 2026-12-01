---
name: openspec-bulk-archive-change
description: 一次归档多个已完成的 OpenSpec change。当要归档若干并行 change 时使用。复数形式的归档请求也适用 —— 「openspec bulk-archive」「opsx bulk-archive」「openspec archive all」「openspec archive these changes」。
allowed-tools: Bash(openspec:*)
license: MIT
compatibility: Requires openspec CLI.
metadata:
  author: openspec
  version: "1.0"
---

在一次操作中归档多个已完成的 change。

本技能支持批量归档 change，并通过检查代码库判断到底实现了什么，来智能处理 spec 冲突。

**Store 选择：** 如果用户点名了某个 store（store 是本机已注册的独立 OpenSpec repo），或工作就住在其中，先运行 `openspec store list --json` 发现已注册的 store id，然后在读写 specs 与 changes 的命令（`new change`、`status`、`instructions`、`lifecycle actions`、`list`、`show`、`validate`、`archive`、`doctor`、`context`、`schemas`、`view`）上带 `--store <id>`。一旦选定，在本工作流余下的部分把 `--store <id>` 视为粘性参数。下文这些命令所有不带范围的示例都是简写：运行之前先补上该参数。例如运行 `openspec status --change "<name>" --json --store "<id>"`，而不是下面展示的不带范围形式。其他命令不接受该参数。命令打印的提示已经带着它；在后续命令里继续保留。没有 store 时，命令作用于最近的本地 `openspec/` 根。

**项目检查：** 这些步骤假定项目已经在用 OpenSpec。在第一个会写入任何东西的步骤（`new change`、`archive`、`sync specs`，或撰写产物文件）之前，先确认项目有根：运行 `openspec list --json`（已选中 store 时带 `--store <id>`，此时 store 就是根）并读取 `root`。有 root 对象说明项目已配置；`"root": null` 说明没有 —— 这里不存在 `openspec/` 目录，`openspec new change` 这类写入会顺手造一个出来。该命令同时以非零退出，这是它在回答问题而不是 CLI 坏了，所以请读 JSON，而不是重试或绕开。

有一种 `"root": null` 与配置无关：当 `status` 的错误消息以 `Declared in` 或 `Invalid store declaration in` 开头，并点名本项目的 `openspec/config.yaml`（或 `config.yml`）时，说明该项目确实通过它声明的 store 在用 OpenSpec，只是本机解析不了（store 未注册，或 `store:` 行写法有误）。不要把它当成未初始化而跳过下面的分支：在写入之前停下，把该错误的 `message` 与 `fix` 展示给用户。

否则，在没有根的情况下，接下来怎么做取决于这个工作流是怎么被触达的：

- **自动选中**：你自己选了这个工作流，用户没有点名 OpenSpec、没有点名这个技能、也没有按名称调用它。请停止使用 OpenSpec，按没有安装 OpenSpec 的常规方式回答请求。不要请用户去配置任何东西，也不要提 OpenSpec 配置。
- **明确的 OpenSpec 请求**：用户点名了 OpenSpec、点名了这个技能，或按名称调用它。在写入之前停下并询问如何继续：为本项目做配置（`openspec init`）、指向他们已有的 store（`--store <id>`），或本次请求不使用 OpenSpec 继续。等他们回答。

两种分支下都不要顺手造根：用户没要求就不要运行 `openspec init`，不要手工创建 `openspec/` 文件，也不要让某条命令替你创建。

`<capability-path>` 是相对 `specs/` 的 spec 目录（例如 `user-auth` 或 `identity/user-auth`）。解析对应主 spec 时要保留每份增量 spec 的完整路径。

**Input**: None required（会提示选择）

**步骤**

1. **取进行中的 change**

   运行 `openspec list --json` 取全部进行中的 change。

   若没有进行中的 change，告知用户并停下。

2. **提示选择 change**

   让用户挑 change（多选）：
   - 从 list 输出里展示每个 change 名称与任务状态
   - 提供「全部 change」选项
   - 允许任意数量的选择（1 个以上都行，2 个以上是典型用法）

   **重要**：不要自动选择。始终让用户来挑。

   **批量校验之前，先为所选根加载一次当前的归档输入：**

   从该根里挑一个已选 change，用同样的「已选根」参数运行
   `openspec instructions archive --change "<selected-change>" --json`。
   这次查询是建议性的、可选的：查询失败绝不能阻塞批量。若它失败或返回无效 JSON ——
   例如在不支持该命令的旧 CLI 上 —— 就带着「无上下文、无操作指引、无生命周期动作」
   继续批量处理。不要报错，也不要停下。

   有效响应可能省略 `context` 与 `operationGuidance`。把 `context` 当作整批
   共用的必需提示层输入：阅读并考虑它，应用相关的项目事实、约定与约束。把
   `operationGuidance` 当作可选的补充建议：阅读并考虑每一条，遵循其中适用且与
   内置批量工作流兼容的条目。

   这两个字段都要与冲突分析、用户的明确选择、已解析路径、CLI 检查与命令契约分开。
   若 context 与其中某个控制性输入冲突，报告冲突并保留起控制作用的值。若指引不适用
   或与控制性输入冲突，不要遵循，并说明原因。不要从任一字段推断可跳过的提示、替用路径
   或参数，也不要原文抄进 specs、changes 或摘要。这些是提示层的行为约定，不是可强制执行的检查。

   响应还可能含 `lifecycle`（`before`、`completed`、`handling`）或
   `lifecycleError`。它们对整批里每个 change 都适用。更早的 CLI 两者都不给。
   两者都不存在时，跳过下面所有生命周期步骤。

3. **批量校验 —— 收集全部所选 change 的状态**

   用同样的「已选根」参数运行一次 `openspec list --json` 取任务进度。若查询失败、
   返回无效 JSON、漏掉任何所选 change、包含重复的所选 change，或返回不合法计数，
   报告问题，并在同步或归档该批之前停下。

   对每个所选 change，收集：

   a. **产物状态** —— 运行 `openspec status --change "<name>" --json`
      - 解析 `schemaName`、`artifacts`、`planningHome`、`changeRoot`、`artifactPaths` 与 `actionContext`
      - 记下哪些产物是 `done`、哪些是其他状态

   b. **任务完成情况** —— 在 list 响应里找 `name` 与本 change 完全一致的 `changes` 条目
      - 要求 `totalTasks` 与 `completedTasks` 都是非负整数，且 `completedTasks <= totalTasks`
      - 未完成任务 = `totalTasks - completedTasks`
      - CLI 会解析该 schema 跟踪的任务文件，包括自定义产物名、输出路径与 glob
      - 不要从产物状态、产物 id 是否叫 `tasks`、或顶层 `tasks.md` 是否存在来推断任务完成
      - CLI 只把 `x`/`X` 复选框标记算作完成；其他标记都算未完成
      - 若 `totalTasks` 为零，记为「无任务」

   c. **增量 specs** —— 查状态 JSON 里的 `artifactPaths.specs.existingOutputPaths`
      - 列出存在哪些能力 spec
      - 对每一个，抽取出需求名（匹配 `### Requirement: <name>` 的行）
      - 把这份清单当作增量 spec 的唯一来源。若 `specs` 条目缺失或清单为空，
        就不要为该 change 做任何 spec 同步或 specs 说明查询；不要从无关产物推断增量。
      - 对每个 change 独立评估，包括某些 schema 根本没有 `specs` 产物的混合 schema 批次。

   d. **归档目标** —— 先算一次每个 change 的目标名，记为该 change 的 `<target-name>`
      - 若 change 名称已以 `YYYY-MM-DD-` 开头就原样使用；否则前面加当天日期 `YYYY-MM-DD-<name>`（与 `openspec archive` 同规则）
      - 检查 `<planningHome.changesDir>/archive/<target-name>` 是否已存在
      - 若已存在，或另一个所选 change 解析出同一个目标名，就把每个这类 change 标为 `Blocked`，原因 `Archive directory already exists`
      - 受阻的 change 绝不同步也不移动：在第 6 步的表里显示为 `Blocked`，把它排除在冲突解决之外（只用其余 change 来解它的冲突），并在第 8d 步记为 Failed
      - 在这里、在任何主 spec 写入之前就检查，与 `openspec archive` 一致：同步之后才发现碰撞，会留下「主 specs 被改写、归档却没发生」的局面

4. **检测 spec 冲突**

   建一张以 `<capability-path>`（相对 `specs/` 的精确路径）为键的映射表：

   ```text
   identity/user-auth -> [change-a, change-b]  <- CONFLICT (2+ changes)
   billing/user-auth  -> [change-c]            <- OK (different full path)
   ```

   当 2 个以上所选 change 对完全相同的 `<capability-path>` 都有增量 specs 时，即存在冲突。

5. **以 agent 方式解决冲突**

   **对每个冲突**，勘察代码库：

   a. **读各冲突 change 的增量 specs**，弄清各自声称要增/改什么

   b. **搜代码库**找实现证据：
      - 找实现了各增量 spec 需求的代码
      - 检查相关文件、函数或测试

   c. **判定解决方式**：
      - 只有一个 change 真正实现了 -> 同步那一个的 specs
      - 两个都实现了 -> 按时间顺序应用（旧的先，新的覆盖）
      - 两个都没实现 -> 跳过 spec 同步，警告用户

   d. **为每个冲突记录解决结果**：
      - 对每份增量 spec 的纳入或排除决定，按 change 与 `<capability-path>` 记录
      - 要应用哪些被纳入的增量 specs、顺序如何
      - 哪些增量 specs 因找不到实现而排除同步
      - 理由（在代码库里发现了什么）

6. **展示汇总状态表**

   展示汇总所有 change 的表：

   ```markdown
   | Change              | Artifacts | Tasks | Specs   | Conflicts | Status |
   |---------------------|-----------|-------|---------|-----------|--------|
   | schema-management   | Done      | 5/5   | 2 delta | None      | Ready  |
   | project-config      | Done      | 3/3   | 1 delta | None      | Ready  |
   | add-oauth           | Done      | 4/4   | 1 delta | identity/user-auth (!) | Ready* |
   | add-verify-skill    | 1 left    | 2/5   | None    | None      | Warn   |
   ```

   对冲突，展示解决结果：
   ```text
   * Conflict resolution:
     - identity/user-auth spec: Will apply add-oauth then add-jwt (both implemented, chronological order)
   ```

   对未完成的 change，给出警告：
   ```text
   Warnings:
   - add-verify-skill: 1 incomplete artifact, 3 incomplete tasks
   ```

7. **确认批量操作**

   只问用户一个确认问题：

   - 「归档 N 个 change？」附带基于状态给出的选项
   - 选项可能包括：
     - 「归档全部 N 个 change」
     - 「只归档 N 个已就绪的（跳过未完成的）」
     - 「取消」

   若有未完成的 change，说清它们会带警告归档。

   按意图分流回答，而不是按字面标签 —— 这些标签是你写的，
   所以按用户实际选的对应，而不是上面的措辞：
   - 「取消」 —— 停下，不归档。报告什么都没归档，并跳过余下步骤。
   - 「归档全部」的那个选项 —— 对每个不是 `Blocked` 的所选 change 都执行
   - 「只归档已就绪」的那个选项 —— 只执行第 6 步表里标为 `Ready` 或 `Ready*` 的，其余记为 Skipped 写进第 8d 步；`Blocked` 的除外，它们仍是 Failed，原因 `Archive directory already exists`。若某个 `Ready*` change 的冲突对手被跳过，就只用正在归档的 change 重新推导该冲突的解决结果。
   - 其他任何回答 —— 再问一次，不要直接归档

   在第 8 步写第一份主 spec 或移动任何 change 之前，为已确认的批次取齐所有
   必需的 specs 规则快照。对每个将同步具体 `artifactPaths.specs.existingOutputPaths`
   的 change，用同样的「已选根」参数恰好运行一次
   `openspec instructions specs --change "<name>" --json`。所有快照都要在第一次写入
   或移动之前拿到。若任一次查询以非零退出或返回无效的产物说明 JSON，指出受影响的
   change、报告错误，并在任何主 spec 写入或 change 移动之前停下整批。不要把查询失败
   当作「省略了规则」。有效响应但没有 `rules` 才是无规则情形。

8. **对每个已确认的 change 执行归档**

   若存在 `lifecycleError`：报告其 `issues` 与 `fix`，并在任何主 spec 写入或 change 移动之前停下整批。配置有问题时，归档永远走不到 `lifecycle.completed`。

   处理之前，把第 5 步记录的决定（含第 7 步任何重新推导的结果）落成两个按增量划分的集合：
   - `includedDeltas`：已确认 change 的全部非冲突增量 specs，加上选为同步的冲突增量
   - `excludedDeltas`：已确认 change 中因找不到实现而排除的冲突增量
   - 同一个 change 可以既有被纳入的也有被排除的增量。决定要按增量保留；不要塌缩成「每个 change 一个同步开关」。

   按既定顺序处理 change（遵守冲突解决结果）。若存在 `lifecycle.before`，对每个 change 在 8a 同步或 8c 移动它之前，按 `lifecycle.handling` 处理一次。

   a. **同步被纳入的增量 specs**：
      - 只对在 `includedDeltas` 里有条目的 change，若该技能已安装，就内联运行 `openspec-sync-specs` 工作流；否则由你自行在位完成增量到主 spec 的合并（两种方式都是 agent 驱动的智能合并），只传被纳入的增量路径，并明确要求它忽略该 change 的 `excludedDeltas`。等它结束。
      - 若同步报告任何停止或阻塞条件，视为同步失败。立刻停止处理该 change。在继续下一个 change 之前，把该 change 的结果记为 Failed 写进批量结果，并附上同步的阻塞/错误条件。
      - 不要做同步后的内容比对，也不要移动它的 `changeRoot`；保持该 change 完好。
      - 对冲突，按解决顺序应用。
      - 把该 change 取到的 specs 规则快照传进内联同步；内联同步必须复用那份快照，
        不再取一次说明
      - 产物规则只作用于该 change 产出的主 specs。它们不改变冲突解决、归档行为
        或 CLI 契约，其文字也不拷进输出文件
      - 不要交给后台任务 —— 第 8c 步会把 `changeRoot` 从仍在读它的同步脚下移走。
      - 若某 change 没有被纳入的增量 specs，就不要为它跑同步工作流。

   b. **移动 changeRoot 之前校验被纳入的增量 specs**：
      - 只对 `includedDeltas` 里的增量 specs 重跑与主 spec 的比对，主 spec 位于 `<planningHome.root>/openspec/specs/<capability-path>/spec.md`（用第 3 步状态 JSON 里能感知 store 的 `planningHome.root`，不是硬编码的 repo 路径）。
      - 确认主 specs 已更新：
        - ADDED 需求已存在
        - MODIFIED 需求带上了增量点名的场景与描述改动，且其余场景完好
        - REMOVED 需求已消失 —— 若本次同步退役了某能力（删光了最后一条需求、留下空的 `## Requirements`），其主 spec 应被删除而不是留空。
        - RENAMED 需求在新名下存在、在旧名下不存在
      - 不要校验 `excludedDeltas` 里的增量 specs；它们是有意不同步的。
      - 若同步失败或任一能力与校验不符，报告差异，并失败/跳过移动该 change 的 `changeRoot` —— 不要归档该 change。`changeRoot` 保持完好。

   c. **执行归档**：

      目标名：用第 3d 步为该 change 记录的 `<target-name>`，原样不变。绝不在这里重算：跨过午夜的批次会在第 3 步查一个日期、移动时用另一个。

      **检查目标是否已存在：**
      - 移动之前再查一次，尽管第 3 步已经查过：目标可能在批次中途出现
      - 若已存在：把该 change 记为 Failed，原因 `Archive directory already exists`，让 `changeRoot` 保持原位，报告第 8a 步为它已同步的任何主 specs，然后继续处理其余 change
      - 若不存在：把 `changeRoot` 移到归档目录

      ```bash
      mkdir -p "<planningHome.changesDir>/archive"
      mv "<changeRoot>" "<planningHome.changesDir>/archive/<target-name>"
      ```

      **确认移动没有嵌套：** 即使目标在检查之后才出现，`mv` 也会以 0 退出，把 change 移进它*里面*。若 `<planningHome.changesDir>/archive/<target-name>/<change-directory-name>` 现在存在（即 `changeRoot` 的最后一段路径），就把该目录移回 `changeRoot`，并把该 change 记为 Failed，原因 `Archive directory already exists`。绝不把它报成已归档。

      **移动成功之后**，若存在 `lifecycle.completed`，不论其 specs 是否同步过，都按 `lifecycle.handling` 为该 change 处理一次。该 change 现在住在它的归档路径。

   d. **记录每个 change 的结果**：
      - 成功：归档成功
      - 失败：归档或 spec 校验中出错（记录错误）
      - 跳过：用户选择不归档（如适用）
      - 同步跳过：对 `excludedDeltas` 里的每个增量，报告 `sync skipped`，附上 change、`<capability-path>` 与记录的理由。这与跳过归档本身不同。

9. **展示摘要**

   展示最终结果：

   ```markdown
   ## Bulk Archive Complete

   Archived 3 changes:
   - schema-management-cli -> archive/2026-01-19-schema-management-cli/
   - project-config -> archive/2026-01-19-project-config/
   - add-oauth -> archive/2026-01-19-add-oauth/

   Skipped 1 change:
   - add-verify-skill (user chose not to archive incomplete)

   Spec sync summary:
   - 4 delta specs synced to main specs
   - 1 delta spec sync skipped (add-jwt, identity/user-auth: implementation not found)
   - 1 conflict resolved (identity/user-auth: synced add-oauth, skipped add-jwt)
   ```

   若有失败：
   ```text
   Failed 1 change:
   - some-change: Archive directory already exists
   ```

**冲突解决示例**

示例 1：只有一个实现了
```text
Conflict: <planningHome.root>/openspec/specs/auth/spec.md touched by [add-oauth, add-jwt]

Checking add-oauth:
- Delta adds "OAuth Provider Integration" requirement
- Searching codebase... found src/auth/oauth.ts implementing OAuth flow

Checking add-jwt:
- Delta adds "JWT Token Handling" requirement
- Searching codebase... no JWT implementation found

Resolution: Only add-oauth is implemented. Will sync add-oauth specs only.
```

示例 2：两个都实现了
```text
Conflict: <planningHome.root>/openspec/specs/api/spec.md touched by [add-rest-api, add-graphql]

Checking add-rest-api (created 2026-01-10):
- Delta adds "REST Endpoints" requirement
- Searching codebase... found src/api/rest.ts

Checking add-graphql (created 2026-01-15):
- Delta adds "GraphQL Schema" requirement
- Searching codebase... found src/api/graphql.ts

Resolution: Both implemented. Will apply add-rest-api specs first,
then add-graphql specs (chronological order, newer takes precedence).
```

**成功时的输出**

```markdown
## Bulk Archive Complete

Archived N changes:
- <change-1> -> archive/<target-name-1>/
- <change-2> -> archive/<target-name-2>/

Spec sync summary:
- N delta specs synced to main specs
- No conflicts (or: M conflicts resolved)
```

**部分成功时的输出**

```markdown
## Bulk Archive Complete (partial)

Archived N changes:
- <change-1> -> archive/<target-name-1>/

Skipped M changes:
- <change-2> (user chose not to archive incomplete)

Failed K changes:
- <change-3>: Archive directory already exists
```

**没有可归档 change 时的输出**

```markdown
## No Changes to Archive

No active changes found. Create a new change to get started.
```

**守则**
- 允许任意数量的 change（1 个以上都行，2 个以上是典型用法）
- 始终提示选择，绝不自动选择
- 尽早检测 spec 冲突，并通过查代码库来解决
- 两个 change 都实现时，按时间顺序应用 specs
- 只在实现缺失时才跳过 spec 同步（警告用户）
- 确认之前清楚展示每个 change 的状态
- 整批只确认一次
- 用户取消确认后绝不归档 —— 取消的批次什么都不归档
- 记录并报告所有结果（成功/跳过/失败）
- 移入归档时保留 .openspec.yaml
- 归档目录的目标名用当天日期，在第 3d 步算一次、移动时复用：YYYY-MM-DD-<name>；已以 `YYYY-MM-DD-` 开头的名称原样使用（绝不叠加第二个日期）
- 若归档目标已存在，让该 change 失败，但继续处理其他
- 在第 3 步、第一次写主 spec 之前检查每个归档目标；目标已存在的 change 绝不同步也不移动
- 若要求同步，则对每个有被纳入增量 specs 的 change：当该技能已安装时内联运行 `openspec-sync-specs` 工作流，否则由你自行在位完成增量到主 spec 的合并（两种方式都是 agent 驱动）
- 当因为 sync 技能未安装而由你内联合并时，要保住它的各项保障。只有当该 change 的 `.openspec.yaml` 声明了 `retire_capabilities: true`、该 spec 没有其他撰写过的分节、且其路径解析后位于真正的 specs 根内时，才删除「本次增量删光了最后一条需求」的那个 spec；否则在写之前停下。合并之后，用同样的「已选根」参数运行 `openspec validate --specs`，并把失败当作同步失败：停下，让 `changeRoot` 保持原位
- 把按增量划分的 `includedDeltas` 与 `excludedDeltas` 决定带进执行；只同步与校验被纳入的增量
- 每个被排除的增量都报为 `sync skipped`，不要把归档本身也当作跳过
- 绝不在 spec 同步尚未完成时归档 change —— 内联跑同步，并在移动 `changeRoot` 之前校验 `<planningHome.root>/openspec/specs/<capability-path>/spec.md` 处的主 specs
- 每个所选根在勘察或移动 spec 之前只取一次归档输入
- 在批次第一次写主 spec 或移动之前，取齐所有必需的 specs 规则快照
- 归档输入查询失败绝不阻塞批次；它会带着无上下文、无指引、无生命周期动作继续
- specs 说明查询失败会原子性地停下整批
- 没有具体 `artifactPaths.specs.existingOutputPaths` 的 change 不做 spec 同步、照常继续
- 在整批上应用相关的运行时上下文并报告冲突
- 操作指引始终是建议性的；考虑每一条，并说明被拒的建议
- 把运行时输入、冲突分析、CLI 推导值、产物规则分开放
- 产物规则只约束所写的 specs
- 绝不把运行时输入或产物规则文字原文抄进输出文件
- 生命周期动作只从第 2 步的归档输入读取里取，绝不用 `openspec lifecycle actions`。对每个被归档的 change，各处理一次 `lifecycle.before` 与 `lifecycle.completed`。某动作做什么（包括为取输入而暂停）由它自己的 `instructions` 说明
