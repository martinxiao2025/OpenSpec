---
name: openspec-verify-change
description: 校验实现是否与 OpenSpec change 的产物一致。当用户想在归档前确认实现完整、正确且自洽时使用。用户说「openspec verify」或「opsx verify」时也使用。
allowed-tools: Bash(openspec:*)
license: MIT
compatibility: Requires openspec CLI.
metadata:
  author: openspec
  version: "1.0"
---

校验实现是否与 change 的产物（specs、tasks、design）一致。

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
   - 有歧义就运行 `openspec list --json` 拿到可选 change，让用户选一个

   提示时，展示 list 返回的所有进行中 change，包括 `status: "no-tasks"` 的。
   有的话，附上每个 change 所用的 schema。
   任务未完成的 change 标为「（进行中）」。

   始终声明：「正在使用 change：<name>」，以及如何覆盖（例如 `openspec-verify-change <other>`）。

2. **查状态以了解 schema**
   ```bash
   openspec status --change "<name>" --json
   ```
   解析 JSON 以了解：
   - `schemaName`：所用的工作流（例如 "spec-driven"）
   - `planningHome`、`changeRoot`、`artifactPaths` 与 `actionContext`：路径与范围上下文
   - 该 change 有哪些产物

3. **取规划上下文并加载产物**

   ```bash
   openspec instructions apply --change "<name>" --json
   ```

   它返回 change 目录、`contextFiles`（产物 ID -> 具体文件路径数组）、`taskTrackingConfigured`，以及顶层 `tasks` 与 `progress` —— 它们由 schema 的 `apply.tracks` 配置匹配到、且能读到的每个具体文件汇总而来。从 `contextFiles` 读全部可用产物。

   把 apply 的 `state` 与 `instruction` 当上下文，不当校验结论。校验期间不要实施任务，也不要归档该 change。忽略本响应里的 `lifecycle` 与 `lifecycleError`。verify 不执行 apply 的生命周期动作。

4. **初始化校验报告结构**

   建一个含三个维度的报告结构：
   - **完整性**：跟踪任务与 spec 覆盖
   - **正确性**：跟踪需求实现与场景覆盖
   - **自洽性**：跟踪对 design 的遵循与模式一致性

   每个维度都可能有 CRITICAL、WARNING 或 SUGGESTION 级问题。

   校验是建议性的。尊重有意的省略，例如 `skip_specs: true`、可选的设计文档，以及不跟踪任务的 schema。不要为了拿到一份干净报告而要求或臆造可选或有意省略的产物。`未校验` 描述的是本报告的局限，不是新的归档前置条件。归档保留它自己的检查与用户确认行为。

   把 schema 未定义的检查、或状态报告为有意跳过的产物，标为**不适用**。可读增量 specs 只含 REMOVED 或 RENAMED 需求、不含 ADDED 或 MODIFIED 需求的 change，其正确性检查也**不适用**（见第 6 步）。把它们排除在跳过检查计数与归档就绪评估之外。只有证据缺失或不可用的适用检查才标为**未校验**。

   若适用检查只有任务证据可用，就只校验任务完成情况，并把其余适用检查（含**代码模式一致性**）标为未校验，原因写「仅有任务证据可用」。

   若产物读不到，或不含可用的需求、场景、设计决策，就把受影响的检查标为未校验并写明具体原因。继续做有剩余证据支撑的检查，但输入只查了一部分并不等于该检查已完整校验。需求缺失影响 spec 覆盖与需求实现映射；场景缺失影响场景覆盖；设计决策缺失影响对 design 的遵循。

5. **校验完整性**

   **任务完成**：
   - 若 `taskTrackingConfigured` 为 false，把**任务完成**报为不适用。不要把空的 `tasks` 当成证据缺失。
   - 否则用顶层 `tasks` 与 `progress` 字段。它们已经汇总了 `apply.tracks` 匹配到的每个可读具体文件，不论被跟踪产物的 ID 是什么；不要从 `contextFiles` 的某个键去推断是否跟踪。
   - 若 `unavailableTrackingFiles` 非空，把**任务完成**标为未校验，并列出每个不可用路径与原因。继续使用任何可读的任务证据，但不要从残缺的 `tasks` 与 `progress` 字段推断完成。
   - 若 `taskTrackingConfigured` 为 true 且 `tasks` 为空，把**任务完成**标为未校验，并按 apply 的 `state` 与 `instruction` 记录原因。仅有非零总数并不构成可评估的任务描述。
   - 用 `progress` 报告已完成与总任务数。
   - 若 `progress.remaining` 大于 0：
     - 对每个列出的未完成任务加 CRITICAL 问题。若剩余数超过列出的未完成任务，还要报告那些没有描述的未勾选复选框，并建议补上描述、完成它们。不要仅凭列出的任务推断完成。
     - 建议：「完成任务：<description>」或「若已实现则标为完成」

   **Spec 覆盖**：
   - 若状态因 `skip_specs: true` 把 spec 产物标为跳过，或该 schema 根本没定义 spec 产物（没有哪个产物的 `artifactPaths.<id>.outputPath` 位于 `specs/` 下），就把依赖 spec 的检查报为不适用。
   - 否则，`contextFiles` 以产物 id 为键，而产物 id 来自当前生效的 schema，所以不要假设有个叫 `specs` 的 id。spec 产物是 `artifactPaths.<id>.outputPath` 位于 `specs/` 下的那些；从 `contextFiles.<id>` 读它们。若这些 spec 文件缺失或为空，就把 **Spec 覆盖**、**需求实现映射**与**场景覆盖**标为未校验；不要把其中任何一个当作干净通过。
   - 若那些 spec 文件里有增量 specs：
     - 抽取所有需求（标有 "### Requirement:" 的，或 `## RENAMED Requirements` 下以 `FROM:`/`TO:` 成对列出的），并记下各自所在的分节：`## ADDED`、`## MODIFIED`、`## REMOVED` 或 `## RENAMED Requirements`。分节决定检查要查什么。
     - 对每条 ADDED 或 MODIFIED 需求（MODIFIED 要查增量里的文字，不是旧措辞）：
       - 在代码库里搜与该需求相关的关键词
       - 判断实现是否大概率存在
     - 若 ADDED 或 MODIFIED 需求看似未实现：
       - 加 CRITICAL 问题：「未找到需求：<需求名>」
       - 建议：「实现需求 X：<description>」
     - 对每条 REMOVED 需求，change 要求该行为消失，所以检查要反过来做：
       - REMOVED 块只带需求名以及可能的 `**Reason**`/`**Migration**` 说明，增量本身并不描述该行为。搜索之前，先读主 spec 里 `<planningHome.root>/openspec/specs/<capability-path>/spec.md` 的基线需求，能力路径与增量 spec 相同。按精确规范化名称匹配，这也是 OpenSpec 应用 REMOVED 块时的规则：`Requirement:` 之后的标题文字，去首尾空白，仅当末尾 `#` 串前有空格或制表符时才去掉它（所以 `C#` 保留自己的 `#`），按区分大小写比较。只是措辞相近的标题不算匹配；改名属于 RENAMED。它的正文与场景才是「必须消失的行为」的证据；绝不只凭需求名去搜。
       - 若该文件里没有这个精确规范化名称的需求 —— 例如早先的同步已应用了删除，或同名近似的 ADDED 需求替换了它 —— 就从同一文件的历史里找回基线，且要在规划仓库而不是当前目录：`git -C "<planningHome.root>" log -p -- openspec/specs/<capability-path>/spec.md`，或在确定应用删除的那个提交后跑 `git -C "<planningHome.root>" show <commit>^:./openspec/specs/<capability-path>/spec.md`。输出为空说明 pathspec 什么都没匹配到，而不是没有基线：`git log` 对未匹配路径也报成功，所以从沉默里下结论之前要复查路径。
       - 若基线相对自己的标题没有任何补充 —— 没有超出重述名称的正文、没有场景 —— 就是不可用证据，与缺失无异。若两处都拿不到可用基线，就把该条目的 **Spec 覆盖**标为未校验并写原因，就此停下：不要搜索，也绝不把未搜索的删除算作通过。
       - 在代码库里搜该行为。`openspec/` 产物或文档里的匹配、只为 Migration 说明或某条 ADDED 需求服务的代码里的匹配，本身都不是证据。报告任何仍在交付已删除行为的代码路径，包括与某条 ADDED 需求共用的那份。
       - 找不到实现是预期结果，但前提是你搜的确实是基线行为。绝不把 REMOVED 需求报成「未找到需求」，也绝不建议去实现它。
       - 若该行为仍然存在：
         - 加 CRITICAL 问题：「已删除的需求仍在实现：<需求名>」
         - 建议：「在 <file>:<lines> 移除残留实现；若该需求有 Migration 说明，按其执行」
     - 对每个 RENAMED 条目（`FROM:`/`TO:`），名称变了但行为不变，所以要按 TO 需求检查那份不变的行为：
       - 不要把 FROM 名称报为缺失，也不要求代码符号、标识符或文件名跟着改名。
       - 若 TO 名称也出现在 MODIFIED 下，其行为在那里按 MODIFIED 文字检查；这里跳过。
       - 否则读主 spec 里 `<planningHome.root>/openspec/specs/<capability-path>/spec.md` 的基线需求，能力路径与增量 spec 相同：取 FROM 名下的那条；只有当 FROM 名缺失（主 spec 已同步）时才取 TO 名下的那条。它的正文与场景就是 TO 需求所保留行为的证据。
       - 在代码库里搜该行为，判断它是否仍被实现。
       - 若看似未实现：
         - 加 CRITICAL 问题：「未找到改名后的需求：<TO 名>」
         - 建议：「恢复 <TO 名> 的行为（由 <FROM 名> 改名而来）；改名不得改变行为」
       - 若找不到或读不到基线需求，就把该条目的 **Spec 覆盖**标为未校验并写原因。绝不把未检查的改名算作通过。

6. **校验正确性**

   若增量 specs 可读，且至少含一条 REMOVED 或 RENAMED 需求、但不含任何 ADDED 或 MODIFIED 需求（该 change 只删或只改名），就把**需求实现映射**与**场景覆盖**报为**不适用**。Spec 覆盖下的 REMOVED 与 RENAMED 检查就是这类 change 的证据（每个有可用基线的 REMOVED 与 RENAMED 条目都在那里按基线行为检查过；那里已标未校验的条目保持未校验），所以不要把这两项检查标为未校验。完全解析不出任何需求的增量 spec 是不可用证据，不是「只删需求」的 change：把这两项检查标为未校验。

   **需求实现映射**：
   - 对增量 specs 里的每条 ADDED 或 MODIFIED 需求（REMOVED 条目，以及不带 MODIFIED 块的 RENAMED 条目，已在 Spec 覆盖下处理）：
     - 在代码库里找实现证据
     - 找到就记下文件路径与行区间
     - 判断实现是否符合需求意图
     - 若发现偏离：
       - 加 WARNING：「实现可能与 spec 有偏离：<details>」
       - 建议：「对照需求 X 复核 <file>:<lines>」

   **场景覆盖**：
   - 对增量 specs 里每条 ADDED 或 MODIFIED 需求下的每个场景（标有 "#### Scenario:"）：
     - 检查代码里是否处理了这些条件
     - 检查是否有测试覆盖该场景
     - 若场景看似未被覆盖：
       - 加 WARNING：「场景未覆盖：<场景名>」
       - 建议：「为该场景补测试或实现：<description>」
   - REMOVED 需求下的场景跳过；那份行为本就该消失。

7. **校验自洽性**

   **对 design 的遵循**：
   - 若 schema 没定义 design 产物（没有 id 为 `design` 的产物，也没有哪个产物的 `artifactPaths.<id>.outputPath` 是 `design.md` 或以它结尾），就把**对 design 的遵循**报为不适用。
   - 若 design 产物的 `contextFiles.<id>` 文件存在：
     - 抽取关键决策（找 "Decision:"、"Approach:"、"Architecture:" 这类分节）
     - 确认实现遵循这些决策
     - 若发现矛盾：
       - 加 WARNING：「未遵循设计决策：<decision>」
       - 建议：「更新实现，或修订 design.md 使之与现实一致」
   - 否则，若 design 产物的 `contextFiles.<id>` 文件缺失或为空：把**对 design 的遵循**标为未校验。有其他支撑产物时，**代码模式一致性**仍会运行；只有任务证据的情形仍只限于任务完成。

   **代码模式一致性**：
   - 若识别不出实现改动，就把**代码模式一致性**标为未校验，并说明缺了什么证据。
   - 否则，复查新代码与项目模式是否一致
   - 检查文件命名、目录结构、编码风格
   - 若发现明显偏离：
     - 加 SUGGESTION：「代码模式偏离：<details>」
     - 建议：「考虑遵循项目模式：<example>」

8. **生成校验报告**

   **汇总记分表**：
   ```markdown
   ## Verification Report: <change-name>

   ### Summary
   | Dimension    | Status           |
   |--------------|------------------|
   | Completeness | X/Y tasks, N reqs|
   | Correctness  | M/N reqs covered |
   | Coherence    | Followed/Issues  |
   ```

   每个「Status」单元格里，报告跑过的检查结果，并对每个被跳过的检查写 `未校验（<原因>）`。若某维度的检查全被跳过，该单元格以 `未校验` 开头。绝不把跳过的检查算作通过。最终评估里把每个未校验或部分校验的检查都当作跳过。N 只计入 ADDED 与 MODIFIED 需求，REMOVED 与 RENAMED 需求另行报告（例如「1 项删除已确认，1 项改名已校验」，或「1 项删除未校验（基线不可用）」）。对只删或只改名的 change，正确性单元格写 `不适用（无 ADDED 或 MODIFIED 需求）`。

   **按优先级列出问题**：

   1. **CRITICAL**（归档前必须修）：
      - 未完成任务
      - 缺失的需求实现
      - 已删除的需求仍在实现
      - 改名后行为已不再实现的需求
      - 每条都要有具体、可执行的建议

   2. **WARNING**（建议修）：
      - spec/design 偏离
      - 场景覆盖缺失
      - 每条都要有具体建议

   3. **SUGGESTION**（可修可不修）：
      - 模式不一致
      - 小的改进
      - 每条都要有具体建议

   **最终评估**：
   - 若有 CRITICAL 问题：「发现 X 个严重问题。归档前请修掉。」若有检查被跳过，还要点名每个被跳过的检查及原因。
   - 若无 CRITICAL 问题、有一个以上警告、且没有检查被跳过：「无严重问题。可考虑 Y 个警告。可以归档（并留意已记录的改进）。」
   - 若只有建议、且没有检查被跳过：「无严重问题或警告。可考虑 Z 条建议。可以归档（并留意已记录的改进）。」
   - 若无问题、且没有检查被跳过：「全部检查通过。可以归档。」
   - 若有检查被跳过且没有 CRITICAL 问题：不要声称可以归档。说「跑过的检查里未发现严重问题。<check(s)> 未校验：<原因>。」警告数非零时一并给出。
   - 每次最终评估都要在建议数非零时给出建议条数。

**校验启发式**

- **完整性**：聚焦客观清单项（复选框、需求清单）
- **正确性**：用关键词搜索、文件路径分析、合理推断 —— 不强求绝对确定
- **自洽性**：只看明显的不一致，不纠缠风格细节
- **误报**：不确定时，宁可 SUGGESTION 而非 WARNING，宁可 WARNING 而非 CRITICAL
- **可执行性**：每条问题都要有具体建议，适用时附文件/行号

**输出格式**

用清晰的 markdown，含：
- 汇总记分表
- 按级分组的问题清单（CRITICAL/WARNING/SUGGESTION）
- 代码引用形如 `file.ts:123`
- 具体、可执行的建议
- 不要「建议复核一下」这种含糊建议
