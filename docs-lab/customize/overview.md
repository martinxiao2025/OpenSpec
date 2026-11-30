# 总览

> 自定义 OpenSpec 的各种选项。

OpenSpec 支持多种自定义方式。本页说明每种方式改变什么，以及什么时候该用它。

## 你可以自定义什么

| 选项 | 它改变什么 | 什么时候用 |
|---|---|---|
| [Profiles](profiles.md) | 安装哪些工作流 | 你想要更多工作流和协作方式，或者想删掉用不到的工作流 |
| [项目配置](project-config.md) | 注入每次工作流运行的指令：context、rules 和操作指引（`config.yaml`） | 你希望 change 按你的方式来规划，比如任务里必须包含 Playwright 测试 |
| [Schemas](schemas.md) | OpenSpec 产出什么：产物、它们的顺序以及模板 | 你希望 change 产出不同的规划文件、章节或格式 |

## 不确定该用哪个？

配置和 schema 是两个层次的自定义。按你想要的动手程度来选：

- **从[项目配置](project-config.md)开始**：它更轻，对大多数项目来说已经够用。你保留标准产物，在其之上补充自己的 context 和 rules。
- **当"往上加"还不够时，fork 一个 [schema](schemas.md)**：配置只能在核心工作流之上做加法。它可以加一条"任务必须包含测试"这样的规则，但没法删掉 design 文档或给文件改名。那属于 schema 的地盘。Fork 之后你会得到一份可以随意编辑的自己的副本。

*这里的"fork"指 `openspec schema fork` 命令，不是 fork 一个 git 仓库。详见 [Schemas](schemas.md)。*

```mermaid
flowchart LR
    a["工作流应该了解我的技术栈和约定"] --> config
    b["某个产物需要额外一条规则，比如任务必须包含测试"] --> config
    c["不同的产物、文件名或文档结构"] --> schema
    d["内置指令写的内容和我们团队的做法不一样"] --> schema
    config["项目配置<br/>(config.yaml)"]
    schema["Fork 一个 schema<br/>(openspec schema fork)"]
```
