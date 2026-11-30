# 升级到 2.1

> OpenSpec 2.1 支持为编码智能体安装全局 skills。有哪些变化，以及该怎么做。

**一句话说明：** OpenSpec 现在可以把 skills 安装到全局，让你机器上的每个项目共用同一套。升级只需更新 CLI，并在每个仓库里运行 `openspec update`。它会问一个问题，在你回答之前什么都不会变。

## 有什么变化

随着越来越多团队采用 Vercel 的 `skills` 安装器，它正成为跨编码工具安装 skills 的常见方式。OpenSpec 也采用了它，这样我们可以少花时间维护安装器代码，多花时间改进 skills 本身。

改用 Vercel 的安装器后，OpenSpec 原生支持**全局 skills 安装**。你的编码智能体可以跨项目使用同一套 OpenSpec skills。

## 你会看到什么

下次在自带 OpenSpec skills 的仓库里运行 `openspec update` 时，你会看到这个选择：

```text
Where should OpenSpec keep this project’s skills?

❯ Keep in this project   Keep the skills in this repo.
  Switch to global       Install the skills globally, for every project on this machine.
```

在你做出选择之前，什么都不会变。在 CI 里或由智能体执行时不会提问：update 会就地刷新 skills。

## 保留在项目里（Keep in this project）

按回车。skills 留在你的仓库里。

1. 提交 `openspec/config.yaml`。它记录你的选择，这样队友就不会被询问。

如果 GitHub 托管的 Copilot agent 要从仓库里读 skills，就选这个。以后可以用 `openspec init --scope global` 切换。

## 切换到全局（Switch to global）

多数团队我们推荐这个。skills 会安装到你机器上的全局位置，仓库里的副本会被删除。

1. 提交被删除的文件。
2. 每位队友拉取后运行 `openspec update`，当它提议在本机配置 skills 时回答 **Yes**。

在脚本里，用 `openspec init --tools <ids>` 替代第 2 步。在切换某个仓库之前，先把所有人的 CLI 升级好：更早的版本只认识项目内 skills。

## 如果你的脚本负责配置仓库

在 2.0 里，新仓库执行 `openspec init --tools claude` 会把 skills 写进那个仓库。现在它改为全局安装。要把 skills 留在项目仓库里，加上 `--scope project`：

```bash
openspec init --scope project --tools claude
```

## 更新之前

- **编辑过内置 skill？** update 会替换内置 skill 文件夹。先保存你的编辑，以及你在其中添加的任何文件。`openspec update --dry-run` 会展示将要发生的改动。
- **已经跑过 `npx skills add`？** 保留那次安装，然后运行 `openspec update`。

从 1.x 过来？[升级到 2.0](upgrade-to-2.md)讲了剩下的部分。
