# 故障排查

针对具体问题给出具体修法。每条先点名症状，用一句话解释可能原因，然后给出修法。这里没有你的问题，[FAQ](faq.md)可能有用，[Discord](https://discord.gg/YctCnvvshC)则一定有用。

## 安装与设置

### `openspec: command not found`

CLI 没安装，或你的 shell 找不到它。全局安装并检查：

```bash
npm install -g @fission-ai/openspec@latest
openspec --version
```

若已安装但仍找不到，你全局 npm bin 目录多半不在 `PATH` 上。运行 `npm prefix -g` 看全局包住在哪：macOS 与 Linux 上二进制在该目录的 `bin/` 里，Windows 上则直接在其中。确认那个路径在你的 `PATH` 上。（`npm bin -g` 在 npm 9 中被移除。）

若你用的是 [AI 辅助安装](installation.md#install-with-your-ai-assistant)，这就是预期的交接点：那条提示词让助手把 `PATH` 改动展示给你，而不是自己去改你的 shell 启动文件。

### 「Requires Node.js 22.20.0 or higher」

OpenSpec 运行在 Node 22.20.0+ 上（Node 20 于 2026 年 4 月到达生命周期终点，不再支持）。检查你的版本，需要就升级：

```bash
node --version
```

若你用 bun 安装 OpenSpec，注意 OpenSpec 仍*运行*在 Node 上，所以无论如何你 `PATH` 上都需要 Node 22.20.0+。见[安装](installation.md)。

若你无法升级 Node，安装[独立二进制](installation.md)，它无需 Node 即可运行。Homebrew 是另一个选项：它仍让 OpenSpec 跑在 Node 上，但会作为依赖替你安装并管理一个当前版 Node.js。

### `openspec init` 没有配置我的 AI 工具

init 会问要设置哪些工具。若你跳过了自己的工具，或想再加一个，直接再跑一次，或用非交互形式：

```bash
openspec init --tools claude,cursor
```

工具 ID 的完整清单见[支持的工具](supported-tools.md)。`--tools all` 表示全部，`--tools none` 跳过工具设置。

<a id="commands-dont-show-up"></a>
## 命令不出现

若 `/opsx:propose`（或你工具的等价写法）不出现、或什么都不做，就沿这份清单往下排查。它们按「检查最快优先」排序。

1. **你可能在错的地方。** 斜杠命令进 AI 助手对话，不是终端。若你把 `/opsx:propose` 敲进了 shell，就是这个问题。见[命令如何工作](how-commands-work.md)。

2. **重新生成文件。** 在项目根：

   ```bash
   openspec update
   ```

   这会为你配置过的每个工具重写 skill 与命令文件。

   指令文件来自*已安装*的 CLI，所以过时的 CLI 会报告一切最新，却从不写出更新的工作流。`openspec update` 现在会检查这一点并提出升级 —— 看到就接受。

3. **重启你的助手。** 多数工具在启动时扫描 skills 与 commands。新开一个窗口往往就够了。

4. **确认文件存在。** 对 Claude Code，检查 `.claude/skills/` 是否含 `openspec-*` 文件夹。其他工具用自己的目录，都列在[支持的工具](supported-tools.md)。

5. **检查你是否初始化了这个项目。** skills 是按项目写的。若你克隆了仓库或换了文件夹，在那里运行 `openspec init`（或 `openspec update`）。

6. **确认你的工具支持命令文件。** Codex、CodeArts、ForgeCode、Hermes、Kimi Code、Mistral Vibe、Zed Agent 以及共享 `.agents` 目标不会得到生成的 `opsx-*` 命令文件；它们改用基于 skill 的调用，所以对它们 `/opsx` 永远不会自动补全。Codex 里输入 `$openspec-propose`，Kimi Code 里输入 `/skill:openspec-propose`，其余输入 `/openspec-propose`。共享 `.agents` 目标是厂商中立的，所以 `/openspec-propose` 是常见写法而非保证 —— 若你的助手不响应它，查它自己的文档了解如何调用 skill。Amazon Q 确实会得到命令文件，但加载进它的提示库而非斜杠菜单 —— 那边输入 `@opsx-propose`，不是 `/opsx`。每个工具的形式列在[如何调用](supported-tools.md#how-to-invoke)。

## 与 change 打交道

### 「Change not found」

命令无法判断你指的是哪个 change。显式点名，或查看存在什么：

```bash
openspec list                    # 查看进行中的 change
/opsx:apply add-dark-mode        # 在对话里点名 change
```

也确认你在正确的项目目录。

### 「No artifacts ready」

每个产物要么已创建，要么在等依赖而阻塞。看是什么在阻塞：

```bash
openspec status --change <name>
```

然后先创建缺失的依赖。记住顺序：proposal 解锁 specs 与 design；specs 与 design 一起解锁 tasks。

### `openspec validate` 报告警告或错误

校验检查你的 specs 与 changes 的结构问题。读那条消息：它点出文件与问题。

```bash
openspec validate <name>           # 校验单项
openspec validate --all            # 校验全部
openspec validate --all --strict   # 更严检查，适合 CI
openspec validate --archived       # 已归档 change 有未勾任务则失败
```

常见原因是缺少必需章节（如一份没有场景的 spec）或增量标题格式错误。修文件再重跑。[CLI 参考](cli.md#openspec-validate)记录了输出格式。

有一条消息值得单独说明：

```text
MODIFIED "<requirement>" omits scenario(s) the current spec still has: "<scenario>"
```

一条 `MODIFIED` 需求会整块替换原需求，所以它必须带上幸存于此变更的每个场景，而不只是你编辑过的那些。把被点名的场景从 `openspec/specs/<capability-path>/spec.md` 复制回增量里，保留路径中的任何领域目录。这常常出现在别人的 change 给同一需求加过场景之后的老 change 上 —— 无论如何 archive 都会拒绝那个 change，而现在校验会在你实施之前就告诉你。

### AI 创建了不完整或错误的产物

AI 上下文不够。几个杠杆有用：

- 在 `openspec/config.yaml` 里加项目上下文，让你的技术栈与约定注入每个请求。见[定制](customization.md#project-configuration)。
- 加逐产物的 `rules:`，用于只对比如 specs 适用的指引。
- 提案时给出更详细的描述。
- 用 expanded 的 `/opsx:continue` 逐个创建产物并逐个评审，而不是让 `/opsx:ff` 一次全做。

### Archive 完成不了，或警告任务未完成

Archive 不会因未完成任务而*阻塞*，但会警告你，因为归档通常意味着工作完成。若任务是有意留下的（你在归档一个部分 change），继续即可。否则先完成任务。若你还没同步，archive 也会提出把增量 specs 并入主 specs；除非有理由，答 yes。

### 「User force closed the prompt with 0 null」

某个东西运行了 `openspec archive`，而那里没有任何东西能回答提问 —— 一个 AI agent 从工具里调用它、一个 CI 任务，或任何 stdin 关闭的 shell。Archive 最多会问三次确认，过去遇到无法回答的确认就会以那条原始消息失败。

传 `--yes` 提前回答：

```bash
openspec archive <change-name> --yes
```

保留你原本就传的参数 —— `--skip-specs` 与 `--no-validate` 改变 archive 的行为，所以裸用 `--yes` 重跑并不等于同一条命令。当前版本会替你点名该传的参数，并打印一行可粘贴的 `Fix:`。若你本意是从列表里挑，显式传入 change 名称：选择器同样需要一个答案。

若你反而是在把 archive 的输出重定向到文件或被工具捕获，并且*确实*管道输入了答案（`printf 'y\n' | openspec archive …`），旧版本在绘制提示时会把终端转义码写进捕获内容 —— 在某些环境里足以把文件撑得很大。当前版本在 stdout 不是终端时把确认提示按纯文本读取，而无参数的 `openspec archive`（否则会绘制交互式 change 选择器）会请你直接传入 change 名称，而不是把菜单渲染进捕获内容。无论哪种，重定向与 agent 运行都保持干净；传 `--yes`（带 change 名称）则完全跳过提示。

## 配置

### 我的 `config.yaml` 没被应用

三个常见嫌疑：

1. **文件名错了。** 必须是 `openspec/config.yaml`，不是 `.yml`。
2. **YAML 无效。** 用任何 YAML 校验器过一遍；CLI 也会带行号报告语法错误。
3. **你以要重启。** 不需要。配置改动立即生效。

### 「Unknown artifact ID in rules: X」

`rules:` 下的某个键与你的 schema 里任何产物都不匹配。对默认 `spec-driven` schema，有效 ID 是 `proposal`、`specs`、`design`、`tasks`。查看任何 schema 的 ID：

```bash
openspec schemas --json
```

### 「Context too large」

`context:` 字段上限 50KB，这是有意的，因为它被注入每个请求。把它摘要化，或链接到更长的文档而不是粘贴。精简的上下文也会产出更好、更快的结果。

### 「Schema not found」

你引用的 schema 名称不存在。列出可用的并检查拼写：

```bash
openspec schemas                    # 列出可用 schema
openspec schema which <name>        # 看某个 schema 从哪解析
openspec schema init <name>         # 创建一个自定义的
```

见[定制](customization.md#custom-schemas)。

## 从旧工作流迁移

### 「Legacy files detected in non-interactive mode」

你在 CI 或非交互 shell 里，OpenSpec 找到了要清理的旧文件却无法提示你。自动批准：

```bash
openspec init --force
```

对 Codex，OpenSpec 可能在 `$CODEX_HOME/prompts` 或 `~/.codex/prompts` 里发现旧的管理提示文件。该清理仅限于 OpenSpec 列入允许清单的旧 Codex 提示文件名，且非交互式 `openspec init` 只删除那些「其替代的 `.agents/skills/openspec-*` skill 已存在」的文件。非交互式 `openspec update` 完全不碰旧物清理，除非你传 `--force`。

### 迁移后命令没出现

重启你的 IDE。skills 在启动时被检测。若仍不出现，运行 `openspec update` 并检查[支持的工具](supported-tools.md)里的文件位置。

### 我的旧 `project.md` 没被迁移

这是有意的。OpenSpec 从不自动删除 `project.md`，因为它可能装着你写的上下文。把有用的部分移进 `config.yaml` 的 `context:` 一节，然后自己删掉它。[迁移指南](migration-guide.md#migrating-projectmd-to-configyaml)走了一遍，包括一段可以交给 AI 去提炼的提示词。

## 还是卡住？

- **Discord：** [discord.gg/YctCnvvshC](https://discord.gg/YctCnvvshC)
- **GitHub Issues：** [github.com/Fission-AI/OpenSpec/issues](https://github.com/Fission-AI/OpenSpec/issues)
- **从终端：** `openspec feedback "what went wrong"` 会替你开一个 issue。

报告问题时附上你的 OpenSpec 版本（`openspec --version`）、Node 版本（`node --version`）、你的 AI 工具，以及确切命令与输出。这会让帮助快很多。
