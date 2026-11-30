# 安全策略

## 报告漏洞

请通过 [GitHub Security Advisories](https://github.com/Fission-AI/OpenSpec/security/advisories/new) 私下报告。请勿为疑似漏洞开公开 issue。

尽量附上：受影响的版本、复现步骤，以及你认为的影响。我们的目标是 3 个工作日内确认，30 天内给出修复或决定。有效报告会在公告中致谢，除非你希望匿名。

## 支持的版本

修复随 npm 上最新发布的版本发布。更早的版本不打补丁——升级即可获得修复。

## 威胁模型

OpenSpec 是一个本地命令行工具。它没有服务器、没有网络监听、没有特权守护进程。它在你自己运行它的目录下读写 markdown，使用你提供的路径，以你自己的用户权限运行。它可以在 `openspec update` 期间提出自我升级，且只在你点头时才做。它会发送匿名使用遥测，可用 `OPENSPEC_TELEMETRY=0` 关闭。

这决定了此处什么算、什么不算漏洞：

| 范围内 | 范围外 |
| --- | --- |
| 由解析 spec、config 或模板文件触发的代码执行 | 读写你自己传给 CLI 的文件路径 |
| 借助不可信输入逃出 OpenSpec 被指向的目录 | 没有不可信输入时对文件路径拼接的静态分析发现 |
| 通过遥测或日志泄露凭据或文件内容 | 未随发布包发布的 devDependencies 中的漏洞 |
| 可从 config 或 spec 文件触达的原型污染或注入 | 用你自己的输入对你自己的机器发起的拒绝服务 |

若你认为某事处在边界上，报告它，我们一起理清。

## 发布包内容

`openspec` npm 包发布 `dist/`、`bin/` 和 `schemas/`。构建与测试工具链（vite、rollup、vitest、eslint 及其传递依赖）不发布。不区分依赖范围而直接读 `pnpm-lock.yaml` 的扫描器，会为那些从未到达已安装 OpenSpec 副本的包报告安全公告。

你不必只凭信任——装上那个包自己看：

```sh
npm install @fission-ai/openspec
ls node_modules | grep -E '^(vite|rollup|vitest|eslint|js-yaml|minimatch)$'   # 无匹配
```

本仓库里的 `pnpm audit --prod` 报告同样的范围，CI 在每个 pull request 上运行它。

## CLI 在你机器上做什么

| 面向 | 行为 |
| --- | --- |
| 安装脚本 | 该包不带 `preinstall`、`install` 或 `postinstall` 脚本，因此从 npm 源安装它不会执行 OpenSpec 的任何代码。（`prepare` 仍有声明；npm 只在 git 与本地目录安装时运行它，那时它会从源码构建。）Shell 补全是可选的，通过 `openspec completion install`；CLI 首次运行时会打印一行相关提示。 |
| 运行其他程序 | 每个经过 shell 的调用都使用固定的字面量（`which gh`、`gh auth status`）。任何携带你输入的东西——issue 文本、编辑器路径、workset 命令、传给 `openspec update` 的路径——都使用参数数组，绝不把字符串插值进 shell。Windows 上 `.cmd` shim 通过 `cross-spawn` 启动，它转义参数而不是拼接。 |
| 安装软件 | `openspec update` 可以运行 `npm install -g @fission-ai/openspec@latest`，然后用升级后的 CLI 重新运行 `openspec update`。它只在你对提示答 yes 之后、只针对 OpenSpec 包本身、只在 npm 拥有该安装时这样做，且绝不在 CI 或非交互式 shell 中做。全局安装住在你项目之外，因此在那里以你的权限运行，并会执行发布包携带的任何生命周期脚本。之后它会回读已安装二进制的版本，而不是假定升级成功。拒绝时它会打印命令供你自己运行。 |
| 遥测 | 命令名、OpenSpec 版本，以及本地生成的随机 UUID。没有文件路径、没有文件内容、没有环境信息、没有主机名，IP 采集被明确禁用。用 `OPENSPEC_TELEMETRY=0` 或 `DO_NOT_TRACK=1` 退出；CI 中自动关闭。 |
| 网络 | 启用时的遥测，以及 `openspec update` 期间一次 npm 源请求，用于检查是否发布了更新的 CLI。该请求除任何 HTTP 请求都会暴露的内容外不发送关于你的数据，每次 `openspec update` 只跑一次且不缓存，并在 `CI` 被设为非显式关闭值、`NODE_ENV=test`、或设置了 `OPENSPEC_NO_UPDATE_CHECK`、`DO_NOT_TRACK=1`、`OPENSPEC_TELEMETRY=0` 时跳过。specs 的读取、写入和校验完全在本地。 |

## 自动检查

| 工具 | 覆盖 |
| --- | --- |
| [CodeQL](https://github.com/Fission-AI/OpenSpec/security/code-scanning) | 每次 push 与每个指向 `main` 的 pull request 上的静态分析 |
| [Dependabot](https://github.com/Fission-AI/OpenSpec/security/dependabot) | 依赖安全公告，加上针对 CLI、文档站点与 CI action 的每周更新 PR |
| Dependency review | 阻止引入高危依赖的 pull request |
| Secret scanning | 仓库已启用，含 push protection |
| `pnpm audit` | 已发布依赖在每个 pull request、每次推送 `main` 以及每周被审计。在 PR 上只告警，以免无关改动被卡住；其他地方失败即失败，于是即使没有依赖变化，新公告也会浮现。构建工具链始终只告警。 |
| 固定 action | 每个 GitHub Action 都从一个提交 SHA 运行，因此被移动的标签无法改变 CI 执行的内容 |

告警按上面的威胁模型分诊，因此仅在构建工具链中的发现按常规更新节奏修复，而不当作事件处理。
