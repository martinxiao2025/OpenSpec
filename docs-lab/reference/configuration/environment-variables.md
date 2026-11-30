# 环境变量

> OpenSpec 会读取的每一个环境变量。

<!-- 骨架：仅有标题。本页是遥测退出开关的归属地（README TODO）：
OPENSPEC_TELEMETRY=0、DO_NOT_TRACK=1、在 CI 中自动禁用，以及收集了哪些内容。
start/installation.md 的 Deno 一节链接到这里，用来解释它的网络权限参数。
XDG 变量用于移动配置与数据目录。 -->

## OPENSPEC_TELEMETRY

## DO_NOT_TRACK

## XDG_CONFIG_HOME 和 XDG_DATA_HOME

## OPENSPEC_SKILLS_SCOPE

设为 `global` 或 `project`，决定 `openspec init` 在新仓库里把 skills 装到哪。显式的 `--scope` 优先。已有仓库的 skills 保持不变。

需要在其检出处安装智能体 skills 的 CI 任务：

```bash
OPENSPEC_SKILLS_SCOPE=project openspec init --tools claude
```

只做校验的任务可以直接运行 `openspec validate --all`。
