# Profiles（工作流配置）

> 选择安装哪些工作流。

profile 是你对"本机安装哪些 OpenSpec 工作流"（即 AI 工具里的 [skills](../start/setup.md#the-workflow-files-skills)）的偏好。默认 profile 是 `core`。增删工作流后，你的选择会保存为 `custom` profile。

## 核心集合

`core` profile 安装六个工作流，覆盖从想法到归档的整个循环：

| 工作流 | 用途 |
|---|---|
| [`explore`](../reference/skills.md#openspec-explore) | 在想法变成 change 提案之前先把它想透 |
| [`propose`](../reference/skills.md#openspec-propose) | 创建 change 提案，并一步生成它的全部规划产物 |
| [`apply`](../reference/skills.md#openspec-apply-change) | 实施 change 提案里的任务 |
| [`update`](../reference/skills.md#openspec-update-change) | 修订 change 提案已有的规划产物 |
| [`sync`](../reference/skills.md#openspec-sync-specs) | 把提案的规范更新合并进 `specs/`，但不归档 |
| [`archive`](../reference/skills.md#openspec-archive-change) | 把已完成的 change 提案移入归档 |

每一项都链接到它的完整约定：参数、创建什么、以及如何响应。

每个 profile 还会得到 [`openspec`](../reference/skills.md#openspec) skill，也就是你什么都能问的路由技能。它不是你挑选的工作流，所以不在列表和选择器里。只要 profile 里至少有一个工作流，它就会安装。

<a id="expanding-the-set-optional-workflows"></a>
## 扩展集合：可选工作流

核心集合之外还有六个工作流。其中三个（`new`、`continue`、`ff`）逐个产物地创建 change 提案，而不像 `propose` 那样一次到位。

| 工作流 | 用途 |
|---|---|
| [`new`](../reference/skills.md#openspec-new-change) | 以空脚手架的形式起一个 change 提案 |
| [`continue`](../reference/skills.md#openspec-continue-change) | 在提案里逐个创建下一个规划产物 |
| [`ff`](../reference/skills.md#openspec-ff-change) | 一次创建提案以及实施所需的全部规划产物 |
| [`verify`](../reference/skills.md#openspec-verify-change) | 检查实现是否与提案的产物一致 |
| [`bulk-archive`](../reference/skills.md#openspec-bulk-archive-change) | 一次归档多个 change 提案 |
| [`onboard`](../reference/skills.md#openspec-onboard) | 完整做一个真实的 change 提案，借此学会工作流 |

要改变集合，运行交互式选择器：

```bash
openspec config profile
```

选择器把十二个工作流都列成复选框，已安装的处于勾选状态。只要选择结果不是恰好那六个核心工作流，就会保存为 `custom` profile，所以你也可以取消勾选不用的核心工作流。

## 交付方式（2.0 中已弃用）

OpenSpec 2.0 只安装 skills，因此 `delivery` 设置已不再改变任何东西。已有的值会保留。`openspec config set delivery <value>` 仍会保存该值，并打印一条说明表示它不生效。

在 1.x 里，delivery 用于在 skills、commands 或两者之间做选择。[升级到 2.0](../help/upgrade-to-2.md)介绍了命令文件的去向。

## 切换 profile

切换分两步：先在本机更改 profile，再更新每个项目使其生效。

1. 更改 profile：

   ```bash
   openspec config profile        # 交互式
   openspec config profile core   # 重置为核心六个
   ```

2. 在你工作的每个项目里运行更新：

   ```bash
   openspec update
   ```

当你的当前目录是一个已有的 OpenSpec 项目时，交互流程会提供替你在那里执行第 2 步。
