# 常见问题的答案

当用户问 OpenSpec 怎么运作、怎么配置时用这份参考。依赖某个参数之前，先用 CLI 自己的帮助核对（`openspec <command> --help`）。

## 东西都在哪

- `openspec/specs/<capability>/spec.md`：系统当前如何行为，以需求加场景描述。
- `openspec/changes/<name>/`：一个规划中的 change。通常含 `proposal.md`、`specs/`（spec 更新）、`design.md`（可选）与 `tasks.md`。
- `openspec/changes/archive/`：已完成的 change。
- `openspec/config.yaml`：项目所用 schema、每个 agent 都会读的 `context` 行，以及按产物的 `rules`。

## 怎么查

- 在做什么：`openspec list`。specs：`openspec list --specs`。
- 某个 change 的进展：`openspec status --change "<name>"`。
- 读一个 change 或一份 spec：`openspec show "<name>"`。
- 检查文件是否规范：`openspec validate "<name>"`，或 `openspec validate --all`。
- 全局仪表盘：`openspec view`。

## 怎么配置

- 配置项目，或为它接入某个 agent：`openspec init`。
- 选择安装哪些技能：`openspec config profile`，然后在各项目里 `openspec update`。
- 升级 OpenSpec 后刷新技能：`openspec update`。
- 教 agent 一些项目知识：在 `openspec/config.yaml` 的 `context` 下加一行简短说明。只有用户认可措辞后才动文件。
- 查看或更改产物工作流：`openspec schemas` 列出 schema，`openspec templates` 显示每个产物的模板来自哪里。

## Stores

store 是注册在本机的一个独立 OpenSpec 仓库，用于存放住在代码之外的 specs。`openspec store --help` 列出相关命令。多数命令接受 `--store <id>`，改为在某个 store 里工作而不是本项目。

## 出问题了

- 运行 `openspec doctor` 并读它的报告。
- 要告诉维护者，在用户认可内容后使用 `openspec feedback "<message>"`。
