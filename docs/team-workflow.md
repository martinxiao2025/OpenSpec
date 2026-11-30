# 团队中的 OpenSpec

其他指南里的内容，无论你单干还是二十人团队，都同样适用。团队场景不同之处在边缘的那些问题：specs 放在哪、队友如何评审一份计划，以及这一切如何嵌进我们已有的 pull request 流程？

简短回答：一个 change 就是一些文件，而 OpenSpec 从不碰 git。所以它配合你现有的工作流，而不是取代它。本页说明那些好用的约定。

## 一条规则：OpenSpec 不碰 git

OpenSpec 在 `openspec/` 下读写纯 Markdown。它在你的项目里从不 commit、开分支、push 或 pull —— 也从不自行克隆或同步 [store](stores-beta/user-guide.md)。这意味着：

- **你像提交任何源码一样提交 `openspec/`。** specs、进行中的 change 和归档都是你项目历史的一部分。（是的，提交整个文件夹 —— 见 [FAQ](faq.md#should-i-commit-the-openspec-folder-to-git)。）
- **一个 change 就是你能像代码一样做版本管理的文件夹。** `openspec/changes/add-dark-mode/` 只是分支上的一些文件。
- **下面所有内容都是约定，不是强制。** OpenSpec 不会逼你这么干；只是这样配合起来最干净。

## 日常循环

好用的工作流会把一个 change 映射到一条分支和一个 pull request：

```
git switch -c add-dark-mode        照常开一条分支
   │
/opsx:propose add-dark-mode        草拟计划（proposal + specs + tasks）
   │
REVIEW THE PLAN                    在任何代码之前你先读它 —— 见 Reviewing a Change
   │
/opsx:apply                        实施；产物与代码一起变
   │
git commit && open a PR            PR 里既有 spec 增量也有代码
   │
teammate reviews, merges
   │
/opsx:archive                      把增量并入 specs/，把 change 移到 archive/
```

计划与代码并存于同一条分支，于是队友能一起评审两者，而六个月后归档的 spec 仍能解释代码为何是现在这个样子。

## 在 pull request 里评审 specs

这是团队真正感到回报的地方。当 PR 带上该 change 的增量 spec 时，评审者拿到的是原始 diff 永远给不了的东西：**一段用平实语言说明这个 change 应该做什么的陈述**，在他读第一行代码之前就有了。

给评审者的一个好顺序：

1. **读 `proposal.md`** —— 这是不是对的问题与范围？
2. **读 `specs/` 下的增量** —— 「完成」定义得对吗？（这就是 [Reviewing a Change](reviewing-changes.md) 的两分钟过一遍，如今发生在 PR 里。）
3. **再读代码 diff** —— 它是否恰好交付了那些需求？

不同意*做法*的评审者可以在 proposal 上便宜地说出来，而不必在 300 行代码里反复争论。把增量 spec 放在 PR 描述靠前的位置，或把评审者指向 change 文件夹，让他们从那里开始。

## 何时归档

归档把一个 change 的增量并入你的主 `openspec/specs/`，并把 change 文件夹移到 `openspec/changes/archive/YYYY-MM-DD-<name>/`。因为 `specs/` 是**共享的真相源**，团队里时机很重要。两种可行的约定：

- **PR 合并后归档（推荐）。** 分支承载进行中的 change；一旦合并到主分支，就在那里归档（常常是一个很小的后续提交或一次计划内的清理）。这样共享的 `specs/` 只在真正上线的工作上向前走。
- **在 PR 内归档。** 小团队更简单：加代码的那个 PR 同时同步并归档。代价是 `specs/` 的 diff 与代码 diff 一起落地，可能让 PR 更嘈杂。

选一种并保持一致。无论哪种，`/opsx:archive` 都会检查任务是否完成并提出先同步，所以不会有半成品被意外合并。

## 两个人，并行的 change

因为 change 是各自独立的文件夹，它们不会相撞：

- **不同的 change，不同的人 —— 没问题。** `add-dark-mode` 与 `rate-limit-login` 是不同分支上的不同文件夹；在两者都归档之前，它们互不接触。
- **一个 change，一个负责人。** 两人编辑同一个 change 文件夹，冲突方式与两人编辑同一个文件完全一样。让一个 change 只有一个作者，或拆成两个 change（又一个理由让你[把规模定对](writing-specs.md#right-size-the-change)）。
- **唯一会出现冲突的地方是 `specs/`。** 若两个 change 都改*同一条*需求，归档第二个时会在 `openspec/specs/…/spec.md` 里冲突 —— 像处理任何合并冲突一样解决，保留反映现实的那条需求。这很罕见，而且是特性：这是 git 在告诉你两个 change 对系统该如何行为有分歧。

## 当规划超出一个 repo

上面所有内容都假设计划住在代码仓库自己的 `openspec/` 文件夹里，这是正确的默认。当你的规划真的横跨多个 repo 或多个团队 —— 一个特性碰到三个服务，或需求由一个团队拥有、他人消费 —— 那就是 beta **stores** 功能的用途：规划获得自己的 repo，任何代码仓库都可以指向它。从 [Stores 用户指南](stores-beta/user-guide.md) 开始。

## 接下来去哪

- [Reviewing a Change](reviewing-changes.md) —— 评审那一遍，如今在你的 PR 里。
- [Writing Good Specs](writing-specs.md) —— 包括如何把 change 的规模定对，让它适配一条分支。
- [Stores 用户指南](stores-beta/user-guide.md) —— 跨 repo 与跨团队的规划。
