# 安装

> 在你的机器上安装 `openspec` CLI，更新它，以及卸载它。


<a id="install"></a>
## 安装

在 macOS 或 Linux 的终端里：

```bash
curl -fsSL https://openspec.dev/cli/install.sh | sh
```

在 Windows 的 PowerShell 里：

```powershell
irm https://openspec.dev/cli/install.ps1 | iex
```

如果安装脚本打印了 `export PATH=...` 这样一行，就运行它。然后[检查是否安装成功](#check-it-worked)。

## 用 AI 助手安装

把下面这段粘贴到你的 AI 对话里：

```text
Fetch https://raw.githubusercontent.com/Fission-AI/OpenSpec/main/install.md and follow it.
```

或者在终端里，把它管道给一个 CLI 智能体（以 Claude Code 为例）：

```bash
curl -fsSL https://raw.githubusercontent.com/Fission-AI/OpenSpec/main/install.md | claude
```

这会拉取[仓库根目录的 install.md](https://github.com/Fission-AI/OpenSpec/blob/main/install.md)，那是一份写给任何能运行 shell 命令的智能体的提示词（少数 IDE 集成做不到）。你的助手应该会：

1. 如果本机已有 CLI，就跳过安装，并按它原来的安装方式提议更新。如果是 npm 或 Homebrew 安装的，只需提一句 `openspec install` 可以切换到独立安装，不必强推。否则，把上面的安装命令展示给你，等你确认后再运行。
2. 只有在你要求、或安装脚本失败时才改用 npm，并且当你的 Node 低于 22.20.0 时停下来。
3. 验证 `openspec` 已在 PATH 中。
4. 说出它认为你要操作的那个文件夹，建议使用你正在对话的 AI 工具，并询问你还用哪些工具，然后在那个目录运行 `openspec init`（即[项目配置](setup.md)这一步）。
5. 汇报 init 创建了什么，以及在你的工具里调用 OpenSpec 的确切写法。

它会在任何需要特权的操作之前停下，也绝不会修改你的 shell 启动文件。上面的[安装命令](#install)和下面的[包管理器](#package-managers)才是事实来源，提示词只是替你把它们运行一遍。

这种安装方式是新的，效果可能因所用模型而异。只有在你愿意纠正 AI 的错误时才使用。否则建议按下面的标准方式操作。

<a id="package-managers"></a>
## 包管理器

这些方式把 OpenSpec 作为 Node.js 包安装，因此需要 Node.js 22.20.0 或更新（Homebrew 和 Nix 自带依赖）。在终端里：

```bash
node --version
```

如果输出 `v22.20.0` 或更高，就用 npm 安装：

```npm
npm install -g @fission-ai/openspec@latest
```

如果不是，就从 [nodejs.org](https://nodejs.org) 或通过你的版本管理器（nvm、fnm、asdf、volta）安装更新的 Node，或者改用[独立安装](#install)。

### Homebrew

Homebrew 会在 macOS 或 Linux 上安装 OpenSpec 及其 Node.js 依赖。在终端里：

```bash
brew install openspec
```

该 formula 发布在 [homebrew-core](https://formulae.brew.sh/formula/openspec)，因此无需添加 tap。

### Yarn

`yarn global add` 只适用于 Yarn Classic（1.x）。现代 Yarn 已移除全局安装，所以请改用 npm、pnpm 或 bun。全局 CLI 不必与项目的包管理器保持一致。

### Bun

Bun 可以安装 OpenSpec，但不会运行它，所以你机器上仍然需要 Node（见[包管理器](#package-managers)）。没有 Node 的话，每条命令都会以 `env: node: No such file or directory` 失败。Bun 对[每个 Node CLI](https://bun.com/docs/pm/bunx#shebangs)都是这样处理的。

### Deno

Deno 从 npm 安装 CLI，需要显式的权限参数。在终端里：

```bash
deno install --global \
  --allow-read --allow-write --allow-env --allow-sys=cpus,homedir --allow-net=edge.openspec.dev \
  npm:@fission-ai/openspec@latest
```

有些命令会启动另一个程序：[`openspec config edit`](../reference/cli.md) 会打开你的编辑器。Deno 每次运行都会用权限提示打断它们。要让它不再询问，就在安装命令里加上限定范围的 `--allow-run=<program>`。

> [!NOTE]
> 如果 Deno 无法解析 `@latest`，改用固定的版本范围：`npm:@fission-ai/openspec@^1.7.0`。

### Nix

OpenSpec 仓库自带一个 Nix flake。把它安装到你的 profile：

```bash
nix profile install github:Fission-AI/OpenSpec
```

或者先不安装，直接一次性运行：

```bash
nix run github:Fission-AI/OpenSpec -- --version
```

这样不会在你的 PATH 上留下任何东西，所以之后也无需检查安装。

如果想把 OpenSpec 放进项目的开发环境（dev shell），把该 flake 加为输入并使用它的默认包；[flake.nix](https://github.com/Fission-AI/OpenSpec/blob/main/flake.nix) 列出了各输出。

Nix 包会在标准位置（`share/bash-completion/completions`、`share/fish/vendor_completions.d`、`share/zsh/site-functions`）附带 Bash、Fish 和 Zsh 的补全脚本，随包一起加载，因此不需要运行 `openspec completion install`。

<a id="check-it-worked"></a>
## 检查是否安装成功

无论用哪种方式，在终端里：

```bash
openspec --version
```

如果打印出版本号，说明 CLI 已在 PATH 中。每台机器只需安装一次。

接下来，[配置你的项目](setup.md)。如果你的助手已经跑过 init，那一页会展示它写了什么，以及如何调整。

<a id="install-options"></a>
## 安装选项

要指定版本或安装目录，在 `sh` 前设置变量：

```bash
curl -fsSL https://openspec.dev/cli/install.sh | OPENSPEC_VERSION=v1.15.0 sh
```

- **`OPENSPEC_VERSION`**：要安装的发布版本，例如 `v1.15.0`。默认是最新版本。
- **`OPENSPEC_INSTALL_DIR`**：安装目录。默认是 `~/.local/bin`（Windows：`%LOCALAPPDATA%\Programs\openspec`）。

在 Windows 上，先设置变量：

```powershell
$env:OPENSPEC_VERSION = 'v1.15.0'
irm https://openspec.dev/cli/install.ps1 | iex
```

在 Alpine Linux 上，安装前先运行 `apk add libstdc++ libgcc`。

### 手动下载

每次发布都会为各类机器各提供一个文件：

| 机器 | 文件 |
|---|---|
| Mac，Apple 芯片 | `openspec-darwin-arm64.tar.gz` |
| Mac，Intel | `openspec-darwin-x64.tar.gz` |
| Linux，arm64 | `openspec-linux-arm64.tar.gz` |
| Linux，x64 | `openspec-linux-x64.tar.gz` |
| Alpine，arm64 | `openspec-linux-arm64-musl.tar.gz` |
| Alpine，x64 | `openspec-linux-x64-musl.tar.gz` |
| Windows，arm64 | `openspec-windows-arm64.zip` |
| Windows，x64 | `openspec-windows-x64.zip` |

1. **下载**你的文件，来自[最新发布](https://github.com/Fission-AI/OpenSpec/releases/latest)。发布后几分钟内文件才会挂上。如果你的还没出现，等一下再刷新，或者从前一个版本获取。
2. **解压**。在终端里：`tar -xzf openspec-darwin-arm64.tar.gz`。Windows 上右键点击 `.zip`，选择"全部解压缩"。
3. **在 macOS 上**，在解压后的文件夹里运行 `xattr -d com.apple.quarantine openspec`。在此之前，macOS 会拦截通过浏览器下载的文件。
4. **移动** `openspec` 到 PATH 中的某个文件夹，例如 `~/.local/bin`。Windows 上把 `openspec.exe` 移到用户 PATH 中的某个文件夹，例如 `%LOCALAPPDATA%\Programs\openspec`。

### 校验下载文件

要确认某个文件确实由 OpenSpec 的发布工作流构建，用 [GitHub CLI](https://cli.github.com) 运行：

```bash
gh attestation verify openspec-darwin-arm64.tar.gz --repo Fission-AI/OpenSpec
```

如果不是该工作流构建的，命令会失败。安装脚本已经会用发布包的 `SHA256SUMS` 校验每次下载，所以这一步是可选的。

## 从 npm 切换到独立安装

切换是可选的；npm 安装依然可用。你的设置和项目都会保留，只是程序本身换了。

**1. 安装独立版本。** 在终端里：

```bash
openspec install
```

它会安装独立的 `openspec`，并打印出用于移除 npm 或 Homebrew 副本的命令。

**2. 移除旧副本。** 旧副本通常排在 PATH 前面，所以在它被移除之前，实际运行的仍是它。运行第 1 步打印出来的命令，例如：

```npm
npm uninstall -g @fission-ai/openspec
```

**3. 确认运行的是哪一份。** 打开一个新终端：

```bash
openspec version
```

它应该打印 `OpenSpec <version> (standalone)`。如果显示的却是某个包管理器，说明 PATH 里还有另一份副本：`which -a openspec`（Windows：`where.exe openspec`）会列出所有副本，把其余的移除即可。

不需要重新初始化任何项目。想切回去，删掉这个文件再重新运行 npm 安装即可。

<a id="updating"></a>
## 更新

在终端里：

```bash
openspec update
```

当有更新的 CLI 时，[`openspec update`](../reference/cli.md#openspec-update) 会提示，并可以替你安装；这个升级每台机器只需做一次。每次运行都会刷新你的 skills，因为 skills 不会自行更新。使用全局 skills 时，从任意文件夹运行一次就够了，它会打印 `✓ The 7 skills for this machine are up to date (v2.1.0)`。skills 保存在项目里时，需要在每个项目里各运行一次；已是最新时会打印 `✓ All 2 tool(s) up to date (v2.1.0)`。


> [!WARNING]
> 独立安装的情况下，用 `openspec install` 原地替换你的副本；`openspec update` 会在有更新版本时提示你。Homebrew 安装的，运行 `brew upgrade openspec`。Deno 安装的，带 `-f` 重新运行 [Deno 安装](#deno)；否则它不会覆盖已安装的命令。Nix 安装的，使用 `nix profile upgrade openspec`。

> [!NOTE]
> 全局 npm 安装属于某一个 Node 安装。用 nvm 切换 Node 版本后，`openspec` 命令不会跟着走，需要在新版本下重新安装。

## 卸载

要卸载 OpenSpec，按下面的步骤走；这些步骤都不会动你的源代码。你也可以把这一节指给你的智能体，让它来处理卸载。

**1. 移除 [shell 补全](../reference/cli.md#openspec-completion)**（如果你设置过），趁 CLI 还能执行时先做。在终端里：

```bash
openspec completion uninstall
```

**2. 移除 CLI。** 独立安装的话，删除 `~/.local/bin/openspec`（Windows：`%LOCALAPPDATA%\Programs\openspec`，以及用户 PATH 中的该文件夹）。npm 安装的话，在终端里：

```npm
npm uninstall -g @fission-ai/openspec
```

Homebrew：`brew uninstall openspec`。Deno：`deno uninstall --global openspec`。Nix：`nix profile remove openspec`。此后 shell 就不应再找到 `openspec` 了。

**3. 清理剩余内容，或者保留。**

- 本机安装的 skills：用 `npx skills remove --global` 删除，选择 `openspec-` 开头的那些；或者删除 `~/.agents/skills/` 下的 `openspec-*` 文件夹，以及 `~/.claude/skills/` 等工具文件夹里的 `openspec-*` 链接。
- 每个项目生成的智能体文件：`.agents/skills/` 下的 `openspec-*` skills 和 `.openspec-target`，以及 `.claude/skills/` 等工具文件夹里的 `openspec-*` 链接。[支持的工具](../reference/supported-tools.md)列出了哪些工具会得到链接。
- 旧版本留下的内容：`CLAUDE.md` 或 `AGENTS.md` 里的标记块（删除该块，保留文件）以及 `~/.codex/prompts` 里的 `opsx-*.md` 提示词。
- `openspec/` 文件夹：先缓一缓。`specs/` 和 `changes/archive/` 是你对系统的记录，纯 Markdown，没有 OpenSpec 也能正常阅读。
- 每台机器的状态：`~/.config/openspec/` 中的设置与遥测 id；`~/.local/share/openspec/` 中的 schema 覆盖、store 注册以及独立安装的内置 schemas（`binary-schemas/`）（Windows：`%APPDATA%\openspec`、`%LOCALAPPDATA%\openspec`）。注册只是指针，它们指向的 store 仓库不受影响。
