# 总览

> 所有会改变 OpenSpec 行为的文件与设置，以及它们各自的位置。

| 文件 | 位置 | 控制什么 |
| --- | --- | --- |
| [项目配置（config.yaml）](config-yaml.md) | `openspec/config.yaml` | 本项目进行规划时所使用的 schema、context 和 rules |
| [Change 元数据（.openspec.yaml）](change-metadata.md) | `openspec/changes/<name>/.openspec.yaml` | 单个 change 的工作流 schema、目标、范围以及 spec 例外 |
| [CLI 设置（config.json）](config-json.md) | `~/.config/openspec/config.json`（Windows 不同） | openspec CLI 在你机器上的行为 |
| 环境变量 | 你的 shell 或 CI 环境 | 遥测退出开关，以及配置与数据目录的位置 |
| Stores | `~/.local/share/openspec/stores/`（Windows 不同） | 多仓库 stores 背后的注册表与元数据 |
