---
name: openspec-ff-change
description: 快进完成 OpenSpec 产物创建。当用户想快速一次性建好实施所需的全部产物、不想逐个来的时候使用。用户说「openspec ff」或「opsx ff」时也使用。
allowed-tools: Bash(openspec:*)
license: MIT
compatibility: Requires openspec CLI.
metadata:
  author: openspec
  version: "1.0"
---

快进完成产物创建 —— 一口气生成开始实施所需的全部内容。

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

2. **创建 change 目录**
   ```bash
   openspec new change "<name>"
   ```
   这会在 CLI 解析出的规划位置创建一个脚手架化的 change。

3. **取得产物构建顺序**
   ```bash
   openspec status --change "<name>" --json
   ```
   解析 JSON 以获得：
   - `applyRequires`：实施前需要的产物 ID 数组（例如 `["tasks"]`）
   - `artifacts`：全部产物列表，每个带 `status` 与 `requires` 边（它直接依赖的产物 ID）
   - `planningHome`、`changeRoot`、`artifactPaths` 与 `actionContext`：路径与范围上下文。用它们，不要假设是 repo 内相对路径。

4. **创建所需集合中的每个产物**

   用一份待办列表跟踪各产物的进度。

   按依赖顺序遍历产物（先处理无未完成依赖的产物）：

   a. **对每个 `ready`（依赖已满足）的产物**：
      - 取说明：
        ```bash
        openspec instructions <artifact-id> --change "<name>" --json
        ```
      - 说明 JSON 含：
        - `context`：项目背景（对你的约束 —— 绝不写进产物）
        - `rules`：产物专属规则（对你的约束 —— 绝不写进产物）
        - `template`：写产物文件所用的结构
        - `instruction`：该类产物的 schema 专属指引
        - `skipped`/`warning`：当 change 声明了 skip_specs 且该产物不该被创建时出现 —— 停下并换一个产物
        - `resolvedOutputPath`：写产物所用的已解析路径或模式
        - `dependencies`：需阅读作为上下文的已完成产物
      - 读所有已完成的依赖文件作为上下文 —— 始终从磁盘重读，哪怕之前在对话里见过（用户可能改过）
      - **起草前先勘察相关项目**：先读 `context` 与 `rules`，再勘察 `openspec/` 之外相关的实现、邻近测试、配置与文档。勘察保持只读，且与该 change 的规模相称；勘察结论留给后续产物复用，只有确有必要才继续深挖。
        - 从请求与项目上下文判断目标项目；规划位置可能与代码分离。目标不清就问。对全新项目或非代码类 change，勘察现有结构与相关文档。源码不可得时说明这一限制，并在它确实影响计划时询问。
        - 让范围、做法与任务都扎根于你所发现的事实。把观察到的行为与假设、拟新增的内容分开表述；与既有 specs 冲突时把冲突摆出来，而不是默默替它定谁对。
        - 现在就做这些勘察，不要留「探索代码库」「做个计划」这类空泛任务到实施阶段。必要的后续调查要针对某个具体未解问题。
      - 创建任何东西之前先定好输出路径。若 `resolvedOutputPath` 是 glob，按 `instruction` 在 `changeRoot` 内选一个符合该 glob 的具体路径，并确认解析符号链接之后它仍位于 `changeRoot` 之内 —— 各级父目录、以及文件本身（若已存在）都要检查；若不成立就停下并告诉用户。否则输出路径就是 `resolvedOutputPath`
      - 若 `instruction` 字段把创建交给某个技能或命令，只有当它能把产物写到该输出路径才调用；否则停下并告诉用户。之后确认产物文件确实存在于该输出路径
      - 否则用 `template` 作结构创建产物文件，并写到该输出路径
      - 把 `context` 与 `rules` 作为约束应用 —— 但绝不抄进文件
      - 显示简短进度：「✓ 已创建 <artifact-id>」

   b. **一直做到所需集合中的每个产物都存在（不只是 `apply.requires`）**
      - 每创建一个产物，就重跑 `openspec status --change "<name>" --json`
      - 所需集合 = `applyRequires` 加上沿 `status --json` 里 `requires` 边能到达的所有产物 —— 要传递地走完（spec-driven 会闭包到 proposal、specs、design、tasks）。集合之外的产物先别动
      - `status` 只看文件是否存在，所以 `applyRequires` 里的产物显示 `done` 并不意味着它的依赖都存在 —— 提前写 `tasks.md` 会让 `tasks` 显示 done，而 `specs` 从未写过。构建所需集合时要用每个产物的 `requires` 边而不是它的 `status`：`done` 的产物照样列出它依赖什么
      - 已显示 `status: "skipped"` 的产物视为已满足：该 change 在 `.openspec.yaml` 里声明了 `skip_specs`，所以它的文件不该存在。绝不要试图创建
      - 所需集合里缺什么就建什么，然后复查 —— 建好一个可能解开别的
      - 只有在 `status` 已报告它 `skipped`，或它自己的 `instruction` 说明它是条件性产物时才跳过：运行 `openspec instructions <artifact-id> --change "<name>" --json`，只有其 `instruction` 字段标明可选（例如「仅在……时创建」）才跳过。spec-driven 的 `design.md` 符合；`specs` 只能靠上面的 `skipped` 状态，绝不靠你自己的判断。跳过了要告诉用户，并且不要回头再议
      - 依赖是使能条件，不是闸门：若某个必需产物仅因为你跳过一个条件性依赖而仍为 `blocked`，照样写它
      - 当所需集合里每个产物都是 `done`、`skipped`，或被有意跳过时停下

   c. **若某产物需要用户输入**（上下文严重不清）：
      - 请用户澄清
      - 然后继续创建

5. **显示最终状态**
   ```bash
   openspec status --change "<name>"
   ```

**输出**

所有产物完成后，归纳：
- change 名称与位置
- 已创建产物清单及简短说明，外加你跳过的任何条件性产物及原因
- 就绪情况：「实施所需的全部产物均已就绪。」
- 提示语：「计划已可供评审。等你准备好，就让我来实施它。」

**产物创建准则**

- 对每类产物都遵循 `openspec instructions` 的 `instruction` 字段 —— 它是权威指引，即使产物名字很眼熟
- 若 `instruction` 字段要求用某个技能或命令来创建产物，就调用它而不是直接写 —— 但必须是在你已选好并检查过输出路径之后，且它确实能写在那儿
- schema 定义了每个产物该有什么 —— 照它来
- 创建新产物前先读依赖产物作为上下文
- 用 `template` 作为产物文件的结构 —— 填好各节
- **重要**：`context` 与 `rules` 是对**你**的约束，不是文件内容
  - 不要把 `<context>`、`<rules>`、`<project_context>` 块抄进产物
  - 它们指导你写什么，但绝不应当出现在输出里

**守则**
- 创建实施阶段传递依赖的每一个产物，不只是 `apply.requires` 里列出的 id
- 创建新产物前始终读依赖产物 —— 从磁盘重读，而不是从对话记忆（文件可能已变）
- 上下文严重不清就问用户 —— 但更倾向做出合理判断以保持推进
- 若同名 change 已存在，建议改为继续那个 change
- 每写完一个产物就确认文件存在，再进入下一个
