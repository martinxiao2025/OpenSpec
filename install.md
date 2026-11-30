# openspec

> OpenSpec 在代码写出来之前，先给你和你的编码 agent 一份共享、可评审的计划。本文件负责安装它的 CLI 并设置你的项目。

请你安装 OpenSpec 并设置我的项目。按下面的步骤依次执行，某一步说停下就停下。

目标：全局安装 OpenSpec CLI，并初始化用户的项目。

完成条件：

- `openspec --version` 打印出版本号
- 用户确认的那个项目里，已有由 `openspec init` 创建或刷新的 `openspec/` 文件夹
- 已告知用户在他们的 AI 编码工具里调用 OpenSpec 的确切写法

待办：

- [ ] 经用户确认后安装独立版 CLI（npm 仅作兜底）
- [ ] 确认 `openspec` 在 PATH 上
- [ ] 确认要设置哪个文件夹，然后在其中运行 `openspec init --tools <ids>`
- [ ] 报告 init 实际创建了什么，以及如何调用

## 1. 安装

先运行 `openspec --version`。若已打印版本，说明 CLI 已安装：照此说明，运行 `openspec version --check`（能判断安装方式时它会打印对应的更新命令；否则按原安装方式更新，例如 `brew upgrade openspec`），提出可代为运行该命令，然后跳到第 3 步。若它是用 npm 或其他包管理器安装的，提一次 `openspec install` 可切换到独立安装。只提一次：用户可能是有意选 npm，所以除非他们要求，不要重复也不要切换。绝不要自行把安装换到另一种方式；那会让两份副本在 PATH 上相争。

安装独立版 OpenSpec 二进制（Alpine Linux 上先 `apk add libstdc++ libgcc`）。展示对应用户操作系统的命令，只有在用户确认后才运行，然后跳到第 3 步：

```bash
# macOS / Linux
curl -fsSL https://openspec.dev/cli/install.sh | sh
```

```powershell
# Windows (PowerShell)
irm https://openspec.dev/cli/install.ps1 | iex
```

若用户更愿意用包管理器，或安装器失败，继续第 2 步。

## 2. 包管理器（仅当第 1 步没装上时）

运行 `node --version`。用包管理器安装需要 Node.js 22.20.0 或更高。若 Node 缺失或更旧，不要自行安装 Node、切换版本或重配用户的版本管理器；停下来并给出他们的下一步：https://nodejs.org，或若他们用 nvm 这类版本管理器，给出切到更新版本的那条命令。

用 PATH 上已有的包管理器，优先 npm：

```bash
npm install -g @fission-ai/openspec@latest
pnpm add -g @fission-ai/openspec@latest
bun add --global @fission-ai/openspec@latest
yarn global add @fission-ai/openspec@latest   # 仅 Yarn 1.x
```

不要依据本项目的 lockfile 来决定：全局安装与本仓库自身依赖怎么装毫无关系。这四个都没有时，停下来并说明；不要即兴发明一种安装方式。（在 Nix 上，把用户指向 https://openspec.dev/docs/installation 的 Nix 一节。）

运行前先展示确切命令并取得确认；这是在项目之外安装软件，用户可能希望由另一个包管理器拥有它。

若安装需要 sudo 或管理员权限、因权限错误失败，或报告其全局 bin 目录缺失或未配置，停下来再问一次。绝不编辑 shell 启动文件（.bashrc、.zshrc、.profile、fish、PowerShell profile），也绝不运行会编辑它们的 setup 命令；展示该改动，让用户自己改。

## 3. PATH

运行 `openspec --version`。若命令未找到，可能只是当前这个 shell 里缺：说明它装到了哪里（独立安装器会打印文件夹，默认 `~/.local/bin`；包管理器有自己的全局 bin 文件夹）以及如何按用户的 shell 和操作系统把该文件夹加入 PATH，然后停下等他们确认。Windows 上独立安装器会自行把文件夹加到用户 PATH；新开终端即可生效。若打印的版本比安装刚报告的更旧，说明 PATH 上有一份更早的副本遮蔽了它；报告两个版本，不要继续。若用户使用版本管理器，说明这一点，而不是绕过它去编辑 PATH：用 nvm 或 fnm 时 CLI 绑定在安装时活跃的 Node 版本上，用 asdf 或 volta 时可能需要重新生成 shim。

## 4. 初始化

判断 `openspec/` 该放在哪，并以最佳猜测开场而非开放式提问：用户正在工作的项目根几乎总是对的。说出你选的文件夹并让他们纠正，例如「你在 ~/code/acme-api，所以我把 OpenSpec 设在那里」。优先版本控制根而非当前目录；在 monorepo 里说明你选了哪个包以及为什么。要定位当前之外的其他文件夹就传参：`openspec init <path> --tools <ids>`。

init 会在你指定的任何位置创建 `openspec/`，选错时它不会警告。若该文件夹是主目录、临时目录，或根本不含项目，停下来问项目在哪。

然后判断用户使用哪些 AI 编码工具，同样以推断开场而非开放式提问：你多半正运行在其中一个里，点名它并问他们还用什么，同时建议几个常见选项（Claude Code、Cursor、Copilot、Codex）。说明新项目默认使用机器级 skills：每个选中的工具都能跨项目读取它们，一次 `openspec update` 即可刷新。若团队想通过 Git 共享这些 skills，用 `--scope project`，并在每个提交它们的 repo 里运行 `openspec update`。把每个工具映射到 `openspec init --help` 里的 id（Copilot 是 `github-copilot`，Zoo Code 是 `roocode`）。`--tools` 接受逗号分隔列表，所以把它们都列上。

`openspec init --tools <ids>` 会自动删除旧版 OpenSpec 遗留物，且不询问，包括主目录里的 `opsx-*.md` 提示词文件（Codex 把它们放在 `~/.codex/prompts`）。运行前先找这些：`.../commands/openspec/` 文件夹、CLAUDE.md 或 AGENTS.md 等文件里的 OpenSpec 标记块，以及主目录里的 `opsx-*.md` 提示词。把找到的都列出来，明确说明 init 会删除它们，等一句确认；什么都没找到就说明这一点，不必询问直接继续。已存在的 `openspec/` 文件夹不是问题：init 会刷新它，且不动 specs 与 changes。

然后运行：`openspec init --tools <ids>`；不是当前文件夹时加上路径。

## 5. 汇报

不要假设应该有什么，而是转述 init 实际打印的内容：创建了多少 skill、在哪里、配置文件那一行、任何「Setup required」提示，以及需要重启或重新加载什么。OpenSpec 只安装 skills，所以零个命令文件是预期结果，不是失败。

最后告诉用户在其工具里如何调用 OpenSpec，用 init 打印的「Getting started」那一行：skills 按名称调用（多数工具是 `/openspec-propose`，Codex 是 `$openspec-propose`，Kimi Code 是 `/skill:openspec-propose`），用户也可以直接用自然语言提要求。

立即执行：完成上面的待办清单，以达到：OpenSpec CLI 已安装、本项目已初始化、且已确切告知用户如何在他们的 AI 编码工具里调用 OpenSpec。

给 agent 的更多上下文：https://openspec.dev/llms.txt
