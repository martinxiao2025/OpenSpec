/**
 * The router skill: the one place to start for anything OpenSpec. It answers
 * questions about where things stand and how OpenSpec works, hands a request
 * to the workflow skill that does it, and runs several of them in order. It
 * holds no workflow steps of its own. What it needs only sometimes lives in
 * its `references/` files.
 */
import type { SkillTemplate } from '../types.js';

export const ROUTER_SKILL_NAME = 'openspec';

const WITHOUT_SKILLS = `# 没有对应技能时怎么走这一步

当某一步对应的技能没有安装时用这份参考。每节是一个技能对应的 CLI 路径。在项目根运行命令并读它们的 \`--json\` 输出。用户也可以先用 \`openspec config profile\`，再 \`openspec update\` 装上该技能。

## /opsx:explore

探索是一场对话，不是一条命令。读 \`openspec list --json\`、相关的 specs 与代码，然后和用户把问题想透。在他们决定要建什么之前，不写代码也不写 change 文件。

## /opsx:propose、/opsx:new、/opsx:continue、/opsx:ff

1. 起 change：\`openspec new change "<name>"\`，用简短的 kebab-case 名称。
2. 运行 \`openspec status --change "<name>" --json\` 看哪些产物已就绪。
3. 每写一个产物，先运行 \`openspec instructions <artifact-id> --change "<name>" --json\` 并遵循其中的 \`instruction\` 与 \`template\`，把文件写到它的 \`outputPath\`。
4. 重复第 2、3 步。想要一步步来就每写完一个产物停下；用户要整份计划就一路写到规划完成。

## /opsx:update

读该 change 的文件，按用户所指修订相应文件，然后运行 \`openspec validate "<name>"\` 并修掉它报告的问题。只改规划文件，绝不改代码。

## /opsx:apply

运行 \`openspec instructions apply --change "<name>" --json\`，读它在 \`contextFiles\` 下列出的文件，然后按顺序做未勾选的任务。每完成一项，立刻在 \`tasks.md\` 里勾上（\`- [ ]\` 改成 \`- [x]\`）。

## /opsx:verify

读该 change 的任务与 specs，再拿代码逐项核对：任务是否都完成、每条需求与场景是否都实现。报告缺什么。不改任何文件。

## /opsx:sync

没有命令能在更新主 specs 的同时让 change 保持打开。要么手工把 \`openspec/changes/<name>/specs/\` 下的每个文件合并进对应的 \`openspec/specs/<capability>/spec.md\`，再运行 \`openspec validate --specs\`；要么归档该 change，由它替你合并。

## /opsx:archive、/opsx:bulk-archive

先确认该 change 已完工：\`openspec status --change "<name>" --json\` 显示其产物，\`openspec list --json\` 显示 \`completedTasks\` 与 \`totalTasks\`。若还有未完成项，告诉用户并在继续之前征求同意。然后运行 \`openspec archive "<name>" --yes\`，它会把该 change 的 spec 更新合并进主 specs，并把 change 移入归档。多个 change 就一个个来。

## /opsx:onboard

带用户在他们自己的项目里走一个小 change：按上面的各节探索它、提案它、实施它、归档它。
`;

const WHERE_THINGS_STAND = `# 现在进展到哪

当用户问现在进展如何或下一步做什么时用这份参考。先查再答：

- \`openspec list --json\` 列出进行中的 change。
- \`openspec status --change "<name>" --json\` 显示一个 change 的计划里哪些部分已存在、接下来是什么。\`openspec status --all --json\` 对每个 change 都做一遍。
- \`openspec show "<name>"\` 打印一个 change 或一份 spec。
- 若用户点名了 store，给上面每条命令加上 \`--store <id>\`。\`openspec store list --json\` 列出 store。

用一两句话说清现状，点名下一步与负责它的技能，并提议替用户去做。用户点头之前不要动手。
`;

const ANSWERS = `# 常见问题的答案

当用户问 OpenSpec 怎么运作、怎么配置时用这份参考。依赖某个参数之前，先用 CLI 自己的帮助核对（\`openspec <command> --help\`）。

## 东西都在哪

- \`openspec/specs/<capability>/spec.md\`：系统当前如何行为，以需求加场景描述。
- \`openspec/changes/<name>/\`：一个规划中的 change。通常含 \`proposal.md\`、\`specs/\`（spec 更新）、\`design.md\`（可选）与 \`tasks.md\`。
- \`openspec/changes/archive/\`：已完成的 change。
- \`openspec/config.yaml\`：项目所用 schema、每个 agent 都会读的 \`context\` 行，以及按产物的 \`rules\`。

## 怎么查

- 在做什么：\`openspec list\`。specs：\`openspec list --specs\`。
- 某个 change 的进展：\`openspec status --change "<name>"\`。
- 读一个 change 或一份 spec：\`openspec show "<name>"\`。
- 检查文件是否规范：\`openspec validate "<name>"\`，或 \`openspec validate --all\`。
- 全局仪表盘：\`openspec view\`。

## 怎么配置

- 配置项目，或为它接入某个 agent：\`openspec init\`。
- 选择安装哪些技能：\`openspec config profile\`，然后在各项目里 \`openspec update\`。
- 升级 OpenSpec 后刷新技能：\`openspec update\`。
- 教 agent 一些项目知识：在 \`openspec/config.yaml\` 的 \`context\` 下加一行简短说明。只有用户认可措辞后才动文件。
- 查看或更改产物工作流：\`openspec schemas\` 列出 schema，\`openspec templates\` 显示每个产物的模板来自哪里。

## Stores

store 是注册在本机的一个独立 OpenSpec 仓库，用于存放住在代码之外的 specs。\`openspec store --help\` 列出相关命令。多数命令接受 \`--store <id>\`，改为在某个 store 里工作而不是本项目。

## 出问题了

- 运行 \`openspec doctor\` 并读它的报告。
- 要告诉维护者，在用户认可内容后使用 \`openspec feedback "<message>"\`。
`;

export function getRouterSkillTemplate(): SkillTemplate {
  return {
    name: ROUTER_SKILL_NAME,
    description: '任何 OpenSpec 工作的起点。当用户要做 OpenSpec 的事却没有点名技能、不确定 OpenSpec 里该怎么做、问某个 change 进展到哪或下一步做什么、或一次要好几步 OpenSpec 时使用。用户只说「openspec」而没有更具体的 OpenSpec 技能匹配时也使用。',
    instructions: `OpenSpec 帮人和编码 agent 就「软件该做什么」达成一致，并在代码变化时让这份一致保持为真。每个 change 都作为对 specs 的更新来规划，在写代码之前评审，建成之后合并进 specs。

在本项目的任何 OpenSpec 事情上，你是起点。先弄清用户需要什么，然后做三件事之一：回答问题、把请求交给负责它的技能、或按顺序跑几个技能。

**OpenSpec 怎么拼起来**

- \`openspec/specs/\` 说明系统当前如何行为。
- \`openspec/changes/<name>/\` 存放一个规划中的 change：它的 proposal、spec 更新、design 与 tasks。
- 一个 change 通常走：探索（可选）、提案、实施、校验（可选）、归档。归档会更新 specs，并把 change 移到 \`openspec/changes/archive/\`。

**用户不确定时**

若他们问现在进展如何、下一步做什么，读 \`references/where-things-stand.md\` 并照做。

若他们问 OpenSpec 怎么运作、某处怎么配置，读 \`references/answers.md\` 并据此回答。

**挑技能**

用户提出工作时，找到匹配的那一行，用该技能并遵循其步骤。

| 用户想要 | 使用 |
|---|---|
| 在决定建什么之前，把某个想法或问题想透 | \`/opsx:explore\` |
| 描述要建什么，并拿到整份计划：proposal、specs、design、tasks | \`/opsx:propose\` |
| 起一个 change，并一次一个产物地写它的计划 | \`/opsx:new\` |
| 写该 change 的下一个产物 | \`/opsx:continue\` |
| 一次写完该 change 余下的全部产物 | \`/opsx:ff\` |
| 修订既有 change 的计划 | \`/opsx:update\` |
| 实施某 change 的任务 | \`/opsx:apply\` |
| 归档前拿代码对照该 change 检查 | \`/opsx:verify\` |
| 用某 change 更新主 specs，并让该 change 保持打开 | \`/opsx:sync\` |
| 收尾并归档某 change | \`/opsx:archive\` |
| 一次归档多个已完成的 change | \`/opsx:bulk-archive\` |
| 带用户走一遍 OpenSpec 的首次体验 | \`/opsx:onboard\` |

- 若请求可能对应多行，问用户是哪一个，并把选项列出来。
- 若该行对应技能没有安装，如实说明，再读 \`references/without-skills.md\` 并按其中该技能那一节执行。告诉用户可以用 \`openspec config profile\`，再 \`openspec update\` 安装它。

**一次好几步**

若请求对应多行，例如「先校验这个 change，再归档」，就按顺序一个个来，一个技能做完再开始下一个。每个技能自身的规则仍然生效：当其中一个要求停下等用户，就停在那里并说明接下来是什么。

**如果本项目不用 OpenSpec**

若是你自己选中了这个技能，且 \`openspec list --json\` 报告 \`"root": null\`，就搁下 OpenSpec，按常规方式回答请求。若是用户主动要求 OpenSpec，提议用 \`openspec init\` 配置。`,
    references: {
      'without-skills.md': WITHOUT_SKILLS,
      'answers.md': ANSWERS,
      'where-things-stand.md': WHERE_THINGS_STAND,
    },
    license: 'MIT',
    compatibility: 'Requires openspec CLI.',
    metadata: { author: 'openspec', version: '1.0' },
  };
}
