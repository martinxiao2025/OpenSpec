---
name: openspec-archive-change
description: 在实验性工作流中归档已完成的 OpenSpec change。当用户想在实施完成后收尾并归档某个 change 时使用。用户说「openspec archive」或「opsx archive」时也使用。
allowed-tools: Bash(openspec:*)
license: MIT
compatibility: Requires openspec CLI.
metadata:
  author: openspec
  version: "1.0"
---

在实验性工作流中归档已完成的 change。

**Store 选择：** 如果用户点名了某个 store（store 是本机已注册的独立 OpenSpec repo），或工作就住在其中，先运行 `openspec store list --json` 发现已注册的 store id，然后在读写 specs 与 changes 的命令（`new change`、`status`、`instructions`、`lifecycle actions`、`list`、`show`、`validate`、`archive`、`doctor`、`context`、`schemas`、`view`）上带 `--store <id>`。一旦选定，在本工作流余下的部分把 `--store <id>` 视为粘性参数。下文这些命令所有不带范围的示例都是简写：运行之前先补上该参数。例如运行 `openspec status --change "<name>" --json --store "<id>"`，而不是下面展示的不带范围形式。其他命令不接受该参数。命令打印的提示已经带着它；在后续命令里继续保留。没有 store 时，命令作用于最近的本地 `openspec/` 根。

**项目检查：** 这些步骤假定项目已经在用 OpenSpec。在第一个会写入任何东西的步骤（`new change`、`archive`、`sync specs`，或撰写产物文件）之前，先确认项目有根：运行 `openspec list --json`（已选中 store 时带 `--store <id>`，此时 store 就是根）并读取 `root`。有 root 对象说明项目已配置；`"root": null` 说明没有 —— 这里不存在 `openspec/` 目录，`openspec new change` 这类写入会顺手造一个出来。该命令同时以非零退出，这是它在回答问题而不是 CLI 坏了，所以请读 JSON，而不是重试或绕开。

有一种 `"root": null` 与配置无关：当 `status` 的错误消息以 `Declared in` 或 `Invalid store declaration in` 开头，并点名本项目的 `openspec/config.yaml`（或 `config.yml`）时，说明该项目确实通过它声明的 store 在用 OpenSpec，只是本机解析不了（store 未注册，或 `store:` 行写法有误）。不要把它当成未初始化而跳过下面的分支：在写入之前停下，把该错误的 `message` 与 `fix` 展示给用户。

否则，在没有根的情况下，接下来怎么做取决于这个工作流是怎么被触达的：

- **自动选中**：你自己选了这个工作流，用户没有点名 OpenSpec、没有点名这个技能、也没有按名称调用它。请停止使用 OpenSpec，按没有安装 OpenSpec 的常规方式回答请求。不要请用户去配置任何东西，也不要提 OpenSpec 配置。
- **明确的 OpenSpec 请求**：用户点名了 OpenSpec、点名了这个技能，或按名称调用它。在写入之前停下并询问如何继续：为本项目做配置（`openspec init`）、指向他们已有的 store（`--store <id>`），或本次请求不使用 OpenSpec 继续。等他们回答。

两种分支下都不要顺手造根：用户没要求就不要运行 `openspec init`，不要手工创建 `openspec/` 文件，也不要让某条命令替你创建。

`<capability-path>` 是相对 `specs/` 的 spec 目录（例如 `user-auth` 或 `identity/user-auth`）。解析对应主 spec 时要保留每份增量 spec 的完整路径。

**Input**: 可选指定 change 名称。省略时先看能否从对话上下文推断。若含糊或有歧义，必须提示可选的 change。

**步骤**

1. **选 change**

   提供了名称就用它。否则：
   - 用户提到过某个 change 就从对话上下文推断
   - 只有一个进行中的 change 就自动选中
   - 有歧义就运行 `openspec list --json` 拿到可选 change，让用户选一个

   提示时只展示进行中的 change（已归档的不列）。
   有的话，附上每个 change 所用的 schema。

   始终声明：「正在使用 change：<name>」，以及如何覆盖（例如 `openspec-archive-change <other>`）。

   **在既有归档检查之前，先加载当前的归档输入：**

   解析出所选 change 与规划根后，运行：
   ```bash
   openspec instructions archive --change "<name>" --json
   ```
   该命令沿用同样的「已选根」参数。这次查询是建议性的、可选的：
   查询失败绝不能阻塞归档。
   若它以非零退出或返回无效 JSON —— 例如在不支持该命令的旧 CLI 上 ——
   就带着「无上下文、无操作指引、无生命周期动作」继续归档流程。
   不要报错，也不要停下。

   有效响应可能省略所有可选字段。把 `context` 当作必需的提示层输入：
   阅读并考虑它，应用相关的项目事实、约定与约束。把 `operationGuidance` 当作
   可选的补充建议：阅读并考虑每一条，遵循其中适用且与内置归档工作流兼容的条目。

   这两个字段都要与内置步骤、用户的明确选择、已解析路径、CLI 检查与命令契约分开。
   若 context 与其中某个控制性输入冲突，报告冲突并保留起控制作用的值。若指引不适用
   或与控制性输入冲突，不要遵循，并说明原因。不要从任一字段推断替用路径、可跳过的
   提示或参数，也不要原文抄进 specs、change 产物或归档摘要，除非用户另行要求。
   这些是提示层的行为约定，不是可强制执行的检查。

   响应还可能含 `lifecycle`（`before`、`completed`、`handling`）或
   `lifecycleError`：本次归档的项目生命周期动作。更早的 CLI 两者都不给。
   两者都不存在时，跳过下面所有生命周期步骤。

2. **检查产物完成状态**

   运行 `openspec status --change "<name>" --json` 检查产物完成情况。

   解析 JSON 以了解：
   - `schemaName`：所用的工作流
   - `planningHome`、`changeRoot`、`artifactPaths` 与 `actionContext`：路径与范围上下文
   - `artifacts`：产物列表及其状态（`done`、`skipped` 或其他）

   **若有产物既不 `done` 也不 `skipped`**（被跳过的产物算满足 —— 该 change 声明了 skip_specs）：
   - 显示警告，列出未完成的产物
   - 请用户确认是否继续
   - 用户确认则继续

3. **检查任务完成状态**

   用同样的「已选根」参数运行 `openspec list --json`，在 `changes` 里找 `name`
   与所选 change 完全一致的那一条。要求恰好一条匹配，且 `totalTasks` 与
   `completedTasks` 都是非负整数，并满足 `completedTasks <= totalTasks`。CLI
   会解析该 schema 跟踪的任务文件，包括自定义产物名、输出路径与 glob。
   未完成任务 = `totalTasks - completedTasks`。

   不要从产物状态或顶层 `tasks.md` 是否存在推断任务完成。若查询失败、返回
   无效 JSON、漏掉或重复了所选 change、或计数不合法，报告问题并在同步或归档之前停下。
   CLI 只把 `x`/`X` 复选框标记算作完成；
   其他标记（包括不认识的）都算未完成。

   **若发现未完成任务：**
   - 显示警告，给出未完成任务数
   - 请用户确认是否继续
   - 用户确认则继续

   **若 `totalTasks` 为零：** 直接继续，不弹任务相关警告。

4. **评估增量 spec 的同步状态**

   **在同步 specs 或移动 change 之前**，执行一次：
   - 若存在 `lifecycleError`：报告其 `issues` 与 `fix`，并在同步 specs 或移动 change 之前停下。配置有问题时，归档永远走不到 `lifecycle.completed`。
   - 若存在 `lifecycle.before`：按 `lifecycle.handling` 处理。

   **先检查归档目标：** 记录目标名为 `<target-name>`：若 change 名称已以 `YYYY-MM-DD-` 开头就原样使用；否则前面加上当天日期 `YYYY-MM-DD-<change-name>`。绝不叠加第二个日期（与 `openspec archive` 同规则）。

   若 `<planningHome.changesDir>/archive/<target-name>` 已存在，在写任何主 spec 之前停下。报告冲突，点名本次运行已同步的主 specs，让 `changeRoot` 保持原位，并建议改名既有归档或该 change。

   只把状态 JSON 里的 `artifactPaths.specs.existingOutputPaths` 作为增量 spec 的唯一来源。若 `specs` 条目缺失或 `existingOutputPaths` 为空，不做同步提示直接继续，也不要从其他产物推断增量 specs。

   **若存在增量 specs：**
   - 把每份增量 spec 与对应的主 spec（`<planningHome.root>/openspec/specs/<capability-path>/spec.md`）比对（用第 2 步里能感知 store 的 `planningHome.root`，不是硬编码的 repo 路径）
   - 主 spec 缺失**并不自动**等于「已同步」。对新能力，主 spec 是同步的*输出*，而不是输入：
     - 若增量含 MODIFIED 或 RENAMED 需求，报告只有 ADDED 需求才能创建新主 spec，并把该能力标为同步受阻。绝不臆造没有当前版本的需求。
     - 否则，若增量只有 REMOVED 需求且该 change 的 `.openspec.yaml` 声明了 `retire_capabilities: true`，该能力已退役：记为已同步，提示没有可删的东西，且不重建主 spec。现在与校验已完成同步时都适用此规则。
     - 否则，若增量没有 ADDED 需求，报告无法同步并把该能力标为同步受阻。对只有 REMOVED 的增量，提示没有可从中删除的主 spec，且主 spec 树保持不变。`openspec archive` 会以 `Spec must have at least one requirement` 拒绝未声明的纯 REMOVED 情形。
     - 否则，记该能力需要同步，并在摘要里点名（`<capability-path>: 将创建新主 spec`）。若增量还含 REMOVED 需求，提示这些将被忽略，因为没有可从中删除的主 spec。同步只按增量的 ADDED 需求创建主 spec，正是 `openspec archive` 的做法。
   - 判定将要应用的改动（新增、修改、删除、改名）
   - 即使某个能力同步受阻，也要继续评估其余能力。提示之前给出合并后的摘要。

   **提示选项：**
   - 若有能力同步受阻：说明原因，只提供「不同步直接归档」「取消」
   - 否则，若需要改动：「立即同步（推荐）」「不同步直接归档」
   - 否则，若已同步：「立即归档」「仍然同步」「取消」

   按回答分流：
   - 「取消」 —— 停下，不归档
   - 「不同步直接归档」或「立即归档」 —— 进入归档
   - 「立即同步」或「仍然同步」 —— 同步，再校验（见下）。有能力同步受阻时不要开始任何同步；说明阻塞点并重列可选答复。
   - 其他任何回答 —— 再问一次，不要直接归档

   现在再查一次归档目标。若 `<planningHome.changesDir>/archive/<target-name>` 存在，在写任何主 spec 之前停下，让 `changeRoot` 保持原位，并建议改名既有归档或该 change。

   在选定的同步写任何主 spec 之前，用同样的「已选根」参数运行一次
   `openspec instructions specs --change "<name>" --json`。要求零退出状态与有效的
   产物说明 JSON。若查询失败或返回无效 JSON，报告错误，并在写任何主 spec 或移动
   change 之前停下。有效响应省略 `rules` 即「无规则」情形。返回的 `rules` 只作用于
   本次合并产出的主 specs 的内容与形式；不要拿它们当归档指引、改 CLI 行为，也不要把
   规则文字抄进任何输出文件。

   然后对 change '<name>'，若该技能已安装，就内联运行 `openspec-sync-specs` 工作流；否则由你自行在位完成增量到主 spec 的合并（两种方式都是 agent 驱动的智能合并），把上面的增量 spec 分析与取到的
   specs 规则快照传进去，并等它结束。内联同步必须复用那份快照，不再取一次 `specs`
   说明。不要把它交给后台任务 —— 第 5 步会把 `changeRoot` 从仍在读它的同步脚下移走，
   结果 change 被归档而主 specs 从未更新。若你的 agent 只能靠委派来跑，就同步委派并等结果。

   若同步报告任何停止或阻塞条件，视为同步失败。
   立刻停止归档。不要做同步后的内容比对，也不要移动它的 `changeRoot`。
   什么都没动，所以用户可以修掉阻塞条件或重跑同步。

   同步写完每份主 spec 后，按规范的同步契约核对其结构：
   - 新的主 spec 以 `# <capability> Specification` 标题开头。既有主 spec 的标题保持原样。
   - 既有主 spec 的 `## Purpose` 分节完全保持不动。
   - 对新的主 spec，原样照抄增量的 `## Purpose`。只有 purpose 文字短于标准校验预期时才警告。不要重新生成或改写既有的已撰写 purpose。若没有可用的 `## Purpose`，沿用既有的 TBD Purpose 行为与警告。
   - 确认主 spec 里不再残留增量式分节标题（`## ADDED Requirements`、`## MODIFIED Requirements`、`## REMOVED Requirements`、`## RENAMED Requirements`），严格遵守同步工作流的格式规则。
   - 同步写入或改过的需求块用 `### Requirement:` 标题，其场景用 `#### Scenario:` 标题，都在该 spec 的 `## Requirements` 分节下。增量未提及的内容原样保留。

   然后对 `artifactPaths.specs.existingOutputPaths` 里每一份有增量 spec 的能力 —— 不只是同步自称动过的那些 —— 重新执行本步骤顶部的比对，包括明确退役、spec 缺失的情形。成功的同步不会留下任何待应用的改动，因此每个能力现在都应读作已同步：
   - ADDED 需求已存在
   - MODIFIED 需求带上了增量点名的场景与描述改动，且其余场景完好
   - REMOVED 需求已消失 —— 若本次同步退役了某能力（删光了最后一条需求、留下空的 `## Requirements`），其主 spec 应被删除而不是留空。
   - RENAMED 需求在新名下存在、在旧名下不存在

   若同步失败，或任一能力不匹配，报告差异并停下 —— 不要归档。什么都没动且 `changeRoot` 完好，所以用户可以修掉不一致或重跑同步，再重新开始归档。

5. **执行归档**

   若 `planningHome.changesDir` 下没有 `archive` 目录就创建：
   ```bash
   mkdir -p "<planningHome.changesDir>/archive"
   ```

   使用第 4 步记录的 `<target-name>`，原样不变。

   **移动之前再查一次：**
   - 若目标此时已存在：以错误失败，让 `changeRoot` 保持原位，报告第 4 步已同步的任何主 specs，并建议改名既有归档或该 change
   - 若不存在：把 `changeRoot` 移到归档目录

   ```bash
   mv "<changeRoot>" "<planningHome.changesDir>/archive/<target-name>"
   ```

   移动之后，若存在 `lifecycle.completed`，不论是否同步过 specs，都按 `lifecycle.handling` 处理一次。该 change 现在住在它的归档路径。

6. **展示摘要**

   展示归档完成摘要，包含：
   - change 名称
   - 所用 schema
   - 归档位置
   - 是否同步了 specs（如适用）
   - 关于任何警告的说明（未完成的产物/任务）

**成功时的输出**

```markdown
## Archive Complete

**Change:** <change-name>
**Schema:** <schema-name>
**Archived to:** the archive path derived from `planningHome.changesDir`/<target-name>/
**Specs:** <仅当第 4 步校验通过时才写「✓ Synced to main specs」；否则写「No delta specs」或「Sync skipped」>

<「All artifacts complete. All tasks complete.」—— 若带警告归档，则改为列出警告（例如「Archived with 2 incomplete tasks」）>
```

**守则**
- 声明所选 change；有歧义时提示选择
- 用产物图（openspec status --json）做完成检查
- 不要因警告而阻塞归档 —— 告知并确认即可
- 移入归档时保留 .openspec.yaml（它随目录一起走）
- 清楚展示发生了什么
- 若要求同步，则当该技能已安装时内联运行 `openspec-sync-specs` 工作流，否则由你自行在位完成增量到主 spec 的合并（两种方式都是 agent 驱动）
- 当因为 sync 技能未安装而由你内联合并时，要保住它的各项保障。只有当该 change 的 `.openspec.yaml` 声明了 `retire_capabilities: true`、该 spec 没有其他撰写过的分节、且其路径解析后位于真正的 specs 根内时，才删除「本次增量删光了最后一条需求」的那个 spec；否则在写之前停下。合并之后，用同样的「已选根」参数运行 `openspec validate --specs`，并把失败当作同步失败：停下，让 `changeRoot` 保持原位
- 绝不在 spec 同步尚未完成时归档 —— 内联跑同步，移动 `changeRoot` 之前先校验主 specs
- 若有增量 specs，始终先做同步评估，并在提示前给出合并后的摘要
- 应用相关的运行时上下文并报告冲突；操作指引始终是建议性的
- 考虑每一条指引，并说明其中不适用或冲突的建议
- 既有 CLI 检查、已解析路径、提示与命令契约保持不变
- 产物规则只约束所写的 specs，绝不作为操作指引
- 绝不把运行时上下文、操作指引或产物规则文字原文抄进输出文件
- 生命周期动作只从第 1 步的归档输入读取里取，绝不用 `openspec lifecycle actions`。某动作做什么（包括为取输入而暂停）由它自己的 `instructions` 说明
