---
name: openspec-sync-specs
description: 把 OpenSpec change 里的增量 specs 同步到主 specs。当用户想用增量 spec 更新主 specs、但不想归档该 change 时使用。用户说「openspec sync」或「opsx sync」时也使用。
allowed-tools: Bash(openspec:*)
license: MIT
compatibility: Requires openspec CLI.
metadata:
  author: openspec
  version: "1.0"
---

把某个 change 的增量 specs 同步到主 specs。

这是**agent 驱动**的操作 —— 你读增量 specs 并直接编辑主 specs 来应用改动。这样能智能合并（例如只加一个场景，而不是整条需求照抄）。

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

   提示时，展示带有增量 specs 的 change（即 `specs/` 目录下有内容的）。

   始终声明：「正在使用 change：<name>」，以及如何覆盖（例如 `openspec-sync-specs <other>`）。

2. **解析 change 上下文**

   运行：
   ```bash
   openspec status --change "<name>" --json
   ```

   JSON 里含 `planningHome.root`。主 specs 位于 `<planningHome.root>/openspec/specs/` —— 下文每个主 spec 路径都用这个（能感知 store 的）根，而不是硬编码的 repo 路径。选中 store 时它指向该 store，而不是当前仓库。

3. **找增量 specs**

   只把状态 JSON 里的 `artifactPaths.specs.existingOutputPaths` 作为增量 spec 路径的唯一来源。若 `specs` 条目缺失或 `existingOutputPaths` 为空，报告没有可同步的增量 specs，不要从其他产物推断，并停下，不请求产物说明也不写主 spec。

   除非调用方缩小了集合，否则同步 `existingOutputPaths` 里的每个路径。调用方通过点名 `existingOutputPaths` 中若干完整条目来缩小集合 —— 那些绝对值要原样照抄。archive 内联就是这么做的，用户也可以这么做（例如只选以 `/specs/billing/invoices/spec.md` 结尾的那一条）。然后就只同步点名的路径，其余增量 specs 原样不动：bulk archive 会排除找不到实现的增量，若照样同步，就会写出调用方有意扣下的主 spec。把这份缩小后的选择带到第 4 步；绝不重新放宽回全量。若点名的路径不在 `existingOutputPaths` 里，不要同步它 —— 报告并停下，而不是默默丢掉。若点名列表为空，报告没有可同步的内容，并停下，不写主 spec。

   每个增量 spec 文件含这样的分节：
   - `## ADDED Requirements` —— 新增的需求
   - `## MODIFIED Requirements` —— 对既有需求的改动
   - `## REMOVED Requirements` —— 要删除的需求
   - `## RENAMED Requirements` —— 要改名的需求（FROM:/TO: 格式）

   若找不到增量 specs，告知用户并停下。

4. **对每份增量 spec，把改动应用到主 specs**

   第一次写主 spec 之前，先取得一份当前的 specs 规则快照：
   - 若本次是 archive 内联调用本工作流，且已从 `openspec instructions specs --change "<name>" --json` 拿到有效快照，就复用它，不要再取一次同样的说明。
   - 否则现在就用同样的「已选根」参数运行该命令一次。
   - 若直接查询以非零退出，或返回无效的产物说明 JSON，报告错误并在写任何主 spec 之前停下。不要把这次失败当作「没有规则集」。
   - 有效响应中省略了 `rules`，意味着没有配置产物规则，既有的语义合并照常进行。

   返回的 `rules` 只作用于本次合并产出的主 specs 的内容与形式。产物规则不是操作指引，不能改变已选根、增量路径、CLI 检查或工作流步骤。把它们的文字当约束用，但不要原文抄进主 spec 或摘要。

   对第 3 步选中的每个能力增量 spec 路径 —— 完整的 `existingOutputPaths` 列表，或调用方给出时的缩小子集（它们可能属于所选 store，而不属于 repo）：

   a. **读增量 spec**，弄清打算做的改动

   b. **读主 spec**，位于 `<planningHome.root>/openspec/specs/<capability-path>/spec.md`（可能尚不存在）

      **若它尚不存在**（新能力），与 `openspec archive` 的做法保持一致：
      只允许应用 ADDED 需求 —— d 步据此创建 spec。MODIFIED 与 RENAMED 没有可作用的需求，
      因此停止该能力的同步，并报告其主 spec 不存在、新 spec 只允许 ADDED；绝不臆造缺失的需求。
      REMOVED 没有可删的东西 —— 跳过并给出警告。

   c. **智能地应用改动**：

      **ADDED Requirements：**
      - 主 spec 里没有该需求 → 加上
      - 该需求已存在 → 更新成一致（按隐式 MODIFIED 处理）

      **MODIFIED Requirements：**
      - 在主 spec 里找到该需求
      - 应用改动 —— 可能是：
        - 增加主 spec 还没有的新场景
        - 修改既有场景
        - 改需求描述
      - 保留增量里未提及的场景/内容

      **REMOVED Requirements：**
      - 从主 spec 删掉整条需求块
      - 退役该能力。删除整个 `spec.md` —— 以及在其内部再无他物时一并删除该目录 ——
        仅当以下全部成立时：
        1. *本次运行* 删完需求后不再有任何需求块；
        2. spec 其余部分格式良好（仍有 `## Purpose`）；
        3. 本次同步之前主 spec 不是本就为空 —— 若你什么都没删，就什么都别改；
        4. 整个文件里其余每个非空行都能归为标题、Purpose、Requirements 标题，或某条规范需求
           的陈述、场景、围栏示例；
        5. 该 change 的 `.openspec.yaml` 声明了 `retire_capabilities: true`；
        6. `spec.md` 解析后位于真正的 specs 根内（不要顺着能力目录的符号链接去删外部文件）。
        若删掉所选需求后将不再有任何需求块，而任一退役条件不满足，就不要改主 spec。停止
        该能力的同步，报告阻塞条件，并告诉用户如何解决。绝不写入或留下空的 `## Requirements` 分节。
        若只是缺那个标记，也要说明 —— 这是用户唯一能补上、让退役通过的东西。
      - 删文件也会删掉它的 `## Purpose`；任何其他分节都会阻塞退役。报告退役时点名 Purpose。
        仅当该 spec 原本位于调用方的 checkout 里时才给出可直接粘贴的 `git checkout`；
        否则给出限定在 checkout 范围的恢复指引。

      **RENAMED Requirements：**
      - 找到 FROM 需求，改名为 TO

      **增量里的 `## Purpose`：**
      - 主 spec 已有一份且它是权威 —— 不要动它
        （`openspec archive` 就是这么做的：给出警告后继续）

   d. **若能力尚不存在，创建新的主 spec**：
      - 仅当增量有 ADDED 需求可放入，且 b 步没有 MODIFIED 或 RENAMED 需求阻塞该能力时才创建。
        否则什么都不创建，也别动 specs 目录。对只有 REMOVED 的增量，若该 change 的
        `.openspec.yaml` 声明了 `retire_capabilities: true`，报告它已退役并继续，不重建 spec。
        没有该标记时，报告同步受阻：`openspec archive` 会以
        `Spec must have at least one requirement` 拒绝它。空增量没有可同步的操作；同样报告受阻。
        绝不写入空的 `## Requirements` 分节。
      - 创建 `<planningHome.root>/openspec/specs/<capability-path>/spec.md`
      - 加 Purpose 分节：增量有 `## Purpose` 就原样照抄其正文（`openspec archive` 就是这么做的）；
        只有它没有时才写一个简短的 TBD 占位
      - 加 Requirements 分节，放入 ADDED 需求
      - 遵循下面的**主 Spec 格式参考**

5. **校验更新后的主 specs**

   用此前同样的「已选根」参数运行 `openspec validate --specs`。若校验失败，报告问题，不要声称同步成功。

6. **展示摘要**

   应用完所有改动后，归纳：
   - 更新了哪些能力
   - 做了什么改动（需求的增/改/删/改名）
   - 哪些新建主 spec 还留着 TBD Purpose 占位，好让它现在就补上而不是一直挂着
   - 哪些能力被退役，点名被删的 `spec.md`、它的 Purpose，以及可直接粘贴的 `git checkout` 或限定在 checkout 范围的恢复指引

**增量 Spec 格式参考**

```markdown
# Spec Delta

## Purpose

Only on a delta that introduces a brand-new capability. Seeds the new main spec.

## ADDED Requirements

### Requirement: New Feature
The system SHALL do something new.

#### Scenario: Basic case
- **WHEN** user does X
- **THEN** system does Y

## MODIFIED Requirements

### Requirement: Existing Feature
The system SHALL keep doing the existing thing, now also handling A.

#### Scenario: Scenario the main spec already has
- **WHEN** user does X
- **THEN** system does Y

#### Scenario: New scenario to add
- **WHEN** user does A
- **THEN** system does B

## REMOVED Requirements

### Requirement: Deprecated Feature

## RENAMED Requirements

- FROM: `### Requirement: Old Name`
- TO: `### Requirement: New Name`
```

**主 Spec 格式参考**

主 specs 是增量合并**进**的地方。它们绝不能含增量的操作标题（`## ADDED/MODIFIED/REMOVED/RENAMED Requirements`）—— 同步之后，每条需求都住在单一的 `## Requirements` 分节下：

```markdown
# <capability> Specification

## Purpose
Short description of what this capability does and why it exists.

## Requirements

### Requirement: New Feature
The system SHALL do something new.

#### Scenario: Basic case
- **WHEN** user does X
- **THEN** system does Y
```

**核心原则：智能合并**

与程序化合并不同，你是合并而不是覆盖：
- 一个 MODIFIED 块承载整条需求 —— 正文加上改动后仍存活的每个场景。`openspec validate` 与 `openspec archive` 都会拒绝丢掉主 spec 仍有场景的写法。
- 增量未提及的内容原样保留，并沿用主 spec 既有顺序
- 用你的判断合理地合并改动

**成功时的输出**

```markdown
## Specs Synced: <change-name>

Updated main specs:

**<capability-1>**:
- Added requirement: "New Feature"
- Modified requirement: "Existing Feature" (added 1 scenario)

**<capability-2>**:
- Created new spec file
- Added requirement: "Another Feature"

Main specs are now updated. The change remains active - archive when implementation is complete.
```

**守则**
- 改动之前先读增量 spec 与主 spec
- 保留增量未提及的既有内容
- 绝不把增量文件原样拷进主 spec —— 要合并内容，让主 spec 保持「主 Spec 格式参考」的结构，且不含增量操作标题
- 有不明确处就请求澄清
- 边做边展示你改了什么
- 该操作应当幂等 —— 跑两遍结果相同
- 只用 `artifactPaths.specs.existingOutputPaths`；绝不从无关产物推断增量 specs
- 尊重调用方给出的 `existingOutputPaths` 子集；绝不重新放宽回全量
- 直接同步时只取一次 specs 说明；内联时复用 archive 给的快照
- specs 说明返回非零或无效 JSON 时，在每次写主 spec 之前停下
- 产物规则只约束所写的 specs，绝不拷贝进输出文件
