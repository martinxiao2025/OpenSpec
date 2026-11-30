# 在既有项目中使用 OpenSpec

**开始的时候你不必把整个代码库文档化。你只为即将改动的东西写 specs。** 这是在既有项目上采用 OpenSpec 最重要的认知，也是 OpenSpec 天生面向棕地（brownfield）的原因。

常见的担忧是这样的：「我的应用有 8 万行历史。我得先给全部写完 specs，OpenSpec 才有用吗？」不用。你会讨厌那样，我们也会。OpenSpec 一次一个 change 地长你的 specs。第一个 change 记录它碰的那一块，下一个 change 记录它那一块，几个月下来，你的 specs 就自然地围绕你实际做的活儿长齐了。

本指南讲第一天如何起步，而不去煮沸整个海洋。

## 三十秒版

```bash
$ cd your-existing-project
$ openspec init          # 加入 openspec/ 和你的 AI 工具的命令
```

然后，在你的 AI 对话里：

```text
/opsx:explore            # 可选：让 AI 读你要碰的区域
/opsx:propose <一个你确实需要的、真实的小 change>
/opsx:apply
/opsx:archive
```

现在你的 specs 恰好描述了那个 change 碰到的部分系统，仅此而已。这就对了。其余 8 万行你不必再操心。

## 为什么「增量优先」就是全部的窍门

OpenSpec 的 change 写成**增量**：`ADDED`、`MODIFIED`、`REMOVED`。增量描述相对当前行为的变的是什么，而不是整个系统。

这正是棕地工作需要的。你很少从零构建。你在加一个字段、修一个重定向、收紧一个超时。增量让你精确规定那一个 change，而不必先写出关于四周一切的 40 页 spec。

所以你的 `openspec/specs/` 目录不是一开始就完整齐全。它近乎空着开始，逐步累积。每个归档的 change 把它那份增量并进来。`auth/` 的 spec 只有在你做过若干次认证改动之后才变得详尽——而那恰恰是你需要它详尽的时候。

想要更深的机制，见[概念：增量 specs](concepts.md#delta-specs)。

## 在真实代码库上的第一个 change

挑一件小的、真实的事。不是玩具，不是重写。一件你这周本来就要做的 change。小的第一个 change 用低代价教你整套工作流。

**第 1 步：让 AI 读相关区域。** 这就是 `/opsx:explore` 在陌生或庞大代码库上回本的地方。把它指向你即将触碰的部分，让它在提案之前先摸清事情如何运作。

```text
你: /opsx:explore

AI: 你想探索什么？

你: 我需要给我们的公开 API 加限流，但我不太确定
    请求目前是怎么经过中间件的。

AI: 让我追一下……[读取路由、中间件栈和配置]
    请求打到 Express，经过认证中间件，然后到你的
    控制器。今天没有限流层。最干净的插入点是
    认证中间件之后的一个中间件。要我给它定范围吗？
```

注意 AI 现在理解了你的实际结构，所以它写的 proposal 会贴合你的代码，而不是一个通用模板。在大代码库上，这一个习惯省下的痛苦最多。见[先探索](explore.md)。

**第 2 步：提案这个 change。** proposal 及其增量 spec 只捕捉这一个 change。

```text
你: /opsx:propose add-api-rate-limiting
```

**第 3 步：实施并归档**，用 `/opsx:apply` 与 `/opsx:archive`，与任何 change 一样。归档之后，你有了关于限流行为的真实 spec，而它诞生于一件你本来就要做的事。

## 更想要有引导的参观？用 onboard

若你更愿意在自己的代码上、带旁白地看着整个循环发生，expanded 命令 `/opsx:onboard` 正是做这个：它扫描你的代码库找一处小而安全的改进，然后带你走完提案、实施和归档，并解释每一步。

先打开 expanded 命令：

```bash
$ openspec config profile      # 选择 expanded 工作流
$ openspec update              # 把它们应用到本项目
```

然后在对话里：

```text
/opsx:onboard
```

这是在真实项目上最温和的入门方式，并且留给你一个真正（小的）change，你可以留下或丢弃。见[命令：`/opsx:onboard`](commands.md#opsxonboard)。

## 「但我已经有需求文档了」

也许你有一份 PRD、一份 SRS、正式 spec，甚至 TLA+ 模型。很好。你不必整包导入，也不必扔掉。

把现有文档当作**探索的素材**，而不是要转换的 specs。开启一个 change 时，把相关章节粘贴或指给 AI，让它据此塑出一段聚焦的 OpenSpec 增量。增量以 OpenSpec 可测的需求加场景形式，捕捉你此刻正在改的行为。你原来的文档原地留着，作为背景。

诚实的理由：OpenSpec 的 specs 刻意以行为为先、以 change 为界。40 页 PRD 是另一种产物、另一种职责。强行一次性批量转换，往往会产出一份没人信任的庞大而过时的 spec。让 specs 从真实 change 里长出来，才能保持准确。

```text
你: /opsx:explore
你: 这是我们 PRD 里关于结账的那一节。我接下来要实施
    「游客结账」这条需求。
    [粘贴相关需求]
AI: [读它，提出澄清问题，然后帮你给一个 change 定范围]
你: /opsx:propose add-guest-checkout
```

## 在大代码库里组织 specs

specs 住在 `openspec/specs/` 下，按**领域**分组：一个与你团队理解系统方式相符的逻辑区域。你不必预先设计整套分类。当你在某区域的第一个 change 需要时，再建那个领域文件夹。

切分领域的常见方式：

- **按功能区域：** `auth/`、`payments/`、`search/`
- **按组件：** `api/`、`frontend/`、`workers/`
- **按限界上下文：** `ordering/`、`fulfillment/`、`inventory/`

挑能让新人点头的那种。以后可以再精修。见[概念：specs](concepts.md#specs)。

## Monorepo 与跨 repo 的工作

对 monorepo，最简单的模型是仓库根一个 `openspec/` 目录，领域映射到你的包或服务。这覆盖多数团队。

若你的工作真的横跨**多个仓库**（或几个你视为独立的包），OpenSpec 有一个 beta 的 **stores** 功能：规划住在一个独立的 repo 里，你任何代码 repo 都能引用它，于是计划不必住进某一个 repo 的 `openspec/` 文件夹。它是 beta，所以把它的命令与状态视为仍在演进。先从 [Stores 用户指南](stores-beta/user-guide.md) 了解心智模型和最短可用路径。

## 几点诚实的提醒

- **克制把一切都补齐的冲动。** 为你不改动的代码写 specs 感觉很有产出，通常却不是。那些 specs 会过时，因为没什么逼它们跟上现实。让真实的 change 驱动你的 specs。
- **让早期 change 保持小。** 头几个 change 一半是为了学节奏，一半是为了交付。范围收紧能让循环快、教训便宜。
- **把 `openspec/` 提交进 git。** 你的 specs 与归档应与它们描述的代码一起纳入版本控制。
- **给 AI 上下文。** 在约定很强的大代码库上，填好 `openspec/config.yaml` 的 `context:`，让每份 proposal 都尊重你的技术栈与模式。见[定制](customization.md#project-configuration)。

## 接下来去哪

- [先探索](explore.md) —— 改动代码前先理解它的关键习惯
- [快速开始](getting-started.md) —— 第一个 change 的完整走查
- [编辑与迭代一个 change](editing-changes.md) —— 随着你的认识调整 change
- [概念：增量 specs](concepts.md#delta-specs) —— 为什么增量让棕地工作变干净
- [定制](customization.md) —— 把你的项目约定教给 OpenSpec
