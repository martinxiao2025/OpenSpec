# Worksets（beta）

> 在一个编辑器窗口里同时打开 store 和使用它的各个仓库，让你的智能体两边都看得见。

使用 store 时，智能体需要的上下文被拆到了不同文件夹：specs 和 changes 在 store 里，代码在各个仓库里。在一个仓库里启动的智能体只能读取和搜索那个仓库，别的都看不到，所以它只掌握了半张图。

Worksets 就是 OpenSpec 为此提供的工具。workset 是一份保存下来的、有名字的文件夹列表，你把它们一起打开。本页假定 store 已配置好并在你的机器上注册。[Stores（beta）](stores.md)说明了那部分。

## 工作原理

- **它是什么**：一份有名字的文件夹列表，只保存在你的机器上。不会往成员文件夹里写任何东西，也不会提交任何东西。
- **打开时做什么**：OpenSpec 根据列表生成一个 `.code-workspace` 文件，并在它上面启动你的编辑器。所有成员文件夹都在一个窗口里。
- **你能得到什么**：编辑器的搜索功能，以及你在这个窗口里运行的任何智能体，都能读到每个成员文件夹。智能体可以在同一个会话里搜索 store 的 specs 和仓库的代码。
- **它不改变什么**：命令使用哪个 `openspec/` 文件夹。那仍遵循[使用 store 时产物创建在哪里](stores.md#where-artifacts-get-created-when-using-stores)。

## 配置方法

1. **保存 workset**（每台机器一次）。把仓库和 store 列为成员，并指定打开它们的工具：

   ```bash
   # save a named list of folders you open together
   openspec workset create platform \
     --member ~/src/web-app \
     --member ~/openspec/team-plans \
     --tool code
   ```

   ```yaml
   Saved workset 'platform' (2 members) to your machine.
   Open it any time with: openspec workset open platform
   ```

2. **每次开始工作时打开它**：

   ```bash
   # open every member in one VS Code window
   openspec workset open platform
   ```

`openspec workset list` 显示你保存了什么，`openspec workset remove <name>` 删除一个 workset，而不动成员文件夹：

```yaml
platform  (opens in VS Code)
  web-app     /Users/you/src/web-app
  team-plans  /Users/you/openspec/team-plans
```

## 用法：一个 change，两个文件夹

假设 `add-login` 这个 change 在 `team-plans` store 里，它的代码在 `web-app` 里。打开 `platform` workset，让智能体实施这个 change。在同一个会话里，它可以：

- 读取 `team-plans/openspec/changes/add-login/` 以及旁边的 specs
- 编辑 `web-app/` 里的代码
- 在 `web-app` 内部运行 `openspec` 命令

没有 workset 的话，智能体只能看到它启动时所在的文件夹。

## 开箱即用的工具

- **VS Code**（`--tool code`）和 **Cursor**（`--tool cursor`）：内置支持。各自打开一个窗口，包含所有成员文件夹。
- **终端里的 Claude Code 和 Codex**：在流程重构期间暂时停用作为 workset 打开器。`--tool claude` 或 `--tool codex` 会报错停下，并提示你改用 VS Code 或 Cursor。
- **其他编辑器**：在 [CLI 设置（config.json）](../reference/configuration/config-json.md)的 `openers` 键下添加。
