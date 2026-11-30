# 快速上手

> 你的第一个 change：从想法到归档，无论在新项目还是已有项目里。

开始之前，你需要在机器上装好 CLI（见[安装](installation.md)），并在项目里初始化 OpenSpec（见[配置你的项目](setup.md)）。

## 从空项目开始

你可以在没有选定技术栈、也没有完整架构的情况下开始。在项目文件夹里初始化 OpenSpec，然后让你的智能体和你一起探索各种选项。在你的 AI 对话里：

```text
帮我从零开始探索一个任务追踪器。我还没选技术栈。比较各种方案，帮我选定第一个要构建的功能。
```

先确定第一个 change 需要什么，把后面的架构选择留到以后再定。让智能体提出那一个 change，然后按下面的步骤走。随着项目成长，你可以回头再调整架构。

## 一眼看懂这个循环

每个 change 都走过同样的五步：你先和智能体把想法想透，它起草一份计划，你在任何代码出现之前修正这份计划，然后智能体照着计划构建，最后归档会把实际交付的内容写回你的 specs。

```mermaid
flowchart LR
    explore["1 · 探索<br/>一起把想法想透"] --> propose["2 · 提出<br/>智能体起草计划"]
    propose --> review["3 · 评审<br/>你来修正计划"]
    review --> apply["4 · 实施<br/>智能体逐项构建"]
    apply --> archive["5 · 归档<br/>规范吸收这次变更"]
    archive -. "下一个 change" .-> explore
```

下面每一段提示词都写在你的 AI 对话里，和你平时让 AI 写代码的地方一样。示例用的是大白话，因此在各种工具里都能用。你也可以直接调用某个 skill；具体语法因工具而异（见[支持的工具](../reference/supported-tools.md)）。

## 不知道该问什么？从 `openspec` 开始

`openspec` 是路由技能，是 OpenSpec 所有事情的一个入口。你不需要记住 skill 清单。调用它，说出你想做什么就行。它会检查项目的真实状态，然后直接回答你，或把工作交给为这件事准备的 skill。一次提几件事也可以，它会按顺序做，遇到需要你确认的步骤就停下来。

当你不知道怎么下手、想知道某个 change 进展到哪一步，或者想一次做完好几步时，就用它。已经明确知道要哪个 skill 时，直接调用那个 skill。

| 工具 | 调用方式 |
|---|---|
| Claude Code、Cursor、Gemini CLI、GitHub Copilot 以及大多数其他工具 | `/openspec` |
| Codex | `$openspec` |
| Kimi Code | `/skill:openspec` |

```text
/openspec 在 add-rate-limiting 上我接下来该做什么？
/openspec 怎么让提案总是列出不在范围内的事项？
/openspec 先验证 add-rate-limiting，然后归档它
```

它随每个 [profile](../customize/profiles.md) 一起安装。如果某个请求需要你还没安装的 skill，它会改用 CLI 完成那一步，并告诉你如何添加该 skill。

## 第 1 步：探索

在索要计划之前，先和智能体把想法想透。在你的 AI 对话里：

```text
帮我探索一下这个应用里的速率限制该怎么设计。
```

探索是一种思考模式。智能体会调查你的代码库、提出关键问题、勾勒方案、挑战你的假设。它不写代码。除非你让它记录你们的结论，或者它主动提议时你答应了，否则它也不会写别的东西。它的产出是更清晰的想法。

问题需要多久就停留多久。等形状对了，就交接出去：

```text
把我们刚讨论的内容提成 change。
```

这句话会替你启动 propose，并带上你们已经敲定的全部内容。第 2 步的第一段提示词就可以跳过。

<a id="step-2-propose"></a>
## 第 2 步：提出

Propose 把想法变成一份可评审的计划。从探索过来时，它已经在运行了。如果是直接开始、脑子里已经很清楚，就直接提要求。在你的 AI 对话里：

```text
提出一个添加速率限制的 change。
```

智能体会问它需要问的东西，然后写出一个 change 文件夹：

```
openspec/changes/add-rate-limiting/
├── proposal.md    为什么做、要改什么
├── specs/         "完成"意味着什么，写成可测试的需求
├── design.md      技术决策（仅当这次 change 需要时）
└── tasks.md       实施清单
```

还没有代码。Propose 止步于计划。

## 第 3 步：评审并修正计划

趁计划还只是文字、什么都还没构建时把它改对。按这个顺序读：

- **`proposal.md`**：这是不是对的问题，大小是否合适？
- **`specs/`**：最值得读的部分。这些需求做到之后，你会认可它"完成"吗？
- **`tasks.md`**：任务是否覆盖了 specs，而且没有多出别的？

要修正，任选一种：

- 自己编辑文件。这些产物就是纯 markdown，文件本身就是计划。
- 告诉智能体哪里不对（"规范漏了未认证的情况"）。它会修订产物。

## 第 4 步：实施

Apply 把计划变成代码。开一个新的对话会话，因为在干净的上下文窗口里实施效果更好。在你的 AI 对话里：

```text
实施 add-rate-limiting 这个 change。
```

智能体会读取 change 文件夹，然后逐项完成 `tasks.md`，每完成一项就勾选。

- **被打断了，或者上下文用完了？** 开一个新会话，让它再实施一次。它会从第一个未勾选的任务继续。
- **发现计划错了？** 修正产物（第 3 步的两种方式都行），然后继续实施。
- **进度**就在 `tasks.md` 的复选框里。没有隐藏状态。

<a id="step-5-archive"></a>
## 第 5 步：归档

归档做两件事：用这次 change 的需求更新你的主 specs，并把 change 文件夹移进归档文件夹（`/openspec/changes/archive/*`）。

当 `tasks.md` 里每个复选框都勾上后，在你的 AI 对话里：

```text
归档 add-rate-limiting 这个 change。
```

一步步看清归档做了什么：

```file-steps
## 已完成的 change
> 实现已经完成。增量规范（这次 change 新增的内容）仍留在 change 文件夹里；specs/ 还不知道速率限制的存在。
  openspec/
  ├── specs/                                   （还没有 rate-limiting 规范）
  └── changes/
      └── add-rate-limiting/
          ├── proposal.md
          ├── tasks.md                         所有复选框都已勾选
          └── specs/
              └── rate-limiting/
                  └── spec.md                  增量：ADDED 需求

## 需求落入 specs/
> 增量里的每条需求都落进主规范：新增的追加，修改的替换旧版本。新的能力会得到一个新的规范文件。
  openspec/
  ├── specs/
+ │   └── rate-limiting/
+ │       └── spec.md                          增加 "Requirement: Rate limiting"
  └── changes/
      └── add-rate-limiting/
          └── specs/
              └── rate-limiting/
                  └── spec.md                  增量，是这次合并的来源

## 文件夹移入 archive/
> 整个 change 文件夹（含增量）在日期前缀下移入归档。不会有任何东西被删除。
  openspec/
  ├── specs/
  │   └── rate-limiting/
  │       └── spec.md
  └── changes/
-     └── add-rate-limiting/
+     └── archive/
+         └── 2026-08-08-add-rate-limiting/
+             ├── proposal.md
+             ├── tasks.md
+             └── specs/rate-limiting/spec.md

## specs 描述系统实际的样子
> changes/ 已清空，迎接下一个 change。specs/ 是系统行为的唯一事实来源；archive/ 是它演变至此的历史。
  openspec/
  ├── specs/
  │   └── rate-limiting/
  │       └── spec.md                          实际构建出的规范
  └── changes/
      └── archive/
          └── 2026-08-08-add-rate-limiting/
```

Git 是另一回事。把 change 文件夹和代码一起提交，工作流的其余部分没有任何变化。

### 保留还是清理已归档的 change

`openspec/changes/archive/` 会为每个已完成的 change 保留 proposal、design、tasks 和增量。上面的归档流程里，增量已经更新过 `openspec/specs/`。

- **保留整个 change 文件夹**：当你希望在当前检出里留下一份自包含的记录时。
- **删除某个已归档 change 的 `specs/` 文件夹**：当 Git 就是你的规范历史时。先提交归档，再删除 `openspec/changes/archive/<change>/specs/`。proposal、design 和 tasks 仍留在检出里。`openspec validate --archived` 依然可用，因为它检查的是任务完成情况，而不是已应用的增量。
- **删除整个 change 文件夹**：只有当你不再需要它在检出里的 proposal、design 或任务历史时才这么做。当前 specs 不会改变，但 `openspec validate --archived` 和对检出的搜索将不再包含这个 change。

> [!WARNING]
> 如果你希望 Git 保留被删除的文件，就把归档提交留在仓库历史里。把归档提交和清理提交压成一个，会丢掉那个中间快照。

OpenSpec 不会自动清理已归档的 change，也没有提供保留策略设置。

## 继续深入

- [增量规范](../reference/schemas/spec-driven/index.md#delta-specs-specmd)：如何在增量规范里写行为变更。
- [Profiles](../customize/profiles.md)：核心集合之外的可选工作流（归档前验证、增量规划）。

## 进阶指南

<!-- 计划中的页面，尚未撰写，也不在 README 的页面地图里。先列在这里，等它们写好后让快速上手链过去。 -->

尚未撰写；我们计划补充的指南：

- **先做原型**：在写任何规范之前先用代码验证，再把原型教给你的东西补写进 proposal。
- **迭代式构建**：用一串小 change 代替一个大提案。
- **修订已实施的 change**：apply 之后计划还需要再调整，但这个 change 尚未合并或归档。
