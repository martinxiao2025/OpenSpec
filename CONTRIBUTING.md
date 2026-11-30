# 参与贡献

感谢帮忙改进 OpenSpec。

每项贡献都从一个 GitHub issue 开始。我们在那里讨论问题，若同意推进，由维护者实现该改动，或邀请你与我们一起构建。Pull request 来自维护者与被邀请的贡献者。[An Update to OpenSpec's Contribution Policy](https://openspec.dev/blog/openspec-contribution-policy/) 解释了原因。

## 1. 开一个 issue

[选一个表单](https://github.com/Fission-AI/OpenSpec/issues/new/choose)：bug、feature 或 docs。

- **Bug：** 你想做什么、实际发生了什么、你期望什么，以及从一个全新项目出发最短的复现步骤。错误消息、日志和一个最小示例最有帮助。我们修不了复现不了的东西。
- **Agent 行为：** 说明你用的哪个 agent 和模型，有会话轨迹就附上。agent 读了哪些文件、调了哪些工具、该行为是否跨会话重复，通常才是缩小范围的关键。
- **Feature：** 描述问题、还影响谁、你试过什么替代方案，以及新增的复杂度是否值得维护。你不需要给出方案；有时你碰到的行为是有意的取舍，而那正是我们想聊的。

在你正在工作的项目里，`openspec feedback "what happened"` 会替你提一个 bug，并填好版本与平台，或给你一个预填好的表单链接。

若 issue 是 agent 起草的，通读一遍并把它变成你自己的。我们不指望你掌握所有答案，但希望 issue 表明你确实考虑过这个问题。

## 2. 我们在 issue 上讨论

我们理清问题、可能的路子，以及它是否符合 OpenSpec 的优先级。OpenSpec 跨众多 agent、模型和工作流运行，因此帮了一个工作流的改动可能弄坏另一个。

若同意推进，维护者会加上 `approved` 标签，然后要么亲自实现，要么邀请你与我们一起构建。想在 issue 上说一句你想写这个修复。我们无法承诺接下每一个建议。

开 pull request 的权限限于维护者，所以在 issue 上等邀请再动手。

## 3. 开 PR（被邀请的贡献者与维护者）

**Bug 或 docs：** 一个带修复的 PR。在描述里写 `Closes #123`。它不应改动 `openspec/`，因为 specs 是给特性用的。

**Feature：** 两个 PR，前提是我们在 issue 上已就该改动达成一致。

1. **Proposal：** 只动 `openspec/changes/<name>/`。写 `Part of #123`，让 issue 保持开启。
2. **Implementation：** proposal 合并后，代码加上对该 change 的更新，例如勾掉其 `tasks.md`。写 `Closes #123`。

## 开发环境

你需要 Node 22.20.0+ 与 pnpm。

```bash
pnpm install
pnpm build              # 测试针对构建产物运行
pnpm test
pnpm exec tsc --noEmit
pnpm lint
```

这四条命令就是 CI 运行的内容，所以本地全绿就意味着 CI 全绿。

若你的改动影响用户，运行 `pnpm changeset` 并提交它生成的文件。

### 保持 CLI 启动快

编辑器、agent 和 OpenSpec Desktop 会反复运行 CLI，每次调用都要为它在命令执行前加载的每个模块付出代价。在这条规则之前，`openspec --version` 会加载 485 个模块：在 Windows 机器上每次约 0.5 秒。因此一条命令只加载命令定义和它自己的代码：

- **定义**（名称、选项、帮助文本）放在 `src/cli/index.ts` 或 `src/cli/commands/<name>.ts`。那里不要引入重的东西：不要 zod、yaml、tinyglobby、ora，也不要别的命令的代码。
- **命令的代码**放在 `src/commands/<name>.ts` 或 `src/core/`，在 action 内用 `await import()` 加载。

`test/cli-e2e/startup-modules.test.ts` 会检查每条命令加载了哪些模块，一旦某个定义开始拖进实现就失败。新增命令时，把它加到该测试的清单里。

## PR 清单

- 在你的 fork 里从 `main` 开分支。
- 按 conventional commit 命名标题：`type(scope): subject`，例如 `fix(archive): keep authored Purpose`。
- 若代码是编码 agent 写的，说明哪个 agent 和模型，并确认你测试过。AI 生成的代码只要经过验证就受欢迎。

维护者名单见 [MAINTAINERS.md](MAINTAINERS.md)。
