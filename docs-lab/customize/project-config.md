# 项目配置

> 用 config.yaml 里几行内容，让工作流按你想要的方式规划 change。

`openspec/config.yaml` 告诉工作流你希望怎样规划 change。

例如，下面的配置会更新 [tasks.md](../reference/schemas/spec-driven/index.md) 产物的创建规则：

```yaml
rules:
  tasks:
    - End every task with a commit
```

智能体运行时，会从这些规则中取材，确保每个任务都以一次提交收尾。

规则要短。这里的一切都会进入智能体的上下文，冗长的规则反而可能让产出变差。

## 工作原理

config.yaml 保存的是智能体在创建产物、或沿工作流推进时会收到的指令。

每次运行都会发生这些事：

1. 你运行一个工作流（例如 `/openspec-propose`）。
2. 智能体调用 [`openspec instructions`](../reference/cli.md) 命令。
3. 该命令从 config.yaml 读取你的 context 和 rules。
4. OpenSpec 的内置指令与你的自定义内容合并成一份提示词，交给智能体。
5. 智能体按这份提示词写产物。

例如，带上一个 `context` 字段和本页开头那条规则，[`openspec instructions`](../reference/cli.md) 为 tasks.md 返回的内容如下（已裁剪并加注）：

```xml
<artifact id="tasks" change="add-dark-mode" schema="spec-driven">

  <!-- 来自你的 config.yaml：context -->
  <project_context>
    Designs and tasks must cover Windows, macOS, and Linux
    Write all artifacts in Spanish
  </project_context>

  <!-- 来自你的 config.yaml：tasks 的 rules -->
  <rules>
    - End every task with a commit
  </rules>

  <!-- 来自 OpenSpec：内置指引 -->
  <instruction>
    ...how to write a good tasks.md...
  </instruction>

  <template>
    ...the tasks.md structure to fill in...
  </template>

</artifact>
```

你的配置先到达，然后是 OpenSpec 的内置指令和模板。rules 是对内置内容的补充，永远不会替换它们。对 config.yaml 的编辑会在下一次运行时送达智能体。

## 字段说明

三个字段决定智能体收到什么。每个字段的精确约定（类型、上限、校验）见[项目配置（config.yaml）](../reference/configuration/config-yaml.md)。

| 字段 | 作用 | 注入到 |
|---|---|---|
| `context` | 智能体始终会收到的指令 | 一切：每个产物、`apply`、`archive` |
| `rules` | 针对某一个产物的额外指令 | 仅该产物的创建过程 |
| `operations` | 指导某一步工作流如何执行 | 仅 `apply` 和 `archive` |

config.yaml 的其他字段（`schema`、`store`、`references`）决定项目使用哪个 schema、哪个 OpenSpec 根目录。约定页有详细说明。

最后一列是精确的，所以某个字段只会到达那里列出的步骤。尤其是 `verify` 永远收不到 `rules`——它对照写好的产物检查实现。

### context

`context` 是智能体在创建产物、应用任务或归档 change 时收到的背景信息。

```yaml
context: |
  We ship cross-platform. Designs and tasks must cover Windows, macOS, and Linux
  Write all artifacts in Spanish
```

用 `context` 承载那些应当影响工作流产出的既定事实与约束。长期的项目文档放在项目自己的文档文件里；智能体读代码就能知道的东西，不要放进来。

**换一种语言**：因为 context 会到达每个产物，你可以加上 `Write all artifacts in Spanish.`，让智能体用西班牙语撰写 proposal、spec、design 和 tasks。

### rules

`rules` 挂在某一个产物上，按产物 id 索引。每一行都会追加到该产物的内置指引：

```yaml
rules:
  proposal:
    - Keep proposals under 500 words
  tasks:
    - Every UI task includes a Playwright test
```

现在 proposal 保持简短，tasks.md 总会规划浏览器测试。其他产物不受影响。

### operations

`operations` 指导智能体如何执行 `apply` 和 `archive`，而不是规定产物写什么：

```yaml
operations:
  apply:
    guidance:
      - Run the linter before marking a task complete
  archive:
    guidance:
      - Summarize what shipped before archiving
```

在 apply 时，智能体会在完成任务的过程中跑 lint。在 archive 时，它会以一份总结收尾。

## 当 config.yaml 还不够时

配置是在标准工作流之上加指令，但它改变不了存在哪些产物、或者产物的结构。当你需要这种级别的控制，或者 rules 无法稳定地引导行为时，就[fork 一个 schema](schemas.md)。
