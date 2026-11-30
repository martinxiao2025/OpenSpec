# 安装

<a id="install"></a>
## 安装

OpenSpec 是一个单文件程序。它不需要 Node.js 或别的什么（在 Alpine Linux 上先运行 `apk add libstdc++ libgcc`）。

macOS 与 Linux：

```bash
curl -fsSL https://raw.githubusercontent.com/Fission-AI/OpenSpec/main/scripts/binary/install.sh | sh
```

Windows（PowerShell）：

```powershell
irm https://raw.githubusercontent.com/Fission-AI/OpenSpec/main/scripts/binary/install.ps1 | iex
```

安装器会挑出文件已全部挂上的最新版本与适配你机器的那份，用该版本的 `SHA256SUMS` 校验，然后安装到 `~/.local/bin`（Windows：`%LOCALAPPDATA%\Programs\openspec`，会加入你的用户 `PATH`）。设 `OPENSPEC_INSTALL_DIR` 可选别的文件夹，或用 `OPENSPEC_VERSION=v1.15.0` 钉住某个版本。更想用 npm 或其他包管理器？见[包管理器](#package-managers)。

要手工安装，从[最新版本](https://github.com/Fission-AI/OpenSpec/releases/latest)下载你平台的文件，重命名为 `openspec`（Windows 上为 `openspec.exe`），在 macOS 与 Linux 上给它可执行权限（`chmod +x openspec`），并放进 `PATH`：

| 平台 | 文件 |
|---|---|
| macOS 13+（Apple Silicon / Intel） | `openspec-darwin-arm64` / `openspec-darwin-x64` |
| Linux（glibc 2.17+） | `openspec-linux-x64` / `openspec-linux-arm64` |
| Alpine 3.17+（需要 `apk add libstdc++ libgcc`） | `openspec-linux-x64-musl` / `openspec-linux-arm64-musl` |
| Windows 10+ | `openspec-windows-x64.exe` / `openspec-windows-arm64.exe` |

在 macOS 上，用浏览器下载的文件在你运行 `xattr -d com.apple.quarantine openspec` 之前会被拦下；安装脚本避开了这一点。在 Windows 上，第一次从资源管理器运行时 SmartScreen 可能告警。

<a id="install-with-your-ai-assistant"></a>
## 用你的 AI 助手安装

不想手工做？把下面的提示词贴进任何能运行 shell 命令的编码助手 —— Claude Code、Codex、Cursor、Gemini CLI、Copilot，以及[支持的工具](supported-tools.md)里其余那些。它会安装 CLI、初始化本项目，并回报实际发生了什么。

下面的手工步骤是真相源 —— 提示词只是替你执行它们。若你的助手停下来把某事交还给你，那是设计如此：任何涉及特权的事它都先问，且从不编辑你的 shell 启动文件。那些零碎请你用[安装](#install)与[故障排查](troubleshooting.md)自己完成。

```text
Install OpenSpec in this project and set it up for me. Follow these steps in
order, and stop where a step tells you to stop.

1. INSTALL. Run `openspec --version` first. If it prints a version, OpenSpec is
   already installed: run `openspec version --check`, which prints the update
   command for how it was installed when it can tell (otherwise update it the
   way it was installed, e.g. `brew upgrade openspec`), offer to run that, and
   skip to step 3. If I installed it with a package manager, mention once that
   `openspec install` switches to the standalone install, but only switch if I
   ask; never switch it to a different install method on your own. Otherwise install
   the standalone OpenSpec binary, which needs no Node.js. Show me the command
   for my OS and run it only once I confirm, then skip to step 3:
     macOS / Linux:        curl -fsSL https://raw.githubusercontent.com/Fission-AI/OpenSpec/main/scripts/binary/install.sh | sh
     Windows (PowerShell): irm https://raw.githubusercontent.com/Fission-AI/OpenSpec/main/scripts/binary/install.ps1 | iex
   If I'd rather use a package manager, or the installer fails, go to step 2.

2. PACKAGE MANAGER (only if step 1 did not install it). Run `node --version`:
   this needs Node.js 22.20.0 or higher. If Node is missing or older, say so and
   stop — don't install Node, switch versions, or reconfigure my version
   manager for me. Otherwise use whichever package manager is already on my
   PATH, preferring npm:
     npm install -g @fission-ai/openspec@latest
     pnpm add -g @fission-ai/openspec@latest
     bun add -g @fission-ai/openspec@latest
     yarn global add @fission-ai/openspec@latest   (Yarn 1.x only)
   Don't pick based on this project's lockfile — a global install has nothing to
   do with how this repo's own dependencies are installed. If none of those four
   is available, stop and tell me — don't improvise an install. (If I'm on Nix,
   point me at the Nix section of the OpenSpec installation docs instead.)
   Show me the exact command and let me confirm before you run it; this installs
   software outside the project, and I may want a different package manager to
   own it.
   Stop and ask me again if the install needs sudo or admin rights, fails with a
   permissions error, or reports that its global bin directory is missing or
   unconfigured. Never edit my shell startup files (.bashrc, .zshrc, .profile,
   fish, PowerShell profile), and never run a setup command that edits them for
   me — show me the change and let me make it.

3. PATH. Run `openspec --version`. If the command isn't found, it may just be
   missing from this shell: tell me where it was installed (the standalone
   installer prints the folder, ~/.local/bin by default; a package manager has
   its own global bin folder) and how to add that folder to PATH for my shell
   and OS, then stop until I confirm. On Windows the standalone installer adds
   it for me; a new terminal picks it up. If it prints an older version than the one the install just
   reported, an earlier copy is shadowing it on PATH — tell me both versions
   instead of continuing. If I use a version manager, say so rather than editing
   PATH around it: with nvm or fnm the CLI is tied to the Node version that was
   active when you installed it, and with asdf or volta a shim may need
   regenerating.

4. INITIALIZE. Ask me which AI coding tool or tools I use and map each to an id
   from `openspec init --help` (Copilot is `github-copilot`, Zoo Code is
   `roocode`). `--tools` takes a comma-separated list, so name all of them.
   `openspec init --tools <ids>` deletes leftovers from older OpenSpec versions
   automatically, without asking — including `opsx-*.md` prompt files in my home
   directory (Codex keeps them in ~/.codex/prompts). Before you run it, look for
   those: `.../commands/openspec/` folders, OpenSpec marker blocks in files like
   CLAUDE.md or AGENTS.md, and home-directory `opsx-*.md` prompts. List whatever
   you find and wait for my go-ahead; if you find nothing, say so and carry on
   without asking. An existing `openspec/` folder is not a problem — init
   refreshes it and leaves my specs and changes alone.
   Confirm I'm in the right folder too: init creates `openspec/` wherever it
   runs, including inside a monorepo package.
   Then run: openspec init --tools <ids>

5. REPORT. Don't assume what should exist — tell me what init actually printed:
   how many skills and/or commands it created and where, the config file line,
   any "Setup required" note, and what to restart or reload. Some tools are
   skills-only and correctly create zero command files, so missing commands is
   not a failure on its own. If init said nothing was generated, relay the fix
   it suggested instead of retrying. Finish by telling me how to invoke OpenSpec
   in my tool, and take the exact spelling from the files init created rather
   than from its summary line: the punctuation differs per tool (/opsx:propose
   in some, /opsx-propose in others, @opsx-propose in Amazon Q), and tools that
   get skills instead of commands are invoked by skill name (/openspec-propose,
   or $openspec-propose in Codex, or /skill:openspec-propose in Kimi Code).
```

提示词里没有任何厂商专属内容：它只是平实的指令加上本页记录的同一批命令。它在 macOS、Linux 与 Windows 上都可行，且在需要你授权的步骤会有意停下而不是自行发挥。你的助手确实需要能运行 shell 命令 —— 少数 IDE 集成做不到。

<a id="package-managers"></a>
## 包管理器

用包管理器安装需要 **Node.js 22.20.0 或更高**（用 `node --version` 检查）。

### npm

```bash
npm install -g @fission-ai/openspec@latest
```

### pnpm

```bash
pnpm add -g @fission-ai/openspec@latest
```

### yarn

```bash
yarn global add @fission-ai/openspec@latest
```

Yarn 2 及以后（Berry）移除了 `global` 命令。在这些版本上，改用 npm、pnpm 或 bun 安装 OpenSpec —— 一个全局 CLI 不必与你项目的包管理器相同。

### deno

Deno 有时解析 `@latest` 标签有问题，但首次安装时可以指定版本。
若碰上，可以试着把 `@latest` 换成具体版本，类似 `@^1.3.1`

```bash
deno install --global \
  --allow-read --allow-write --allow-env --allow-sys=cpus,homedir --allow-net=edge.openspec.dev \
  npm:@fission-ai/openspec@latest
# 或
deno install --global \
  --allow-read --allow-write --allow-env --allow-sys=cpus,homedir --allow-net=edge.openspec.dev \
  npm:@fission-ai/openspec@^1.3.1
```

注意：若你的子命令会启动外部工具（如 config edit、feedback、workspace open），可能需要带范围的 `--allow-run=<program>`。

### bun

Bun 能全局安装 OpenSpec，但 OpenSpec 目前运行在 Node.js 上。
你仍需要 `PATH` 上有 Node.js 22.20.0 或更高。

```bash
bun add -g @fission-ai/openspec@latest
```

## Nix

不安装、直接运行 OpenSpec：

```bash
nix run github:Fission-AI/OpenSpec -- init
```

或安装到你的 profile：

```bash
nix profile install github:Fission-AI/OpenSpec
```

或在 `flake.nix` 里加进你的开发环境：

```nix
{
  inputs = {
    nixpkgs.url = "github:NixOS/nixpkgs/nixos-unstable";
    openspec.url = "github:Fission-AI/OpenSpec";
  };

  outputs = { nixpkgs, openspec, ... }: {
    devShells.x86_64-linux.default = nixpkgs.legacyPackages.x86_64-linux.mkShell {
      buildInputs = [ openspec.packages.x86_64-linux.default ];
    };
  };
}
```

## 校验安装

```bash
openspec --version
```

## 从 npm 切换到独立安装

你的设置与项目都会延续；只有程序本身变了。

1. 运行 `openspec install`。它装好独立副本，并打印移除旧副本的命令。
2. 运行那条命令，例如 `npm uninstall -g @fission-ai/openspec`（Homebrew：`brew uninstall openspec`）。在此之前，旧副本在你的 PATH 上仍会先跑。
3. 在新终端运行 `openspec version`。它应打印 `OpenSpec <version> (standalone)`。若它点出一个包管理器，说明 PATH 上还有另一份副本：`which -a openspec`（Windows：`where.exe openspec`）会把它们列出来。

## 更新

再次运行[安装命令](#install)来升级 CLI（用包管理器时：`npm install -g @fission-ai/openspec@latest` 或其 pnpm/yarn/bun 等价写法）。然后刷新每个项目的生成文件：

```bash
openspec update   # 在每个项目里运行
```

`openspec update` 为你配置过的工具重新生成 skill 与命令文件，让你的斜杠命令跟上已安装版本。它还会检查是否发布了更新的 CLI 并提出升级，因为升级正是让新工作流可用的前提 —— 见 [CLI 参考](cli.md#openspec-update)。

<a id="uninstalling"></a>
## 卸载

没有 `openspec uninstall` 命令，因为 OpenSpec 只是一个程序加上你项目里的一些文件。移除它需要几步手工操作，而这里没有一步会碰你的源码。

**1. 移除 CLI。** 删掉安装器放下的文件：`~/.local/bin/openspec`，或 Windows 上的 `%LOCALAPPDATA%\Programs\openspec\openspec.exe`（并把该文件夹从你的用户 `PATH` 里去掉）。若你是用包管理器安装的：

```bash
npm uninstall -g @fission-ai/openspec   # 或：pnpm rm -g / yarn global remove / bun rm -g
```

当该目录可写时，独立二进制还会在你的 OpenSpec 数据目录下保有一份内置 schema 副本（macOS 与 Linux 上是 `~/.local/share/openspec/binary-schemas`，Windows 上是 `%LOCALAPPDATA%\openspec\binary-schemas`），你也可以删掉它。

**2. 从项目里移除 OpenSpec（可选）。** 若不再需要它的 specs 与 changes，删掉 `openspec/` 目录：

```bash
rm -rf openspec/
```

动手前想想：`openspec/specs/` 与 `openspec/changes/archive/` 记录着系统如何行为、为何改变。若你以后可能想要这段历史，即使卸载之后也保留该文件夹（或保留在 git 里）。

**3. 移除生成的 AI 工具文件（可选）。** OpenSpec 把 skill 与命令文件写进 `.claude/skills/openspec-*/`、`.cursor/commands/opsx-*` 等按工具划分的目录。为你配置过的那些工具删掉 `openspec-*` skills 与 `opsx-*` commands。逐工具的确切路径列在[支持的工具](supported-tools.md)。

若你在 `CLAUDE.md` 或 `AGENTS.md` 这类文件里也有 OpenSpec 标记块，手工移除它们；那些文件里属于你自己的内容该留着。

## 接下来的步骤

安装之后，在你的项目里初始化 OpenSpec：

```bash
cd your-project
openspec init
```

完整走查见[快速开始](getting-started.md)。
