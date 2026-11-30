# 概念

本指南解释 OpenSpec 背后的核心思想及它们如何拼在一起。实践用法见[入门](getting-started.md)与[工作流](workflows.md)。

## 哲学

OpenSpec 建立在四条原则之上：

```
流动而非僵化         — 没有阶段门，做有意义的事
迭代而非瀑布         — 边建边学，边走边修
简单而非复杂         — 轻量设置，最少仪式
存量优先             — 与现有代码库协作，不只服务绿地项目
```

### 这些原则为什么重要

**流动而非僵化。** 传统 spec 系统把你锁进阶段：先规划，再实施，然后结束。OpenSpec 更灵活 —— 你可以按对你的工作有意义的任意顺序创建产物。

**迭代而非瀑布。** 需求会变。理解会加深。开局看着不错的路径，在看到代码库之后可能站不住。OpenSpec 拥抱这个现实。

**简单而非复杂。** 有些 spec 框架要求大量设置、僵化格式或重型流程。OpenSpec 不挡你的路。几秒初始化，立刻开工，需要时才定制。

**存量优先。** 多数软件工作不是从零建起 —— 而是修改现有系统。OpenSpec 基于 delta 的方式，让「对现有行为做变更」变得容易，而不只是描述新系统。

## 全局图景

OpenSpec 把你的工作组织成两大区域：

```
┌────────────────────────────────────────────────────────────────────┐
│                        openspec/                                   │
│                                                                    │
│   ┌─────────────────────┐      ┌───────────────────────────────┐   │
│   │       specs/        │      │         changes/              │   │
│   │                     │      │                               │   │
│   │  真相来源            │◄─────│  提议的修改                    │   │
│   │  你的系统现在         │ 合并 │  每个 change = 一个文件夹      │   │
│   │  如何运作            │      │  含产物 + deltas             │   │
│   │                     │      │                               │   │
│   └─────────────────────┘      └───────────────────────────────┘   │
│                                                                    │
└────────────────────────────────────────────────────────────────────┘
```

**Specs** 是真相来源 —— 它们描述你的系统当前如何行为。

**Changes** 是提议的修改 —— 它们待在自己的文件夹里，直到你准备合并。

这种分离是关键。你可以并行处理多个 change 而不冲突。你可以在一个 change 影响主 specs 之前先评审它。而当你归档一个 change 时，它的 deltas 干净地合并进真相来源。

## Specs

Specs 用结构化的需求与场景描述你系统的行为。

### 结构

```
openspec/specs/
├── auth/
│   └── spec.md           # 认证行为
├── payments/
│   └── spec.md           # 支付处理
├── notifications/
│   └── spec.md           # 通知系统
└── ui/
    └── spec.md           # UI 行为与主题
```

按领域组织 specs —— 对你系统有意义的逻辑分组。常见模式：

- **按功能域**：`auth/`、`payments/`、`search/`
- **按组件**：`api/`、`frontend/`、`workers/`
- **按限界上下文**：`ordering/`、`fulfillment/`、`inventory/`

### Spec 格式

一份 spec 含若干需求，每条需求带若干场景：

```markdown
# Auth Specification

## Purpose
Authentication and session management for the application.

## Requirements

### Requirement: User Authentication
The system SHALL issue a JWT token upon successful login.

#### Scenario: Valid credentials
- GIVEN a user with valid credentials
- WHEN the user submits login form
- THEN a JWT token is returned
- AND the user is redirected to dashboard

#### Scenario: Invalid credentials
- GIVEN invalid credentials
- WHEN the user submits login form
- THEN an error message is displayed
- AND no token is issued

### Requirement: Session Expiration
The system MUST expire sessions after 30 minutes of inactivity.

#### Scenario: Idle timeout
- GIVEN an authenticated session
- WHEN 30 minutes pass without activity
- THEN the session is invalidated
- AND the user must re-authenticate
```

**关键要素：**

| 要素 | 用途 |
|---------|---------|
| `## Purpose` | 本 spec 所在领域的高层描述 |
| `### Requirement:` | 系统必须具备的具体行为 |
| `#### Scenario:` | 该需求在实际中运作的具体例子 |
| SHALL/MUST/SHOULD | 标示需求强度的 RFC 2119 关键字 |

### 为什么这样组织 specs

**需求是「什么」** —— 它们说明系统应做什么，而不规定实现。

**场景是「何时」** —— 它们提供可被验证的具体例子。好的场景：
- 可测试（你能为它写自动化测试）
- 同时覆盖正常路径与边界情况
- 用 Given/When/Then 或类似的结构化格式

**RFC 2119 关键字**（SHALL、MUST、SHOULD、MAY）传达意图：
- **MUST/SHALL** —— 绝对需求
- **SHOULD** —— 推荐，但存在例外
- **MAY** —— 可选

<a id="what-a-spec-is-and-is-not"></a>
### Spec 是什么（以及不是什么）

一份 spec 是**行为契约**，不是实施计划。

好的 spec 内容：
- 用户或下游系统依赖的可观察行为
- 输入、输出与错误条件
- 外部约束（安全、隐私、可靠性、兼容性）
- 可被测试或显式验证的场景

specs 里应避免：
- 内部类/函数名
- 库或框架选型
- 逐步的实施细节
- 详细的执行计划（那些属于 `design.md` 或 `tasks.md`）

快速判断：
- 若实现可以改变而外部可见行为不变，它大概率不该在 spec 里。

### 保持轻量：渐进式严谨

OpenSpec 力求避免官僚作风。用最轻、却仍能让该 change 可验证的层级。

**轻量 spec（默认）：**
- 简短的行为优先需求
- 清晰的范围与非目标
- 几条具体的验收检查

**完整 spec（更高风险时）：**
- 跨团队或跨 repo 的 change
- API/契约变更、迁移、安全/隐私问题
- 含糊很可能招致昂贵返工的 change

多数 change 应停在轻量模式。

### 人类 + Agent 协作

在许多团队里，人做探索、agent 起草产物。预期的循环是：

1. 人给出意图、上下文与约束。
2. Agent 把它转成行为优先的需求与场景。
3. Agent 把实现细节留在 `design.md` 与 `tasks.md`，而不是 `spec.md`。
4. 校验在实施前确认结构与清晰度。

这让 specs 对人可读、对 agent 一致。

## Changes

一个 change 是对你系统的提议修改，打包成一个文件夹，内含理解与实施它所需的一切。

### Change 结构

```
openspec/changes/add-dark-mode/
├── proposal.md           # 为什么与做什么
├── design.md             # 怎么做（技术路径）
├── tasks.md              # 实施清单
├── .openspec.yaml        # change 元数据（可选）：schema、created、skip_specs、retire_capabilities，加上你自己的 x-* 键
└── specs/                # Delta specs
    └── ui/
        └── spec.md       # ui/spec.md 里在变什么
```

每个 change 自包含。它有：
- **产物** —— 捕捉意图、设计与任务的文档
- **Delta specs** —— 描述增加、修改或移除什么的规格
- **元数据** —— 针对这一个 change 的可选配置

### 为什么 change 是文件夹

把 change 打包成文件夹有几样好处：

1. **一切在一处。** proposal、design、tasks 与 specs 都在同一处。不用在不同位置翻找。

2. **并行工作。** 多个 change 可同时存在而不冲突。你在做 `add-dark-mode` 的同时，`fix-auth-bug` 也可以在进行。

3. **干净的历史。** 归档时，change 移到 `changes/archive/`，完整上下文一并保留。回看时你能理解不只改了什么、还有为什么。

4. **便于评审。** change 文件夹很好评审 —— 打开它、读 proposal、查 design、看 spec deltas。

<a id="artifacts"></a>
## 产物

产物是 change 里指导工作的文档。

### 产物流

```
proposal ──────► specs ──────► design ──────► tasks ──────► 实施
    │               │             │              │
   为什么          什么          怎么           要走的
 + 范围          变化          路径           步骤
```

产物层层叠加。每个产物为下一个提供上下文。

### 产物类型

#### Proposal（`proposal.md`）

proposal 在高层面捕捉**意图**、**范围**与**路径**。

```markdown
# Proposal: Add Dark Mode

## Intent
Users have requested a dark mode option to reduce eye strain
during nighttime usage and match system preferences.

## Scope
In scope:
- Theme toggle in settings
- System preference detection
- Persist preference in localStorage

Out of scope:
- Custom color themes (future work)
- Per-page theme overrides

## Approach
Use CSS custom properties for theming with a React context
for state management. Detect system preference on first load,
allow manual override.
```

**何时更新 proposal：**
- 范围变化（收窄或扩大）
- 意图澄清（对问题理解更好）
- 路径发生根本性转变

#### Specs（`specs/` 里的 delta specs）

Delta specs 描述相对当前 specs 的**在变什么**。见下文 [Delta Specs](#delta-specs)。

#### Design（`design.md`）

design 捕捉**技术路径**与**架构决策**。

````markdown
# Design: Add Dark Mode

## Technical Approach
Theme state managed via React Context to avoid prop drilling.
CSS custom properties enable runtime switching without class toggling.

## Architecture Decisions

### Decision: Context over Redux
Using React Context for theme state because:
- Simple binary state (light/dark)
- No complex state transitions
- Avoids adding Redux dependency

### Decision: CSS Custom Properties
Using CSS variables instead of CSS-in-JS because:
- Works with existing stylesheet
- No runtime overhead
- Browser-native solution

## Data Flow
```
ThemeProvider (context)
       │
       ▼
ThemeToggle ◄──► localStorage
       │
       ▼
CSS Variables (applied to :root)
```

## File Changes
- `src/contexts/ThemeContext.tsx` (new)
- `src/components/ThemeToggle.tsx` (new)
- `src/styles/globals.css` (modified)
````

**何时更新 design：**
- 实施显示该路径走不通
- 发现更好的方案
- 依赖或约束变化

#### Tasks（`tasks.md`）

tasks 是**实施清单** —— 带复选框的具体步骤。

```markdown
# Tasks

## 1. Theme Infrastructure
- [ ] 1.1 Create ThemeContext with light/dark state
- [ ] 1.2 Add CSS custom properties for colors
- [ ] 1.3 Implement localStorage persistence
- [ ] 1.4 Add system preference detection

## 2. UI Components
- [ ] 2.1 Create ThemeToggle component
- [ ] 2.2 Add toggle to settings page
- [ ] 2.3 Update Header to include quick toggle

## 3. Styling
- [ ] 3.1 Define dark theme color palette
- [ ] 3.2 Update components to use CSS variables
- [ ] 3.3 Test contrast ratios for accessibility
```

**任务最佳实践：**
- 把相关任务归在标题下
- 用层级编号（1.1、1.2 等）
- 让任务小到能在一个会话内完成
- 说明每项任务如何被验证（测试、命令或可观察结果）
- 某组工作需要的测试与文档，放进该组内，不要堆在最后的收尾组
- 完成即勾选

## Delta Specs

Delta specs 是让 OpenSpec 适用于存量开发的关键概念。它们描述**在变什么**，而不是重述整份 spec。

### 格式

```markdown
# Delta for Auth

## ADDED Requirements

### Requirement: Two-Factor Authentication
The system MUST support TOTP-based two-factor authentication.

#### Scenario: 2FA enrollment
- GIVEN a user without 2FA enabled
- WHEN the user enables 2FA in settings
- THEN a QR code is displayed for authenticator app setup
- AND the user must verify with a code before activation

#### Scenario: 2FA login
- GIVEN a user with 2FA enabled
- WHEN the user submits valid credentials
- THEN an OTP challenge is presented
- AND login completes only after valid OTP

## MODIFIED Requirements

### Requirement: Session Expiration
The system MUST expire sessions after 15 minutes of inactivity.
(Previously: 30 minutes)

#### Scenario: Idle timeout
- GIVEN an authenticated session
- WHEN 15 minutes pass without activity
- THEN the session is invalidated

## REMOVED Requirements

### Requirement: Remember Me
(Deprecated in favor of 2FA. Users should re-authenticate each session.)
```

### Delta 段

| 段 | 含义 | 归档时发生什么 |
|---------|---------|------------------------|
| `## ADDED Requirements` | 新行为 | 追加到主 spec |
| `## MODIFIED Requirements` | 变化的行为 | 替换已有需求 |
| `## REMOVED Requirements` | 被弃用的行为 | 从主 spec 删除；当 change 声明 `retire_capabilities: true` 时，移除最后一条需求会退役该 capability 并删除其 spec 文件 |
| `## Purpose` | 一个全新 capability 是干什么的 | 为正在创建的主 spec 的 Purpose 播种；spec 已存在时忽略 |

### 为什么用 delta 而不是完整 spec

**清晰。** delta 精确展示在变什么。读完整 spec，你得在脑子里和当前版本做 diff。

**避免冲突。** 两个 change 可以碰同一个 spec 文件而不冲突，只要它们改的是不同需求。

**评审效率。** 评审者看到变化，而不是未变的上下文。聚焦要紧的。

**适配存量。** 多数工作在修改现有行为。deltas 让修改成为一等公民，而非事后补充。

## Schemas

schema 定义一个工作流的产物类型及其依赖。

### schema 如何工作

```yaml
# openspec/schemas/spec-driven/schema.yaml
name: spec-driven
artifacts:
  - id: proposal
    generates: proposal.md
    requires: []              # 无依赖，可最先创建

  - id: specs
    generates: specs/**/*.md
    requires: [proposal]      # 创建前需要 proposal

  - id: design
    generates: design.md
    requires: [proposal]      # 可与 specs 并行创建

  - id: tasks
    generates: tasks.md
    requires: [specs, design] # 需要先有 specs 与 design
```

**产物构成依赖图：**

```
                    proposal
                   （根节点）
                       │
         ┌─────────────┴─────────────┐
         │                           │
         ▼                           ▼
      specs                       design
   （requires:                  （requires:
    proposal）                   proposal）
         │                           │
         └─────────────┬─────────────┘
                       │
                       ▼
                    tasks
                （requires:
                specs, design）
```

**依赖是使能者，不是门。** 它们显示什么可以创建，而不是你必须接着创建什么。不需要就可跳过 design。specs 可以在 design 之前或之后创建 —— 两者都只依赖 proposal。

### 内置 schema

**spec-driven**（默认）

spec 驱动开发的标准工作流：

```
proposal → specs → design → tasks → 实施
```

最适合：多数特性工作，你希望在实施前先把 specs 谈定。

### 自定义 schema

为团队的工作流创建自定义 schema：

```bash
# 从零创建
openspec schema init research-first

# 或复刻现有的
openspec schema fork spec-driven research-first
```

**自定义 schema 示例：**

```yaml
# openspec/schemas/research-first/schema.yaml
name: research-first
artifacts:
  - id: research
    generates: research.md
    requires: []           # 先做调研

  - id: proposal
    generates: proposal.md
    requires: [research]   # proposal 以调研为依据

  - id: tasks
    generates: tasks.md
    requires: [proposal]   # 跳过 specs/design，直奔 tasks
```

创建与使用自定义 schema 的完整细节见[定制](customization.md)。

<a id="archive"></a>
## 归档

归档通过把 delta specs 合并进主 specs、并把 change 留作历史，来完成一个 change。

### 归档时发生什么

```
归档前：

openspec/
├── specs/
│   └── auth/
│       └── spec.md ◄────────────────┐
└── changes/                         │
    └── add-2fa/                     │
        ├── proposal.md              │
        ├── design.md                │ 合并
        ├── tasks.md                 │
        └── specs/                   │
            └── auth/                │
                └── spec.md ─────────┘


归档后：

openspec/
├── specs/
│   └── auth/
│       └── spec.md        # 现在含 2FA 需求
└── changes/
    └── archive/
        └── 2025-01-24-add-2fa/    # 为历史保留
            ├── proposal.md
            ├── design.md
            ├── tasks.md
            └── specs/
                └── auth/
                    └── spec.md
```

### 归档过程

1. **合并 deltas。** 每个 delta spec 段（ADDED/MODIFIED/REMOVED）被应用到对应的主 spec。

2. **移到归档。** change 文件夹移到 `changes/archive/`，带日期前缀以便按时间排序。

3. **保留上下文。** 所有产物在归档中完好。你随时能回看理解一个 change 为何而生。

### 归档为什么重要

**干净的状态。** 进行中的 change（`changes/`）只显示在途工作。完成的工作让位。

**审计追溯。** 归档保留每个 change 的完整上下文 —— 不只改了什么，还有解释为什么的 proposal、解释怎么做的 design，以及展示所做工作的 tasks。

**spec 演进。** specs 随 change 归档而有机生长。每次归档合并它的 deltas，久而久之垒成一份全面的规格。

## 一切如何拼在一起

```
┌──────────────────────────────────────────────────────────────────────────────┐
│                              OPENSPEC 流程                                   │
│                                                                              │
│   ┌────────────────┐                                                         │
│   │  1. 开始       │  /opsx:propose（core）或 /opsx:new（扩展）               │
│   │     CHANGE     │                                                         │
│   └───────┬────────┘                                                         │
│           │                                                                  │
│           ▼                                                                  │
│   ┌────────────────┐                                                         │
│   │  2. 创建       │  /opsx:ff 或 /opsx:continue（扩展工作流）                │
│   │     产物       │  创建 proposal → specs → design → tasks                  │
│   │                │  （依 schema 依赖）                                       │
│   └───────┬────────┘                                                         │
│           │                                                                  │
│           ▼                                                                  │
│   ┌────────────────┐                                                         │
│   │  3. 实施       │  /opsx:apply                                            │
│   │     任务       │  挨个完成任务并勾选                                       │
│   │                │◄──── 随学习更新产物                                      │
│   └───────┬────────┘                                                         │
│           │                                                                  │
│           ▼                                                                  │
│   ┌────────────────┐                                                         │
│   │  4. 校验       │  /opsx:verify（可选）                                    │
│   │     工作       │  检查实现与 specs 一致                                    │
│   └───────┬────────┘                                                         │
│           │                                                                  │
│           ▼                                                                  │
│   ┌────────────────┐     ┌──────────────────────────────────────────────┐    │
│   │  5. 归档       │────►│  Delta specs 合并进主 specs                  │    │
│   │     CHANGE     │     │  change 文件夹移到 archive/                   │    │
│   └────────────────┘     │  specs 现在就是更新后的真相来源                │    │
│                          └──────────────────────────────────────────────┘    │
│                                                                              │
└──────────────────────────────────────────────────────────────────────────────┘
```

**良性循环：**

1. specs 描述当前行为
2. changes 提议修改（以 deltas 形式）
3. 实施让修改成真
4. 归档把 deltas 合并进 specs
5. specs 此时描述新行为
6. 下一个 change 基于更新后的 specs

## 术语表

| 术语 | 定义 |
|------|------------|
| **产物（Artifact）** | change 里的一份文档（proposal、design、tasks 或 delta specs） |
| **归档（Archive）** | 完成一个 change 并把其 deltas 合并进主 specs 的过程 |
| **Change** | 对系统的提议修改，打包成含产物的文件夹 |
| **Delta spec** | 相对当前 specs 描述变化的 spec（ADDED/MODIFIED/REMOVED） |
| **领域（Domain）** | specs 的逻辑分组（例如 `auth/`、`payments/`） |
| **需求（Requirement）** | 系统必须具备的具体行为 |
| **场景（Scenario）** | 一条需求的具体例子，通常为 Given/When/Then 格式 |
| **Schema** | 产物类型及其依赖的定义 |
| **Spec** | 描述系统行为的规格，含需求与场景 |
| **真相来源（Source of truth）** | `openspec/specs/` 目录，含当前商定的行为 |

## 下一步

- [入门](getting-started.md) —— 实际的第一步
- [工作流](workflows.md) —— 常见模式与各自适用时机
- [命令](commands.md) —— 完整命令参考
- [定制](customization.md) —— 创建自定义 schema 并配置你的项目
