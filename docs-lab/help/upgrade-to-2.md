# 升级到 2.0

> OpenSpec 2.0 有哪些变化，以及如何把一个项目迁移过来。

已经在 2.0？你需要的是那篇更简短的通知：[升级到 2.1](upgrade-to-2-1.md)。

从 1.x 升级，先更新 CLI，然后在每个项目里运行 `openspec update`。OpenSpec 会刷新内置 skills，并移除旧的生成命令。你编辑过的命令文件会保留。

> [!WARNING]
> `update` 会整目录替换 `.agents/skills/` 里的每个内置 skill 文件夹，不留备份。你在其中做过的编辑、以及你添加进该文件夹的任何文件，都会被静默删除。请先保存：[你自定义过的 skills](#skills-you-customized)。`openspec update --dry-run` 会展示将要发生的改动。

## 有什么变化

| | 1.x | 2.0 |
|---|---|---|
| skills 存放位置 | 每个工具自己的文件夹里各一份 | `.agents/skills/` 里一份，需要时给各工具建链接 |
| 命令文件（`/opsx:propose`） | 与 skills 一起安装 | 已移除。改用 skills，它们做同样的事 |
| `delivery` 设置 | skills、commands 或两者 | 已弃用：一切都是 skills |
| Amazon Q Developer | 提示词文件和 skills | 已弃用：它无法加载 skills。`update` 会移除它的 OpenSpec 文件；请改用 Kiro |

[支持的工具](../reference/supported-tools.md#where-skills-go)展示了新的目录布局，以及哪些工具会得到链接。

## 升级一个项目

先把你的工作提交，方便回退。这个提交也是你在 `.agents/skills/` 里某个 skill 内所做编辑的唯一副本。`git stash` 保存不了这次升级本身，因为 git 无法 stash 一个变成了链接的文件夹。

**1. 更新 CLI**，按你当初的安装方式（见[更新](../start/installation.md#updating)）。

**2. 在每个项目里运行 update。** 在终端里：

```bash
openspec update
```

在终端里它会问 skills 要放在哪里。[升级到 2.1](upgrade-to-2-1.md)讲了两种答案。

**3. 提交结果。**

再次运行 `update` 不会改变任何东西。

## update 做了什么

- **项目内 skills**：安装器写入 `.agents/skills/`，并把每个 skill 放到所选工具能读取的位置。Windows 上使用副本。
- **旧的 skill 副本**：早期版本写进各工具文件夹的副本会被移除。
- **命令文件**：早期版本生成的命令文件会被移除。
- **你编辑过的旧命令**：update 会保留它们并列出供你复核。
- **OpenSpec 自己安装的 skills**：原地刷新，和每次 1.x 更新一样。其中的编辑会被替换。
- **链接**：绝不会沿着链接跑到项目之外。
- **项目之外**：`update` 只会改动你的全局配置、OpenSpec 在你机器上维护的项目列表，以及 `~/.codex/prompts/` 里的旧 OpenSpec 提示词。从 2.1 起，如果你装过全局 skills，它也会刷新它们。只有在 `--force` 或你确认之后，它才会删除那些提示词。

## 旧命令与对应的 skills

每个 1.x 命令都有一个指令相同的 skill：

| 1.x 命令 | 2.0 skill |
|---|---|
| `/opsx:propose` | `openspec-propose` |
| `/opsx:explore` | `openspec-explore` |
| `/opsx:apply` | `openspec-apply-change` |
| `/opsx:update` | `openspec-update-change` |
| `/opsx:sync` | `openspec-sync-specs` |
| `/opsx:archive` | `openspec-archive-change` |
| `/opsx:new` | `openspec-new-change` |
| `/opsx:continue` | `openspec-continue-change` |
| `/opsx:ff` | `openspec-ff-change` |
| `/opsx:verify` | `openspec-verify-change` |
| `/opsx:bulk-archive` | `openspec-bulk-archive-change` |
| `/opsx:onboard` | `openspec-onboard` |

你也可以直接提需求（"提出一个添加深色模式的 change"）。要按名字调用 skill，在 Claude Code 和大多数其他工具里输入 `/openspec-propose`，在 Codex 里输入 `$openspec-propose`。[支持的工具](../reference/supported-tools.md#support-matrix)列出了各工具的写法。

## 你编辑过的命令文件

`update` 只移除与 OpenSpec 生成内容一致的命令文件。你改过的会保留并列出：

```
Kept 1 command file that does not match what OpenSpec generated (likely edited):
  .claude/commands/opsx/apply.md
Move anything worth keeping into the skill, then delete by hand.
```

你的工具可能仍会把保留下来的文件显示为命令。把需要的内容迁移走后，手动删除它。

在 1.0 之前配置的项目还有更早的文件，例如 `.claude/commands/openspec/`。当它们与更早的发布版本相比没有改动时，`update` 会直接移除而不询问。否则会先询问，非交互运行则不动它们。使用 `--force` 时，不管改没改都会直接移除，所以请先备份。

<a id="skills-you-customized"></a>
## 你自定义过的 skills

更新前，先保存对内置 skills 的编辑，以及你在内置 skill 文件夹里添加的任何文件。OpenSpec 会用你 CLI 版本对应的指令替换这些文件夹。

想让自定义内容跨更新保留，就放到 `update` 不会写入的地方：

- **项目指令**：`openspec/config.yaml` 里的 `context` 和 `rules` 能把你的要求交给智能体，而不必编辑 skill（见[项目配置](../customize/project-config.md)）。
- **你自己的 skill**：与任何内置 skill 都不同名的 skill，例如 `.agents/skills/team-propose/`。`update` 永远不碰它。

## 为提交链接配置 Windows

链接会像其他文件一样被提交。Windows 上的队友需要两项设置，才能把它们检出为链接：

**1. 在 git 里开启链接。** 在终端里：

```bash
git config --global core.symlinks true
```

或者用 `git clone -c core.symlinks=true <url>` 克隆。

**2. 在 Windows 设置里开启"开发人员模式"**，这样才能创建链接。

没有这两项设置，每个链接检出后都是一个很小的文本文件。`openspec update` 会用一个普通的 skill 副本替换它。

## 链接一个 OpenSpec 未支持的工具

大多数工具直接读取 `.agents/skills/`。如果你的工具只读自己的文件夹，[链接另一个工具](../reference/supported-tools.md#link-another-tool)给出了把它指向共享副本的那一条命令。

## 版本混用的团队

在把某个仓库切换到全局 skills 之前，先升级团队所有成员的 CLI。更早的 CLI 只认识项目内 skills。如果队友用不同版本操作同一套已安装 skills，每次 update 都会恢复成各自 CLI 版本对应的指令。

## 你已经全局安装过的 skills

**用 `npx skills add` 安装过官方 skills？** 保留那次安装，直接运行 `openspec update`。它会按你的 profile 刷新内置工作流。

**手工配置过全局 skills？** 先保存所有编辑，并把自定义 skills 改成自己的名字。切换前，移除你从仓库指向主目录的任何链接。用 `openspec init --scope global --tools <id>` 配置该工具支持的路径。

## 继续留在 1.x

你不必马上升级。1.x 照原样继续可用。按你安装的方式把它固定住。

npm 安装，在终端里：

```npm
npm install -g @fission-ai/openspec@1
```

独立安装的话，指定发布版本（见[安装选项](../start/installation.md#install-options)）：

```bash
curl -fsSL https://openspec.dev/cli/install.sh | OPENSPEC_VERSION=v1.17.0 sh
```

Windows（PowerShell）：

```powershell
$env:OPENSPEC_VERSION = 'v1.17.0'
irm https://openspec.dev/cli/install.ps1 | iex
```

当 `openspec update` 提议升级 CLI 时，拒绝即可。想彻底不再提示，设置 `OPENSPEC_NO_UPDATE_CHECK=1`。
