# 工作流

本指南覆盖 OpenSpec 的常见工作流模式，以及何时用哪一种。基础设置见[快速开始](getting-started.md)。命令参考见[命令](commands.md)。

## 理念：动作，而非阶段

传统工作流把你逼过几个阶段：规划、然后实施、然后完成。但真实工作不会整齐地装进盒子。

OPSX 换了一种做法：

```text
传统（阶段锁定）：

  规划 ────────► 实施 ────────► 完成
      │                    │
      │   「回不去了」      │
      └────────────────────┘

OPSX（流动的动作）：

  proposal ──► specs ──► design ──► tasks ──► implement
```

**关键原则：**

- **动作，而非阶段** —— 命令是你能做的事，不是你被困住的阶段
- **依赖是助推器** —— 它们展示什么是可能的，而不是下一步什么是必需的

> **定制：** OPSX 工作流由定义产物序列的 schema 驱动。创建自定义 schema 的细节见[定制](customization.md)。

## 工作流一览

默认工作流保持流动：探索与校验是可选的，实施中若发现新东西，你随时可以更新规划产物。

```mermaid
flowchart TD
    Idea["想法或问题"] --> Explore["/opsx:explore<br/>（可选）"]
    Idea --> Propose["/opsx:propose"]
    Explore --> Propose
    Propose --> Review{"规划产物<br/>就绪？"}
    Review -->|"精修"| Update["/opsx:update"]
    Update --> Review
    Review -->|"实施"| Apply["/opsx:apply"]
    Apply -->|"计划有变"| Update
    Apply --> Archive["/opsx:archive"]
    Apply --> Verify["/opsx:verify<br/>（可选，自定义选择）"]
    Apply --> Sync["/opsx:sync<br/>（归档前可选）"]
    Verify --> Verified{"可以归档？"}
    Verified -->|"修实现"| Apply
    Verified -->|"改计划"| Update
    Verified -->|"可以"| Sync
    Verified -->|"可以"| Archive
    Sync --> Archive
```

AI 助手驱动工作流，CLI 则提供确定性的脚手架、状态与产物指令：

```mermaid
sequenceDiagram
    actor Human as 人
    participant Assistant as AI 助手
    participant CLI as OpenSpec CLI
    participant Files as 规划与实现文件

    Human->>Assistant: /opsx:propose "change"
    Assistant->>CLI: openspec new change
    CLI->>Files: 搭出 change 元数据
    Assistant->>CLI: 请求状态与产物指令
    CLI-->>Assistant: 构建顺序、路径与模板
    Assistant->>Files: 写出 schema 定义的规划产物
    Assistant-->>Human: 展示产物供评审

    Human->>Assistant: /opsx:apply
    Assistant->>CLI: 请求 apply 指令
    CLI-->>Assistant: 上下文文件与任务状态
    Assistant->>Files: 实施任务并更新复选框
    Assistant-->>Human: 报告实施状态

    Human->>Assistant: /opsx:archive
    Assistant->>CLI: 请求归档输入与产物状态
    CLI-->>Assistant: 规划路径与产物完成情况
    Assistant->>Files: 读任务状态并比对增量 specs
    opt 存在增量 specs
        Assistant-->>Human: 提议归档前先同步
        alt 接受同步
            Human->>Assistant: 确认同步
            Assistant->>Files: 把增量 specs 并入主 specs
        else 跳过同步
            Human->>Assistant: 不同步直接归档
        end
    end
    Assistant->>Files: 把 change 移入归档
    Assistant-->>Human: 报告归档位置与同步结果

    Note over Human,CLI: CLI 备选：openspec archive change-name --yes 跳过确认提示。它仍会校验，然后应用任何增量 specs 并归档
```

## 两种模式

### 默认快路径（`core` profile）

新安装默认 `core`，它提供：
- `/opsx:explore`
- `/opsx:propose`
- `/opsx:apply`
- `/opsx:update`
- `/opsx:sync`
- `/opsx:archive`

典型流程：

```text
/opsx:explore ──► /opsx:propose ──► /opsx:apply ──► /opsx:sync ──► /opsx:archive
  （可选）
```

#### 从探索开始（值得养成的习惯）

`/opsx:explore` 是默认 profile 的一部分，不是进阶附加项。有题目但还没计划时，就该走这一步 —— 而与 AI 助手共事时，多数时候都是这种状态。

```text
你: /opsx:explore

AI: 你想探索什么？

你: 我们的搜索结果感觉陈旧。我不确定是缓存、
    索引，还是查询本身。

AI: 让我看看……[读取搜索服务和缓存层]
    是索引：它只在每晚重建，所以编辑要等到
    第二天才出现。两个选项：写入即重建（简单，
    负载更高）或短 TTL 缓存失效（部件更多，
    负载更小）。鉴于你的写入量很低，写入即重建
    是更干净的修法。要我来定范围吗？

你: 好。

你: /opsx:propose rebuild-search-index-on-write
```

探索从不写代码，也不写其他东西，除非你要求，或它提议时你答应。它是一场免费、零风险的对话，把模糊的担忧变成精确的 change，于是随后的 proposal 很锐利。已经清楚知道自己要什么？跳过它直接 `/opsx:propose`。完整指南：[先探索](explore.md)。

### Expanded/完整工作流（自定义选择）

若你想要显式的「搭骨架再实施」命令（`/opsx:new`、`/opsx:continue`、`/opsx:ff`、`/opsx:verify`、`/opsx:bulk-archive`、`/opsx:onboard`），这样启用：

```bash
openspec config profile
openspec update
```

## 工作流模式（expanded 模式）

### 快速特性

当你知道要建什么、只需要执行：

```text
/opsx:new ──► /opsx:ff ──► /opsx:apply ──► /opsx:verify ──► /opsx:archive
```

**示例对话：**

```text
你: /opsx:new add-logout-button

AI: 已创建 openspec/changes/add-logout-button/
    可以创建：proposal

你: /opsx:ff

AI: 正在创建全部规划产物……
    ✓ proposal.md
    ✓ specs/
    ✓ design.md
    ✓ tasks.md
    可以实施了！

你: /opsx:apply

AI: 正在逐项推进任务……
    ✓ 已在页头加入登出按钮
    ✓ 已实现会话清理
    ✓ 已加入确认对话框
    全部任务完成！

你: /opsx:archive

AI: ✓ 已合并 specs
    ✓ 已归档 change
```

**最适合：** 中小型特性、bug 修复、直截了当的 change。

### 探索式

当需求不清，或你需要先调查：

```text
/opsx:explore ──► /opsx:new ──► /opsx:continue ──► ... ──► /opsx:apply
```

**示例对话：**

```text
你: /opsx:explore

AI: 你想探索什么？

你: 我想改善页面加载性能，但不确定
    瓶颈在哪。

AI: 让我帮你调查……
    [分析打包体积、找出慢查询、审视
    组件渲染模式]

    我找到三个主要瓶颈：
    1. 未优化的大图
    2. ProductList 里的同步数据获取
    3. context 变化引起的重渲染

    你想先处理哪个？

你: 先攻数据获取。

你: /opsx:new optimize-product-list-fetching

AI: 已创建 change。可以创建：proposal

你: /opsx:continue

AI: 正在基于我们的探索创建 proposal……
    [写出融入调查洞察的 proposal]

    可以创建：specs、design
    下一个要哪个？

你: /opsx:continue

AI: 正在创建 specs……
```

**最适合：** 性能优化、调试、架构决策、需求不清。

<a id="parallel-changes"></a>
### 并行 change

同时做多个 change：

```text
Change A: /opsx:new ──► /opsx:ff ──► /opsx:apply（进行中）
                                         │
                                    切换上下文
                                         │
Change B: /opsx:new ──► /opsx:ff ──────► /opsx:apply
```

**示例对话：**

```text
你: 我在做 add-dark-mode，但被拉去修一个 bug

你: /opsx:new fix-login-redirect

AI: 已创建 openspec/changes/fix-login-redirect/

你: /opsx:ff

AI: ✓ 已创建规划产物

你: /opsx:apply

AI: 正在处理 fix-login-redirect……
    [实施修复]
    全部任务完成！

你: /opsx:archive

AI: ✓ 已归档 fix-login-redirect

你: 回到深色模式

你: /opsx:apply add-dark-mode

AI: 恢复 add-dark-mode……
    从任务 2.3 接着做：更新 Header……
```

**最适合：** 并行工作流、紧急插队、团队协作。

当你有多份已完成的 change 时，用 `/opsx:bulk-archive`：

```text
你: /opsx:bulk-archive

AI: 找到 3 个已完成的 change：
    - add-dark-mode（全部任务完成）
    - fix-login-redirect（全部任务完成）
    - update-footer（全部任务完成）

    正在检查 spec 冲突……
    ⚠ add-dark-mode 与 update-footer 都碰 specs/ui/

    正在检视代码库以解决……
    两个 change 都已实施。将按时间顺序应用。

    归档全部 3 个 change？

你: 是

AI: ✓ 已归档 add-dark-mode
    ✓ 已归档 fix-login-redirect
    ✓ 已归档 update-footer
    specs 按顺序合并：add-dark-mode → update-footer
```

批量归档能察觉多个 change 碰同一批 specs，并通过核对实际实现了什么来解决冲突。

### 完成一个 change

推荐的完成流程：

```text
/opsx:apply ──► /opsx:verify ──► /opsx:archive
                    │                 │
              校验实现          需要时提示同步
```

<a id="verify-check-your-work"></a>
#### Verify：检查你的工作

`/opsx:verify` 跨三个维度校验实现是否与产物相符：

```text
你: /opsx:verify

AI: 正在校验 add-auth……

    完整性
    ✓ tasks.md 里全部 12 个任务都已勾选
    ✓ specs 里的全部需求都有对应代码
    ⚠ 场景「Session timeout after inactivity」未被测试

    正确性
    ✓ 实现符合 spec 意图
    ✓ 场景中的边界情形已处理
    ✓ 错误状态符合 spec 定义

    一致
    ✓ 设计决策体现在代码结构中
    ✓ 命名约定与 design.md 一致
    ⚠ design 提到「事件驱动」但实现用的是轮询

    摘要
    ─────────────────────────────
    严重问题：0
    警告：2
    可以归档：是（带警告）

    建议：
    1. 为会话超时场景补测试
    2. 考虑按设计重构为事件驱动，或更新 design.md
```

**verify 检查什么：**

| 维度 | 校验什么 |
|-----------|------------------|
| 完整性 | 全部任务完成、全部需求实现、场景被覆盖 |
| 正确性 | 实现符合 spec 意图，边界情形已处理 |
| 一致 | 设计决策体现在代码中，模式一致 |

verify 不阻塞归档，但它暴露你可能想先处理的问题。

#### Archive：收尾该 change

`/opsx:archive` 完成该 change 并把它移入归档：

```text
你: /opsx:archive

AI: 正在归档 add-auth……

    产物状态：
    ✓ proposal.md 存在
    ✓ specs/ 存在
    ✓ design.md 存在
    ✓ tasks.md 存在（12/12 任务完成）

    增量 specs：尚未同步到主 specs
    → 要现在同步吗？

你: 是

AI: ✓ 已把 specs 同步到 openspec/specs/auth/spec.md
    ✓ 已移到 openspec/changes/archive/2025-01-24-add-auth/

    change 归档成功。
```

specs 未同步时 archive 会提示。它不会因任务未完成而阻塞，但会警告你。

## 何时用哪个

<a id="opsxff-vs-opsxcontinue"></a>
### `/opsx:ff` 与 `/opsx:continue`

| 情形 | 用 |
|-----------|-----|
| 需求清晰，可以动手 | `/opsx:ff` |
| 在探索，想逐步评审 | `/opsx:continue` |
| 想在 specs 之前先迭代 proposal | `/opsx:continue` |
| 时间紧，要快 | `/opsx:ff` |
| 复杂 change，想控制 | `/opsx:continue` |

**经验法则：** 能预先说清完整范围就用 `/opsx:ff`。边做边摸清就用 `/opsx:continue`。

<a id="when-to-update-vs-start-fresh"></a>
### 何时更新 vs 重新开始

常见问题：什么时候更新既有 change 可以，什么时候该开新的？

**更新既有 change 当：**

- 同一意图，执行精修
- 范围收窄（先 MVP，其余以后）
- 学习驱动的修正（代码库不是你想的那样）
- 基于实施发现的调整设计

**开新 change 当：**

- 意图根本改变
- 范围炸成了完全另一件工作
- 原 change 可以独立标记为「完成」
- 打补丁会比说清更让人困惑

```text
                     ┌─────────────────────────────────────┐
                     │     这是同一件工作吗？              │
                     └──────────────┬──────────────────────┘
                                    │
                 ┌──────────────────┼──────────────────┐
                 │                  │                  │
                 ▼                  ▼                  ▼
          同一意图？      重叠 >50%？      原 change 能否
          同一问题？      同一范围？      不含这些改动
                 │                  │          就算「完成」？
                 │                  │                  │
       ┌────────┴────────┐  ┌──────┴──────┐   ┌───────┴───────┐
       │                 │  │             │   │               │
      是               否 是           否  否              是
       │                 │  │             │   │               │
       ▼                 ▼  ▼             ▼   ▼               ▼
    更新              新建 更新         新建 更新            新建
```

**例子：「加深色模式」**

- 「还得支持自定义主题」→ 新 change（范围炸了）
- 「系统偏好检测比预想的难」→ 更新（同一意图）
- 「先上线开关，偏好以后加」→ 更新然后归档，再开新 change

## 最佳实践

### 让 change 保持聚焦

一个 change 一个逻辑工作单元。若你在做「加特性 X 顺带重构 Y」，考虑拆成两个 change。

**为什么重要：**
- 更容易评审与理解
- 归档历史更干净
- 可以独立上线
- 需要时回滚更简单

### 需求不清时用 `/opsx:explore`

在承诺一个 change 之前，探索问题空间：

```text
你: /opsx:explore

AI: 你想探索什么？

你: 我们的 API 该怎么处理限流？

AI: 让我研究你当前的设置与选项……
    [调研代码库、考虑各种模式]

    我看到三条可行路子：
    1. 中间件式（简单，按端点）
    2. Redis 支撑（可扩展，共享状态）
    3. 每用户令牌桶（公平，复杂）

    你现在的技术栈指向 #1 或 #2。你的规模多大？
```

探索在任何代码写出之前就理清思路。

### 归档前先校验

用 `/opsx:verify` 检查实现与产物相符：

```text
你: /opsx:verify

AI: 正在校验 add-dark-mode……

    ✓ tasks.md 里全部任务都已勾选
    ✓ specs 里的需求都有对应代码
    ✓ 设计决策体现在实现中

    可以归档！
```

在收尾该 change 之前抓住不一致。

### 把 change 命名清楚

好名字让 `openspec list` 有用：

```text
好：                           避免：
add-dark-mode                  feature-1
fix-login-redirect             update
optimize-product-query         changes
implement-2fa                  wip
```

## 命令快速参考

完整命令细节与选项见[命令](commands.md)。

| 命令 | 用途 | 何时用 |
|---------|---------|-------------|
| `/opsx:propose` | 创建 change + 规划产物 | 快速默认路径（`core` profile） |
| `/opsx:explore` | 与 AI 把想法想透 | 拿不准时从这里开始：需求不清、调查、比较选项 |
| `/opsx:new` | 开启一个 change 骨架 | expanded 模式，显式控制产物 |
| `/opsx:continue` | 创建下一个产物 | expanded 模式，逐步创建产物 |
| `/opsx:ff` | 创建全部规划产物 | expanded 模式，范围清晰 |
| `/opsx:apply` | 实施任务 | 准备写代码 |
| `/opsx:verify` | 校验实现 | expanded 模式，归档之前 |
| `/opsx:sync` | 合并增量 specs | expanded 模式，可选 |
| `/opsx:archive` | 完成该 change | 全部工作结束 |
| `/opsx:bulk-archive` | 归档多个 change | expanded 模式，并行工作 |

## 接下来的步骤

- [写好 specs](writing-specs.md) —— 强需求与场景长什么样，以及如何把 change 的规模定对
- [评审一个 change](reviewing-changes.md) —— 任何代码之前对草拟计划的两分钟过一遍
- [团队中的 OpenSpec](team-workflow.md) —— change 如何嵌进分支与 pull request
- [命令](commands.md) —— 带选项的完整命令参考
- [概念](concepts.md) —— 深入 specs、产物与 schema
- [定制](customization.md) —— 创建自定义工作流
