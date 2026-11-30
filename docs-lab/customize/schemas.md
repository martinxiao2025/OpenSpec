# Schemas

> 改变 OpenSpec 产出什么：产物、它们的顺序，以及模板。

一个 schema 定义 change 提案产出什么：哪些产物、按什么顺序、基于哪些模板。例如内置的默认 schema [spec-driven](../reference/schemas/spec-driven/index.md)，大致按下面的顺序产出这四样，每一件都建立在前一件之上：

```
proposal → specs → design → tasks
```

当你希望这些变成不同的文档时——更少、改名，或者结构不同——就 fork 一个 schema。

<a id="where-schemas-live"></a>
## Schema 放在哪里

OpenSpec 会按顺序在三个地方查找 schema，并用第一个找到的：

1. **你的项目**：`openspec/schemas/`，随仓库一起提交，整个团队都能拿到。
2. **你的机器**：macOS 和 Linux 上是 `~/.local/share/openspec/schemas`（如果你设置了 `$XDG_DATA_HOME`，则在它下面），Windows 上是 `%LOCALAPPDATA%\openspec\schemas`。这里的 schema 在你做的每个项目里都可用。
3. **包内**：像 `spec-driven` 这样的内置 schema，随 openspec 本体一起发布。

同一个名字可以存在于多个位置，越具体的位置优先。`openspec schema which` 会显示当前用的是哪一份：

```
$ openspec schema which spec-driven
Schema: spec-driven
Source: project
Path: /your-project/openspec/schemas/spec-driven

Shadows:
  package: .../openspec/schemas/spec-driven
```

## Schema 里有什么

一个 schema 由一个纯文件文件夹定义：一份声明各产物的 schema.yaml，加上每个产物各一份模板。下面是内置的 `spec-driven`：

```
spec-driven/
├── schema.yaml
└── templates/
    ├── proposal.md
    ├── spec.md
    ├── design.md
    └── tasks.md
```

- **schema.yaml**：声明每个产物、它生成的文件、起始模板、它首先依赖什么，以及智能体创建它时收到的指令。每个字段的约定见 [schema.yaml](../reference/schemas/schema-yaml.md)。
- **templates/**：每个产物一份 markdown 骨架，由智能体填充。

下面是 schema.yaml 里 tasks 产物的条目（已裁剪）：

```yaml
artifacts:
  - id: tasks
    generates: tasks.md
    description: Implementation checklist with trackable tasks
    template: tasks.md
    instruction: |
      ...what the agent is told when creating tasks.md...
    requires:
      - specs
      - design
```

内置 schema 随 openspec 包一起发布，所以你永远不要原地编辑它们。想要自己的副本，就 fork。

## 创建你自己的自定义 schema

有两种方式得到自己的 schema：

1. **Fork 一个已有的 schema**，然后编辑你的副本。当已有 schema 已经接近你想要的样子时，从这里开始，因为里面的一切都已经能跑。
2. **从零开始**：当没有一个合适时，用 `openspec schema init` 搭一个空 schema。

### Fork 一个已有的 schema

1. 在项目根目录下，fork 你想作为起点的 schema：

   ```console
   $ openspec schema fork spec-driven

   Note: Schema commands are experimental and may change.
   ✔ Forked 'spec-driven' to 'spec-driven-custom'

   Source: .../openspec/schemas/spec-driven (package)
   Destination: /your-project/openspec/schemas/spec-driven-custom
   ```

   传第二个参数可以指定名字（`openspec schema fork spec-driven team-flow`）。名字用 kebab-case。

2. 编辑副本：schema.yaml 和各模板。[编辑你的 fork](#editing-your-fork)讲的是该改什么。

3. 校验它：

   ```bash
   openspec schema validate spec-driven-custom
   ```

   这是唯一能在你陷入 change 中途之前，就抓出坏 schema（缺模板、YAML 写错、依赖成环）的命令。

4. 在 openspec/config.yaml 里让项目指向它。这一步得由你来做，因为 fork 不会碰 config.yaml：

   ```yaml
   schema: spec-driven-custom
   ```

5. 新的 change 提案从此遵循你的 schema。更早创建的 change 仍保留它们当初使用的 schema。

如果想把默认 schema 在所有地方都替换掉，又不想碰 config.yaml，就 fork 成相同的名字：`openspec schema fork spec-driven spec-driven`。这时你项目的副本会遮蔽内置的那份，原因见[Schema 放在哪里](#where-schemas-live)。

### 从零开始

`openspec schema init` 会搭建一个新 schema，而不是复制一份：

```console
$ openspec schema init lite --description "Lite flow" --artifacts proposal,tasks

✔ Created schema 'lite'
Schema created at: /your-project/openspec/schemas/lite
Artifacts: proposal, tasks
```

脚手架是空壳。产物只能取内置的四个 id，生成的模板不带任何指令，所以在你自己写好之前，智能体得到的指引更少。之后 fork 的步骤照用：先校验，再让 config.yaml 指向它。

<a id="editing-your-fork"></a>
## 编辑你的 fork

fork 里有两类文件要改：

- **templates/** 改变每份文档的骨架。往 tasks 模板里加一节，之后每个新的 tasks.md 都会以它开头。第一行的 `#` 标题要保留：产物会继承它，所以每个生成的文件都是一个带标题的文档。
- **schema.yaml** 改变工作流本身：存在哪些产物、每个产物首先依赖什么，以及智能体创建它时收到的指令。

例如，为了追求更精简的流程而删掉 design 文档：

1. 从 schema.yaml 中删除 `design` 条目。
2. 从 `tasks` 的 `requires` 列表里移除 `design`。
3. 校验：

   ```console
   $ openspec schema validate spec-driven-custom

   ✓ Schema 'spec-driven-custom' is valid
   ```

跳过了第 2 步的话，校验会抓出来：

```console
✗ Schema 'spec-driven-custom' has errors:
  error: Invalid dependency reference in artifact 'tasks': 'design' does not exist
```

每次手改之后都要校验。否则坏 schema 会在 change 进行到一半、工作流索要一个并不存在的文件时暴露出来。和 config.yaml 一样，schema 的编辑会在下一次运行时到达智能体。

## Fork 是一份快照

`openspec update` 会刷新已安装的 skills，但从不碰 `openspec/schemas/`。你的 fork 会完全按你留下的样子继续工作，这也意味着当内置 schema 演进时，它不会再收到改进。以后想吸收这些改进，就用新名字再 fork 一次内置 schema，再把差异移植过来。

## 共享 schema

共享一个 schema 就是把它的文件夹复制过去。

- **在团队里**：提交 `openspec/schemas/`，仓库里的每个人都会用上。
- **跨你的多个项目**：把文件夹放进[Schema 放在哪里](#where-schemas-live)里提到的用户级目录。
- **来自社区**：[社区目录](https://github.com/Fission-AI/OpenSpec/blob/main/docs/customization.md#community-schemas)列出了共享的 schema。复制一个到 `openspec/schemas/<name>`，它就能像你自己的一样工作。

我们正在做一个 schema registry（公开的和私有的），让 schema 可以按名字安装，而不用手工复制。

### 配合 Superpowers 使用 OpenSpec

社区维护的 [`superpowers-bridge`](https://github.com/JiangWay/openspec-schemas/tree/main/superpowers-bridge) schema 把 OpenSpec 产物接到 [Superpowers](https://github.com/obra/superpowers) 的执行 skills 上。把它复制进你的项目之前，先读这个 bridge 的安装与兼容性说明。

该 bridge 在 OpenSpec 之外独立发布。OpenSpec 不对它的 Superpowers 集成做测试或版本管理。
