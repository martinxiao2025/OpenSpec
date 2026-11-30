# 快速开始

本指南讲你安装并初始化 OpenSpec 之后它如何工作。安装说明见[主 README](../README.md#quick-start)或[安装指南](installation.md)。刚接触整套文档？[文档首页](README.md)给出了全图。

> **这些命令我在哪输入？** 两个地方，把它们搞混是最常见的早期绊脚。
>
> - `openspec ...` 命令（如 `openspec init`）在你的**终端**运行。
> - `/opsx:...` 命令（如 `/opsx:propose`）在你的 **AI 助手对话**里运行，就是你让它写代码的那个框。
>
> 没有单独的「交互模式」需要启动。你只要在对话里输入斜杠命令，助手就接手。完整解释见[命令如何工作](how-commands-work.md)。

## 你的头五分钟

整个循环，每步都标注发生在哪里：

```text
终端       $ curl -fsSL https://raw.githubusercontent.com/Fission-AI/OpenSpec/main/scripts/binary/install.sh | sh
终端       $ cd your-project && openspec init
AI 对话      /opsx:explore                    （可选：先把它想透）
AI 对话      /opsx:propose add-dark-mode      （AI 草拟计划；你评审）
AI 对话      /opsx:apply                      （AI 实施）
AI 对话      /opsx:archive                    （specs 已更新，change 归入档案）
```

两个终端步骤做设置，之后你就活在对话里。（Windows、npm 及其他安装方式见[安装](installation.md)。）本指南余下部分逐一拆解每步做了什么、你会看到什么。

**不想自己跑终端那部分？** 把[设置提示词](installation.md#install-with-your-ai-assistant)贴给你的助手，它会把两行都办掉，并报告创建了什么。

> **还不确定要建什么？从 `/opsx:explore` 开始。** 它是零风险的思考伙伴，读你的代码库、权衡选项、把模糊想法磨成具体计划，全在任何代码写出之前。图景清楚后，它交给 `/opsx:propose`。与一个否则会自信地建错东西的 AI 共事，这是唯一最好的习惯。见[探索指南](explore.md)。

## 它如何工作

OpenSpec 帮你和你的 AI 编码助手在任何代码写出之前先对齐要建什么。

**默认快路径（core profile）：**

```text
/opsx:explore ──► /opsx:propose ──► /opsx:apply ──► /opsx:sync ──► /opsx:archive
   （可选）
```

在想清楚要做什么时从 `/opsx:explore` 开始；已经清楚就直接跳到 `/opsx:propose`。探索在默认 profile 里，所以你想要时它总在。

**Expanded 路径（自定义工作流选择）：**

```text
/opsx:new ──► /opsx:ff 或 /opsx:continue ──► /opsx:apply ──► /opsx:verify ──► /opsx:archive
```

默认全局 profile 是 `core`，含 `propose`、`explore`、`apply`、`update`、`sync`、`archive`。你可以用 `openspec config profile` 然后 `openspec update` 启用 expanded 工作流命令。

## OpenSpec 创建什么

运行 `openspec init` 之后，你的项目有这个结构：

```
openspec/
├── specs/              # 真相源（你系统的行为）
│   └── <domain>/
│       └── spec.md
├── changes/            # 提议的更新（每个 change 一个文件夹）
│   └── <change-name>/
│       ├── proposal.md
│       ├── design.md
│       ├── tasks.md
│       └── specs/      # 增量 specs（正在变的东西）
│           └── <domain>/
│               └── spec.md
└── config.yaml         # 项目配置（可选）
```

**两个关键目录：**

- **`specs/`** —— 真相源。这些 specs 描述你的系统当前如何行为。按领域组织（如 `specs/auth/`、`specs/payments/`）。

- **`changes/`** —— 提议的修改。每个 change 有自己的文件夹，装着所有相关产物。change 完成时，它的 specs 并入主 `specs/` 目录。

## 理解产物

每个 change 文件夹装着引导工作的产物：

| 产物 | 用途 |
|----------|---------|
| `proposal.md` | 「为什么」与「做什么」—— 捕捉意图、范围与做法 |
| `specs/` | 增量 specs，展示 ADDED/MODIFIED/REMOVED 需求 |
| `design.md` | 「怎么做」—— 技术做法与架构决策 |
| `tasks.md` | 带复选框的实施清单 |

**产物彼此喂养：**

```
proposal ──► specs ──► design ──► tasks ──► implement
   ▲           ▲          ▲                    │
   └───────────┴──────────┴────────────────────┘
            随你的认识更新
```

实施中你学到更多时，随时可以回头精修更早的产物。

## 增量 specs 如何工作

增量 specs 是 OpenSpec 的核心概念。它们展示相对你当前 specs 变的是什么。

### 格式

增量 specs 用章节标明变更类型：

```markdown
# Delta for Auth

## ADDED Requirements

### Requirement: Two-Factor Authentication
The system MUST require a second factor during login.

#### Scenario: OTP required
- GIVEN a user with 2FA enabled
- WHEN the user submits valid credentials
- THEN an OTP challenge is presented

## MODIFIED Requirements

### Requirement: Session Timeout
The system SHALL expire sessions after 30 minutes of inactivity.
(Previously: 60 minutes)

#### Scenario: Idle timeout
- GIVEN an authenticated session
- WHEN 30 minutes pass without activity
- THEN the session is invalidated

## REMOVED Requirements

### Requirement: Remember Me
(Deprecated in favor of 2FA)
```

### 归档时会发生什么

归档一个 change 时：

1. **ADDED** 需求追加到主 spec
2. **MODIFIED** 需求替换已有版本
3. **REMOVED** 需求从主 spec 中删除

change 文件夹移到 `openspec/changes/archive/` 作为审计历史。

## 例子：你的第一个 change

我们走一遍给应用加深色模式。

### 1. 开启 change（默认）

```text
你: /opsx:propose add-dark-mode

AI: 已创建 openspec/changes/add-dark-mode/
    ✓ proposal.md —— 我们为什么做、变的是什么
    ✓ specs/       —— 需求与场景
    ✓ design.md    —— 技术做法
    ✓ tasks.md     —— 实施清单
    可以实施了！
```

若你启用了 expanded 工作流 profile，也可以分两步做：`/opsx:new` 然后 `/opsx:ff`（或逐步 `/opsx:continue`）。

### 2. 创建了什么

**proposal.md** —— 捕捉意图：

```markdown
# Proposal: Add Dark Mode

## Intent
Users have requested a dark mode option to reduce eye strain
during nighttime usage.

## Scope
- Add theme toggle in settings
- Support system preference detection
- Persist preference in localStorage

## Approach
Use CSS custom properties for theming with a React context
for state management.
```

**specs/ui/spec.md** —— 展示新需求的增量：

```markdown
# Delta for UI

## ADDED Requirements

### Requirement: Theme Selection
The system SHALL allow users to choose between light and dark themes.

#### Scenario: Manual toggle
- GIVEN a user on any page
- WHEN the user clicks the theme toggle
- THEN the theme switches immediately
- AND the preference persists across sessions

#### Scenario: System preference
- GIVEN a user with no saved preference
- WHEN the application loads
- THEN the system's preferred color scheme is used
```

**tasks.md** —— 实施清单：

```markdown
# Tasks

## 1. Theme Infrastructure
- [ ] 1.1 Create ThemeContext with light/dark state
- [ ] 1.2 Add CSS custom properties for colors
- [ ] 1.3 Implement localStorage persistence

## 2. UI Components
- [ ] 2.1 Create ThemeToggle component
- [ ] 2.2 Add toggle to settings page
- [ ] 2.3 Update Header to include quick toggle

## 3. Styling
- [ ] 3.1 Define dark theme color palette
- [ ] 3.2 Update components to use CSS variables
```

### 3. 实施

```
你: /opsx:apply

AI: 正在逐项推进任务……
    ✓ 1.1 已创建带亮/暗状态的 ThemeContext
    ✓ 1.2 已把 CSS 自定义属性加到 globals.css
    ✓ 1.3 已实现 localStorage 持久化
    ✓ 2.1 已创建 ThemeToggle 组件
    ...
    全部任务完成！
```

实施中你发现设计需要调整，就更新产物然后继续。

### 4. 归档

```
你: /opsx:archive

AI: 正在归档 add-dark-mode……
    ✓ 已把 specs 并入 openspec/specs/ui/spec.md
    ✓ 已移到 openspec/changes/archive/2025-01-24-add-dark-mode/
    完成！准备迎接下一个特性。
```

你的增量 specs 现在是主 specs 的一部分，记录着你的系统如何工作。

## 校验与评审

用 CLI 查看你的 change：

```bash
# 列出进行中的 change
openspec list

# 查看 change 详情
openspec show add-dark-mode

# 校验 spec 格式
openspec validate add-dark-mode

# 交互式 dashboard
openspec view
```

## 接下来的步骤

- [先探索](explore.md) —— 用 `/opsx:explore` 在承诺之前把想法想透
- [评审一个 change](reviewing-changes.md) —— AI 草拟的计划里，代码之前该检查什么
- [写好 specs](writing-specs.md) —— 强需求与场景长什么样
- [在既有项目中使用 OpenSpec](existing-projects.md) —— 在大型棕地代码库上起步
- [编辑与迭代一个 change](editing-changes.md) —— 更新产物、回头修改、对齐手工编辑
- [核心概念速览](overview.md) —— 整幅心智模型一页讲完
- [示例与配方](examples.md) —— 真实的 change 从开始到结束
- [工作流](workflows.md) —— 常见模式与何时用哪条命令
- [命令](commands.md) —— 所有斜杠命令的完整参考
- [概念](concepts.md) —— 更深入理解 specs、changes 与 schema
- [定制](customization.md) —— 让 OpenSpec 按你的方式工作
- [Stores](stores-beta/user-guide.md) —— 规划横跨 repo 或团队？让它住在自己的 repo（beta）
- [FAQ](faq.md) 与[故障排查](troubleshooting.md) —— 卡住的时候
