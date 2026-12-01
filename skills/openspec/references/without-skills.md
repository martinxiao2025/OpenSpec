# 没有对应技能时怎么走这一步

当某一步对应的技能没有安装时用这份参考。每节是一个技能对应的 CLI 路径。在项目根运行命令并读它们的 `--json` 输出。用户也可以先用 `openspec config profile`，再 `openspec update` 装上该技能。

## openspec-explore

探索是一场对话，不是一条命令。读 `openspec list --json`、相关的 specs 与代码，然后和用户把问题想透。在他们决定要建什么之前，不写代码也不写 change 文件。

## openspec-propose、openspec-new-change、openspec-continue-change、openspec-ff-change

1. 起 change：`openspec new change "<name>"`，用简短的 kebab-case 名称。
2. 运行 `openspec status --change "<name>" --json` 看哪些产物已就绪。
3. 每写一个产物，先运行 `openspec instructions <artifact-id> --change "<name>" --json` 并遵循其中的 `instruction` 与 `template`，把文件写到它的 `outputPath`。
4. 重复第 2、3 步。想要一步步来就每写完一个产物停下；用户要整份计划就一路写到规划完成。

## openspec-update-change

读该 change 的文件，按用户所指修订相应文件，然后运行 `openspec validate "<name>"` 并修掉它报告的问题。只改规划文件，绝不改代码。

## openspec-apply-change

运行 `openspec instructions apply --change "<name>" --json`，读它在 `contextFiles` 下列出的文件，然后按顺序做未勾选的任务。每完成一项，立刻在 `tasks.md` 里勾上（`- [ ]` 改成 `- [x]`）。

## openspec-verify-change

读该 change 的任务与 specs，再拿代码逐项核对：任务是否都完成、每条需求与场景是否都实现。报告缺什么。不改任何文件。

## openspec-sync-specs

没有命令能在更新主 specs 的同时让 change 保持打开。要么手工把 `openspec/changes/<name>/specs/` 下的每个文件合并进对应的 `openspec/specs/<capability>/spec.md`，再运行 `openspec validate --specs`；要么归档该 change，由它替你合并。

## openspec-archive-change、openspec-bulk-archive-change

先确认该 change 已完工：`openspec status --change "<name>" --json` 显示其产物，`openspec list --json` 显示 `completedTasks` 与 `totalTasks`。若还有未完成项，告诉用户并在继续之前征求同意。然后运行 `openspec archive "<name>" --yes`，它会把该 change 的 spec 更新合并进主 specs，并把 change 移入归档。多个 change 就一个个来。

## openspec-onboard

带用户在他们自己的项目里走一个小 change：按上面的各节探索它、提案它、实施它、归档它。
