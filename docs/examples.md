# 示例与配方

真实的 change，从头到尾。每个配方都展示你会输入的命令和会看到的回话，方便你把情况对上某个模式并照抄。这些用的是默认 **core** 命令（`propose`、`explore`、`apply`、`update`、`sync`、`archive`）；expanded 集合有帮助时会注明。

开始前提醒一句：`/opsx:propose` 这类斜杠命令进你的 **AI 助手对话**，`openspec` 命令进你的**终端**。若这还陌生，先读[命令如何工作](how-commands-work.md)。下面的记录里，`You:` 与 `AI:` 是对话，`$` 开头的是终端。

> **还不确定要建什么？** 先跑 `/opsx:explore` 想透，下面多数配方会更锐利。[配方 3](#recipe-3-exploring-before-you-commit)演示了它，[先探索](explore.md)指南给出了完整论证。

## 配方 1：一个小特性，快路径

**何时用：** 你清楚自己要什么，而且是一件范围有限的工作。这是最常见的配方。

整件事三条命令。提案、实施、归档。

```text
你: /opsx:propose add-logout-button

AI: 已创建 openspec/changes/add-logout-button/
    ✓ proposal.md —— 为什么与做什么
    ✓ specs/      —— 新需求及其场景
    ✓ design.md   —— 技术做法
    ✓ tasks.md    —— 实施清单
    可以实施了。运行 /opsx:apply。
```

现在读计划。打开 proposal 与增量 spec。这就是 OpenSpec 为之一建的时刻：在错误假设还是一段话而不是 400 行代码时抓住它。有任何不对直接改产物，然后继续。

```text
你: /opsx:apply

AI: 正在逐项推进任务……
    ✓ 1.1 在页头加入登出按钮
    ✓ 1.2 点击时清除会话
    ✓ 1.3 加入确认对话框
    全部任务完成！

你: /opsx:archive

AI: 正在归档 add-logout-button……
    ✓ 已把 specs 并入 openspec/specs/auth/spec.md
    ✓ 已移到 openspec/changes/archive/2026-06-22-add-logout-button/
    完成。准备迎接下一个 change。
```

就这样。登出行为现在成了你 specs 的一部分，而该 change 带着完整上下文归入档案。

## 配方 2：修一个 bug

**何时用：** 有东西坏了，你想把这个修复记为一次有意的行为变更，而不是一个来路不明的提交。

修 bug 与加特性和完全一样。区别在于你怎么框 proposal：描述*正确*的行为，而不只是「修 bug」。

```text
你: /opsx:propose fix-login-redirect-loop

AI: 已创建 openspec/changes/fix-login-redirect-loop/
    proposal 记录了当前错误行为与
    期望行为。增量 spec MODIFIES 重定向
    这条需求，使它现在精确可测。
    可以实施了。
```

因为修复以一条带新场景的 `MODIFIED` 需求落地，下一个人（或下一个 AI 会话）看到的不只是你修了它，还有「正确」意味着什么。然后照常 `/opsx:apply` 与 `/opsx:archive`。

提示：对修复而言，一个好场景就是用散文写的回归测试。「GIVEN 一个已登出的用户，WHEN 他们提交有效凭据，THEN 他们落到 dashboard 且不会被再次重定向。」写下它，实施就有清晰的目标。

<a id="recipe-3-exploring-before-you-commit"></a>
## 配方 3：承诺之前先探索

**何时用：** 你有问题但还没计划。不确定要建什么，或哪种做法对。

从 `/opsx:explore` 开始。它是个没有任何框架束缚的思考伙伴。它从不写代码，也不写其他东西，除非你让它记录你们的结论，或它提议时你答应。它读你的代码库，帮你做决定。

```text
你: /opsx:explore

AI: 你想探索什么？

你: 页面加载感觉慢，但我不知道时间花在哪了。

AI: 让我看看……我找到三个可能的元凶：
    1. 商品列表上未优化的大图
    2. 阻塞渲染的同步数据获取
    3. context 变化触发的重渲染
    先攻哪个？

你: 数据获取那个。

你: /opsx:propose optimize-product-list-fetching

AI: 已创建该 change，proposal 基于我们刚才的
    发现。可以实施了。
```

探索在你还未为一个想法花掉一个 change 之前就理清你的思路。当洞察成形，去提案，AI 会把上下文带过去。

## 配方 4：同时折腾两个 change

**何时用：** 你正做到一半，一个紧急修复插队。

change 是独立文件夹，所以并行工作不冲突。开始修，交付它，然后从你停下的地方回到那个特性。

```text
你: add-dark-mode 我才做了一半，但现在得修一个登录 bug。

你: /opsx:propose fix-login-redirect

AI: 已创建 openspec/changes/fix-login-redirect/。可以实施了。

你: /opsx:apply

AI: 修复已实施。全部任务完成。

你: /opsx:archive

AI: ✓ 已归档 fix-login-redirect。

你: 回到深色模式。

你: /opsx:apply add-dark-mode

AI: 恢复 add-dark-mode。从任务 2.3 接着做：更新 Header……
```

在 `/opsx:apply add-dark-mode` 里点名 change，就是有多个进行中时把 AI 指向某个特定 change 的方式。因为任务在 `tasks.md` 里跟踪完成情况，AI 确切知道你停在哪。

当几个 change 同时做完，expanded 的 `/opsx:bulk-archive` 会一起归档它们，并通过核对实际实现了什么来解决 spec 冲突。见[工作流](workflows.md#parallel-changes)。

<a id="recipe-5-a-refactor-with-no-behavior-change"></a>
## 配方 5：不改行为的重构

**何时用：** 你在重整代码结构，而对外的可见行为应保持不变。

这是有意思的情形，因为纯重构在你的 specs 里*没什么可加的*。行为契约没变，只有实现变了。于是工作住在 design 和 tasks 里，而 spec 增量是空着的或不存在。

```text
你: /opsx:propose refactor-payment-module

AI: 已创建该 change。proposal 说明目标（拆分
    支付模块，不改行为），design 捕捉
    新结构。没有 spec 改动，因为行为完全相同。
    可以实施了。
```

在该 change 的 `.openspec.yaml` 里设 `skip_specs: true` 来显式声明空增量：

```yaml
schema: spec-driven
skip_specs: true
```

没有这个标记，`openspec validate` 会拒绝零增量的 change（这样漏了 specs 阶段仍会被抓到）；有了它，校验通过，`openspec status` 把 specs 阶段显示为明确跳过而非待办。若重构后来发现确实改了行为，就从 `.openspec.yaml` 里去掉 `skip_specs` 并写出增量 specs —— validate 把「标记加 spec 文件」视为冲突，所以陈旧标记不会悄悄留着。

归档带标记的 change 无需额外参数（没有增量要合并）。另外，`--skip-specs` 参数让终端命令显式跳过 spec 步骤：

```bash
$ openspec archive refactor-payment-module --skip-specs
```

同一个参数对工具链、CI 和纯文档类 change 也很方便。原则：specs 描述行为，所以行为没变，spec 也不该变。见[概念](concepts.md#what-a-spec-is-and-is-not)。

## 配方 6：逐步控制（expanded 命令）

**何时用：** 复杂或有风险的 change，你想在往下走之前逐个评审产物。

核心的 `/opsx:propose` 一次草拟全部。若你更愿意一步一步来，打开 expanded 命令：

```bash
$ openspec config profile      # 选择 expanded 工作流
$ openspec update              # 把它们应用到本项目
```

现在你可以搭骨架并逐步构建：

```text
你: /opsx:new add-2fa

AI: 已创建 openspec/changes/add-2fa/。可以创建：proposal。

你: /opsx:continue

AI: 已创建 proposal.md。现在可用：specs、design。

你: /opsx:continue

AI: 已创建 specs/auth/spec.md。现在可用：design。
```

每个产物落地就评审，随意编辑，满意了再继续。想把剩下的部分一次草拟完，用 `/opsx:ff` 快进剩余的规划产物。归档之前，`/opsx:verify` 检查实现是否真的符合 specs。见[工作流](workflows.md#opsxff-vs-opsxcontinue)。

## 配方 7：亲手学完整循环

**何时用：** 你已装好 OpenSpec，想在自己的代码上*感受*这套工作流，而不是看玩具示例。

打开 expanded 命令（见配方 6），然后：

```text
你: /opsx:onboard

AI: 欢迎使用 OpenSpec！我会用你的真实代码库，
    带你走完一个完整的 change。让我先扫描一处
    小而安全的改进，我们一起做……
```

`/opsx:onboard` 找到一处真实（小的）改进，为它创建 change、实施、归档，并旁白每一步。它耗时 15 到 30 分钟，留给你一个真实的 change，你可以留下或丢弃。这是最温和的学习方式。见[命令](commands.md#opsxonboard)。

## 在终端检查你的工作

任何时候，你都可以在终端查看当前状态：

```bash
$ openspec list                      # 进行中的 change
$ openspec show add-dark-mode        # 某个 change 的详情
$ openspec validate add-dark-mode    # 检查结构
$ openspec view                      # 交互式 dashboard
```

这些是读取与检视工具。提案与实施仍通过对话里的斜杠命令发生。完整细节见 [CLI 参考](cli.md)。

## 接下来去哪

- [先探索](explore.md)：拿不准时的推荐起点
- [工作流](workflows.md)：上面这些模式，附带何时用哪个的决策指引
- [命令](commands.md)：每条斜杠命令详解
- [快速开始](getting-started.md)：标准的第一个 change 走查
- [概念](concepts.md)：这些部件为何如此咬合
