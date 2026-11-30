# 术语表

> 每个 OpenSpec 术语，一行定义。

OpenSpec 复用了不少在 git、CI 和智能体工具里有别的含义的词。每一行给出 OpenSpec 里的含义。最后一列在可用时链接到更详细的说明。

| 术语 | 定义 | 更多 |
|---|---|---|
| **Apply** | 实施一个 change 提案里的任务。Skill：`openspec-apply-change`。 | [实施一个 change](skills.md#openspec-apply-change) |
| **Archive** | 完成一个 change 提案：把它的增量合并进主 specs，并把文件夹移入 `openspec/changes/archive/`。 | [快速上手](../start/quickstart.md) |
| **Artifact** | change 提案里的规划文档：`proposal.md`、增量 specs、`design.md`、`tasks.md`。不是构建产物。 | [产物](schemas/spec-driven/index.md#artifacts) |
| **Capability** | 系统中的一个行为领域。每个能力在 `openspec/specs/<capability>/spec.md` 有一份 spec。 | [能力](schemas/spec-driven/index.md#proposalmd) |
| **Change proposal** | 一个工作单元：`openspec/changes/<name>/` 下存放其规划产物的文件夹。常简称"change"。不是 git 提交。 | [提出](../start/quickstart.md#step-2-propose) |
| **Command** | 在 OpenSpec 1.x 里，指工作流的可输入入口（`/opsx:propose`、`/opsx-propose`）。OpenSpec 2.0 只安装 skills。 | [支持的工具](supported-tools.md) |
| **Continue** | 为已有的 change 提案创建下一个规划产物。Skill：`openspec-continue-change`。 | [Skills](skills.md) |
| **Delivery** | 1.x 里指工作流的安装形式：skills、commands 或两者。2.0 中已弃用。 | [升级到 2.0](../help/upgrade-to-2.md) |
| **Delta spec** | change 提案里的 spec，只列出变化内容，放在 `ADDED`、`MODIFIED`、`REMOVED`、`RENAMED` 标题下。 | [增量规范](schemas/spec-driven/index.md#delta-specs-specmd) |
| **Explore** | 在提出提案之前，和智能体把想法想透。不写代码。Skill：`openspec-explore`。 | [探索一个想法](skills.md#openspec-explore) |
| **Fast-forward** | 一次创建 change 提案及其全部规划产物，可直接实施。Skill：`openspec-ff-change`。不是 git 的 fast-forward。 | [Skills](skills.md) |
| **Legacy workflow** | OPSX 之前的 `/openspec:*` 命令。 |  |
| **Loop** | change 提案走过的循环：探索、提出、评审、实施、归档。 | [快速上手](../start/quickstart.md) |
| **Main specs** | `openspec/specs/` 目录树：系统当前已达成一致的行为。归档会把增量合并进去。还没有 spec 的能力会依据其 `ADDED` 需求生成一份。 | [归档](../start/quickstart.md#step-5-archive) |
| **OpenSpec root** | 命令解析到并操作的 `openspec/` 目录树：你仓库里的，或某个 store 里的。 | [Stores](../multi-repo/stores.md#where-artifacts-get-created-when-using-stores) |
| **OPSX** | 当前的 OpenSpec 工作流体系。它在 1.x 的命令使用 `/opsx:` 前缀。 |  |
| **Profile** | init 安装哪些工作流：`core` 或 `custom`。 | [Profiles](../customize/profiles.md) |
| **Propose** | 创建 change 提案，并一步生成它的全部规划产物。Skill：`openspec-propose`。 | [快速上手](../start/quickstart.md) |
| **Registry** | 已注册 store 的机器级列表，位于 `registry.yaml`。不是包注册表。 | [CLI](cli.md#openspec-store) |
| **Requirement** | 系统必须具备的一项行为，用 SHALL 书写：spec 里的 `### Requirement:`。 | [增量规范](schemas/spec-driven/index.md#delta-specs-specmd) |
| **Scenario** | 需求之下的可测试示例，采用 WHEN/THEN 形式。 | [增量规范](schemas/spec-driven/index.md#delta-specs-specmd) |
| **Schema** | 定义 change 提案产出哪些产物、按什么顺序。不是 JSON Schema。 | [Schemas](schemas/index.md) |
| **Skill** | 工作流的指令，安装在你的 AI 工具读取它们的位置（`.agents/skills/` 等）。 | [Skills](skills.md) |
| **Spec** | 描述某个能力当前如何行为的文件，位于 `openspec/specs/<capability>/spec.md`。 | [归档](../start/quickstart.md#step-5-archive) |
| **spec-driven** | 默认 schema：proposal、增量 specs、design、tasks。 | [spec-driven](schemas/spec-driven/index.md) |
| **Store** | 在你机器上注册的独立 OpenSpec 仓库，用于跨仓库规划。不是数据存储。 | [Stores（beta）](../multi-repo/stores.md) |
| **Sync** | 把已实施的增量合并进主 specs，但不归档。Skill：`openspec-sync-specs`。 | [Skills](skills.md) |
| **Template** | schema 为每个产物提供的起始内容。 | [Schemas](../customize/schemas.md) |
| **Update** | 作为 skill（`openspec-update-change`）：修订 change 提案的规划产物。作为 CLI 命令（`openspec update`）：刷新 OpenSpec 已安装的文件。 | [更新一个 change](skills.md#openspec-update-change)、[CLI](cli.md) |
| **Verify** | 归档前检查实现是否与 change 提案的产物一致。Skill：`openspec-verify-change`。 | [Skills](skills.md) |
| **Workflow** | 一个有名字的 OpenSpec 动作（propose、apply、archive 等），以 skill 形式安装到你的 AI 工具里。 | [配置你的项目](../start/setup.md) |
| **Workset** | 一份个人本地文件夹分组，在一个工具里一起打开。不是 store，也不共享任何东西。 | [Worksets（beta）](../multi-repo/worksets.md) |
