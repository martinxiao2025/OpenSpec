# 现在进展到哪

当用户问现在进展如何或下一步做什么时用这份参考。先查再答：

- `openspec list --json` 列出进行中的 change。
- `openspec status --change "<name>" --json` 显示一个 change 的计划里哪些部分已存在、接下来是什么。`openspec status --all --json` 对每个 change 都做一遍。
- `openspec show "<name>"` 打印一个 change 或一份 spec。
- 若用户点名了 store，给上面每条命令加上 `--store <id>`。`openspec store list --json` 列出 store。

用一两句话说清现状，点名下一步与负责它的技能，并提议替用户去做。用户点头之前不要动手。
