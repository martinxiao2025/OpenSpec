---
name: openspec
description: 任何 OpenSpec 工作的起点。当用户要做 OpenSpec 的事却没有点名技能、不确定 OpenSpec 里该怎么做、问某个 change 进展到哪或下一步做什么、或一次要好几步 OpenSpec 时使用。用户只说「openspec」而没有更具体的 OpenSpec 技能匹配时也使用。
allowed-tools: Bash(openspec:*)
license: MIT
compatibility: Requires openspec CLI.
metadata:
  author: openspec
  version: "1.0"
  references: "e8c38f406592"
---

OpenSpec 帮人和编码 agent 就「软件该做什么」达成一致，并在代码变化时让这份一致保持为真。每个 change 都作为对 specs 的更新来规划，在写代码之前评审，建成之后合并进 specs。

在本项目的任何 OpenSpec 事情上，你是起点。先弄清用户需要什么，然后做三件事之一：回答问题、把请求交给负责它的技能、或按顺序跑几个技能。

**OpenSpec 怎么拼起来**

- `openspec/specs/` 说明系统当前如何行为。
- `openspec/changes/<name>/` 存放一个规划中的 change：它的 proposal、spec 更新、design 与 tasks。
- 一个 change 通常走：探索（可选）、提案、实施、校验（可选）、归档。归档会更新 specs，并把 change 移到 `openspec/changes/archive/`。

**用户不确定时**

若他们问现在进展如何、下一步做什么，读 `references/where-things-stand.md` 并照做。

若他们问 OpenSpec 怎么运作、某处怎么配置，读 `references/answers.md` 并据此回答。

**挑技能**

用户提出工作时，找到匹配的那一行，用该技能并遵循其步骤。

| 用户想要 | 使用 |
|---|---|
| 在决定建什么之前，把某个想法或问题想透 | `openspec-explore` |
| 描述要建什么，并拿到整份计划：proposal、specs、design、tasks | `openspec-propose` |
| 起一个 change，并一次一个产物地写它的计划 | `openspec-new-change` |
| 写该 change 的下一个产物 | `openspec-continue-change` |
| 一次写完该 change 余下的全部产物 | `openspec-ff-change` |
| 修订既有 change 的计划 | `openspec-update-change` |
| 实施某 change 的任务 | `openspec-apply-change` |
| 归档前拿代码对照该 change 检查 | `openspec-verify-change` |
| 用某 change 更新主 specs，并让该 change 保持打开 | `openspec-sync-specs` |
| 收尾并归档某 change | `openspec-archive-change` |
| 一次归档多个已完成的 change | `openspec-bulk-archive-change` |
| 带用户走一遍 OpenSpec 的首次体验 | `openspec-onboard` |

- 若请求可能对应多行，问用户是哪一个，并把选项列出来。
- 若该行对应技能没有安装，如实说明，再读 `references/without-skills.md` 并按其中该技能那一节执行。告诉用户可以用 `openspec config profile`，再 `openspec update` 安装它。

**一次好几步**

若请求对应多行，例如「先校验这个 change，再归档」，就按顺序一个个来，一个技能做完再开始下一个。每个技能自身的规则仍然生效：当其中一个要求停下等用户，就停在那里并说明接下来是什么。

**如果本项目不用 OpenSpec**

若是你自己选中了这个技能，且 `openspec list --json` 报告 `"root": null`，就搁下 OpenSpec，按常规方式回答请求。若是用户主动要求 OpenSpec，提议用 `openspec init` 配置。
