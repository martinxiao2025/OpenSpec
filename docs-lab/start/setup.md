# 配置你的项目

> 把 OpenSpec 接入一个项目：运行 init，看看它写了什么，然后按需调整。

## 选择 OpenSpec 存放的位置

- **放在你的仓库里（默认）**：specs 和 changes 与它们所描述的代码放在一起，并随代码一起版本化。本页后面的内容都按这种方式展开。
- **放在 store 里**：一个独立的规划仓库，由使用它的多个仓库共享，适合多仓库场景，或干脆把规划完全放在代码仓库之外。[Stores（beta）](../multi-repo/stores.md)介绍了什么时候值得这么做，以及如何搭建。

## 初始化你的项目

装好 CLI 之后（见[安装](installation.md)），在项目根目录运行 init。在终端里：

```bash
cd <your-project>
openspec init
```

选择你在用的工具。在新项目里，skills 会安装到全局。运行 `openspec init --scope project` 可以把它们留在项目仓库里。

**对安装脚本的一处破坏性变更。** 在 2.0 里，`openspec init --tools claude` 会把 skill 文件写进一个新仓库。现在它默认把 skills 安装到本机。如果你的脚本是为队友或 CI 提交 skills 的，请改用 `openspec init --scope project --tools claude`。

skills 装在本机（默认方式）时，输出如下：

```
OpenSpec Setup Complete

Created: Claude Code
7 skills in ~/.agents/skills/ for every project on this machine
Config: openspec/config.yaml (schema: spec-driven)
```

skills 装在项目里时：

```
OpenSpec Setup Complete

Created: Claude Code
7 skills in .agents/skills/ (also in .claude/skills/)
Config: openspec/config.yaml (schema: spec-driven)
```

如果你的工具运行在 IDE 里，重启它，让它加载新的 skills。

重复运行 init 是安全的：

- skills 放在项目里时，已经配置过的工具会打印 `Refreshed`，而不是 `Created`。
- 再次运行 init 并选中新工具，会把这个工具加进来。
- `--tools` 参数可以跳过选择界面（见[CLI 参考](../reference/cli.md)）。

### 迁移已有的 `project.md`

init 不会把旧版的 `openspec/project.md` 复制到 `config.yaml`。它会保留该文件，并打印一段 AI 辅助的迁移请求。

在你的 AI 对话里：

```
Review openspec/project.md and migrate its useful content to openspec/config.yaml.
Keep context concise: include only project-wide facts needed during artifact creation, apply, and archive.
Move artifact-specific guidance into rules for the matching artifacts.
Move guidance for apply or archive into the matching operations entry.
Leave out generic, outdated, or verbose material. Do not delete project.md.
```
（上面这段提示词保持英文原文，直接粘贴即可。）

检查 `config.yaml`，确认没问题后再删除 `project.md`。

## init 安装了什么

每个项目都会在仓库根目录得到一个 `openspec/` 文件夹。skills 装到哪里，取决于你做的选择：

| | 装在本机 | 装在项目里 |
|---|---|---|
| Skills | 主目录下的 `~/.agents/skills/` | 项目里的 `.agents/skills/` |
| 给那些只读自己目录的工具的链接 | 例如 `~/.claude/skills/` | 例如 `.claude/skills/` |
| 需要提交的内容 | `openspec/` | `openspec/`、skills 以及各工具的条目 |

本节其余内容描述的是项目内安装。[为所有项目只安装一次 skills](#install-the-skills-once-for-every-project)讲的是全机器安装。

init 还会移除早期版本生成的命令文件，但你编辑过的会保留。在 1.0 之前配置的项目还留有更早的残留：`.claude/commands/openspec/` 这类文件夹，以及 `CLAUDE.md`、`AGENTS.md` 这类文件里的 OpenSpec 标记块。交互式 init 会在移除前询问。使用 `--force`、使用 `--tools`，或以非交互方式运行时，init 会直接移除它们而不询问，包括这些块里的任何编辑，所以请先备份。

### `openspec/` 文件夹

所有 OpenSpec 产物都放在这里，位于项目根目录。结构如下：

```
openspec/
├── config.yaml     项目的设置与给 AI 的上下文
├── specs/          你的 specs（目前为空）
└── changes/        进行中的 changes（目前为空）
    └── archive/    已完成的 change 归档到这里
```

`config.yaml` 的说明见[项目配置](../customize/project-config.md)。

<a id="the-workflow-files-skills"></a>
### 工作流文件（skills）

这些就是 OpenSpec 的工作流，也就是你干活时会用到的动作。下面是它们安装成 skills 后的样子，位于共享的 `.agents/skills/` 文件夹：

```
.agents/skills/
├── openspec/                      想问什么都行；它会挑合适的 skill
├── openspec-explore/              先把想法想透
├── openspec-propose/              提出一个 change
├── openspec-apply-change/         实施某个 change 里的任务
├── openspec-update-change/        修订某个 change 的计划
├── openspec-sync-specs/           把 change 里的规范更新同步进 specs/
├── openspec-archive-change/       把已完成的 change 移入归档
├── openspec-verify-change/        检查实现是否与计划一致（默认不包含）
├── openspec-bulk-archive-change/  一次归档多个 change（默认不包含）
```

这是默认集合加两个可选工作流，再加上 `openspec` 这个路由技能，它随每个 profile 一起安装。[Profiles](../customize/profiles.md)列出了全部十二个工作流。

无论你配置了多少工具，每个 skill 都只在这里写一份。不读取 `.agents/skills/` 的工具（Claude Code、Kiro 等）会在自己的文件夹里得到指向各 skill 的链接，例如 `.claude/skills/openspec-propose`。Windows 上的项目内安装使用 Git 能带到另一份检出的副本。[支持的工具](../reference/supported-tools.md#where-skills-go)展示了目录布局，以及哪些工具会得到链接。

每个工作流都是一个 **skill**：你提出需求时智能体会读取的指令，或者你按名字调用的指令（Claude Code 里是 `/openspec-apply-change`，Codex 里是 `$openspec-apply-change`）。[支持的工具](../reference/supported-tools.md#support-matrix)给出了各工具的写法。

OpenSpec 1.x 还会为每个工作流写一个命令文件（`/opsx:apply`）。OpenSpec 2.0 只安装 skills。变化细节见[升级到 2.0](../help/upgrade-to-2.md)。

#### 更改安装内容

交互式选择界面会改变工作流集合（见[Profiles](../customize/profiles.md)）。在终端里：

```bash
openspec config profile
```

在"Apply changes to this project now?"选择 yes，会立刻应用到当前项目。其他项目会在下次 `openspec update` 时生效。该设置是全局的，按机器生效。

#### Claude Code 显示不出工作流

Claude Code 从 `.claude/skills/openspec-*` 加载 OpenSpec skills，而这些链接指向 `.agents/skills/openspec-*`。如果它们缺失，刷新一下项目。在终端里：

```bash
openspec update
```

重启 Claude Code，然后在它的对话里运行 `/openspec-propose`。如果只是部分工作流缺失，[调整你的 profile](../customize/profiles.md#expanding-the-set-optional-workflows)。

<a id="install-the-skills-once-for-every-project"></a>
### 为所有项目只安装一次 skills

新项目直接使用本机上的 skills。以后要再加一个工具，运行：

```bash
openspec init --scope global --tools claude
```

运行 `openspec update` 可以按你的[工作流 profile](../customize/profiles.md)刷新 skills。如果你降级了 CLI，update 会安装该版本的指令。

<a id="move-an-existing-project-to-the-global-skills"></a>
#### 把已有项目迁移到全局 skills

1. 备份你对内置 skills 的任何编辑，并把你在内置 skill 文件夹里添加的文件移出去：update 会整目录替换这些文件夹。团队约定写进 `openspec/config.yaml` 的 `rules` 或 `context`，或者给自定义 skill 起一个自己的名字。
2. 在终端里运行 `openspec update`。选择 **Switch to global**，把 skills 装到本机并移除仓库里的副本。如果想把 skills 留在项目仓库里，在 **Keep in this project** 上按回车，并提交更新后的 `openspec/config.yaml`，OpenSpec 会在其中把该选择保存为 `skillsScope: project`，其他检出也会记住这个选择。之后仍可用 `openspec init --scope global` 切换。
3. 如果切换到了全局，把删除一并提交。队友拉取该提交后，各自在终端运行 `openspec update`，对"在本机配置 skills"的回答选 **Yes**，并选择自己的工具。在脚本里或由智能体执行时，他们改用 `openspec init --tools <ids>`。

如果是 GitHub 托管的 Copilot agent，请保留项目内 skills：它能读取已提交的文件，但读不到你的主目录。只跑 `openspec validate` 的 CI 任务不需要 skills。需要安装 skills 的任务，见 [OPENSPEC_SKILLS_SCOPE](../reference/configuration/environment-variables.md#openspec_skills_scope)。

配置完成。接下来由[快速上手](quickstart.md)带你完成第一个 change。
