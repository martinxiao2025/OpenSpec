# Stores：让规划住在自己的 repo

> **Beta。** Stores、references、工作上下文和 worksets 都是新的。命令名、参数、文件格式和 JSON 输出在版本之间仍可能变形。下面的每次走查都对当前构建跑过，但升级后请重读本指南。

## 它解决什么问题

OpenSpec 平常住在一个代码 repo 里：你代码旁边的 `openspec/` 文件夹，装着该 repo 的 specs 与 changes。

当你的规划比一个 repo 更大时，这就不再合适：

- 你的工作横跨多个 repo —— 一个特性碰到 API 服务、Web 应用和一个共享库。计划该住在谁的 `openspec/` 文件夹里？
- 你的团队在代码存在之前就规划，或规划那些在*这个* repo 里永远不会变成代码的东西。
- 需求由一个团队拥有、被其他团队消费。wiki 版本会漂移，而你的编码 agent 根本读不了它。

**store** 就是答案：一个独立 repo，其全部职责就是规划。它有你已经熟悉的 `openspec/` 形态 —— specs 与 changes —— 外加一个小身份文件。你在自己机器上按名称注册一次，此后每条常规 OpenSpec 命令都能从任何地方在其中工作。

## 形态

```
            team-plans  （一个 store：规划住在自己的 repo）
            ├── .openspec-store/store.yaml     身份：「我是 team-plans」
            └── openspec/
                ├── specs/     已成事实的东西
                └── changes/   正在动的东西
                      ▲
                      │ 每台机器按名称注册；
                      │ 像任何 repo 一样通过 push/clone 共享
        ┌─────────────┼─────────────┐
        │             │             │
    web-app       api-server     mobile-app
   （代码 repo）  （代码 repo）   （代码 repo）
```

两条规则让这件事保持简单：

1. **store 就是一个 git repo。** commit、push、pull、评审都由你自己来。OpenSpec 从不自行克隆、同步或 push 任何东西。
2. **声明，而非机械。** 各 repo 可以*声明*它们与 store 的关系（见下）。声明改变的是 OpenSpec 能告诉你什么 —— 绝不是你的命令在哪里起作用。

## 五分钟建好第一个 store

两条命令带你从零到一个可用的、store 范围内的 change：

```bash
openspec store setup team-plans --path ~/openspec/team-plans
```

```
Store ready: team-plans
Location: /Users/you/openspec/team-plans
OpenSpec root: ready
Registry: registered

Next: run normal OpenSpec commands against this store, for example:
  openspec new change <change-id> --store team-plans
Share this store by committing and pushing it like any Git repo.
```

```bash
openspec new change add-login --store team-plans
```

```
Using OpenSpec root: team-plans (/Users/you/openspec/team-plans)
Created change 'add-login' at /Users/you/openspec/team-plans/openspec/changes/add-login/
Schema: spec-driven
Next: openspec status --change add-login --store team-plans
```

模型就这些。此后生命周期完全是你熟知的那套 —— `status`、`instructions`、`validate`、`archive` —— 每条命令带 `--store team-plans`，而每条打印的提示都替你带着这个参数。`Using OpenSpec root:` 行永远告诉你在哪起作用。

## 场景：一个团队，一个规划 repo

一个团队把 specs 与 changes 放在 `team-plans` 里，而不是散落在各代码 repo。

**第一天（负责设置的人）：**

```bash
openspec store setup team-plans --path ~/openspec/team-plans \
  --remote git@github.com:acme/team-plans.git
git -C ~/openspec/team-plans push -u origin main
```

传 `--remote` 会把克隆 URL 记录进 store 自己的身份文件（`.openspec-store/store.yaml`），写进首次提交。此后每个克隆一出生就知道自己来自哪里，于是健康检查与错误消息能替尚无该 store 的队友打印出完整、可粘贴的修法。

**每个队友（每台机器一次）：**

```bash
git clone git@github.com:acme/team-plans.git ~/openspec/team-plans
openspec store register ~/openspec/team-plans
```

此后每个人按名称在同一个规划 repo 里工作：

```bash
openspec status --store team-plans --change add-login
openspec show add-login --store team-plans
```

**共享工作就是 git，这是有意的。** 你创建的 change 在你 commit 并 push 之前只存在于你的检出里 —— 与代码一样。计划免费获得分支、pull request 与评审，因为 store 就是个普通 repo。

**连接团队的代码 repo。** 规划完全外部化的代码 repo，只需在 `openspec/config.yaml` 里加一行：

```yaml
# web-app/openspec/config.yaml
store: team-plans
```

现在在 `web-app` 里运行的每条 OpenSpec 命令都作用于 `team-plans`，完全不用参数：

```bash
cd ~/src/web-app
openspec status --change add-login
```

```
Using OpenSpec root: team-plans (/Users/you/openspec/team-plans)
...
```

这个指针是兜底，绝不是覆盖：显式的 `--store` 永远胜出；若该 repo 长出了自己的真实规划文件夹，那些也会胜出（并警告你移除陈旧指针）。

**给机器上每个 repo 一个默认。** 若你横跨许多代码 repo，而它们都规划进同一个 store，就全局设一次，而不是给每个 repo 加 `store:` 行：

```bash
openspec config set defaultStore team-plans
```

此后在任何规划根之外运行、且没有 `--store` 与项目指针的命令都解析到 `team-plans`。它在优先级列表底部，所以 `--store`、本地根与项目 `store:` 指针仍都胜出。根横幅与 JSON `root` 块会报告 `source: "global_default"` 及 store id，因此你总能分辨机器级默认与 repo 自己的指针。用 `openspec config unset defaultStore` 清除。若该 id 未注册，命令报错并提示你注册它或清除陈旧默认。

## 例子：一个特性，两个组件 repo

假设 `add-checkout-promo` 同时改动 `checkout-api` 与 `checkout-web`。团队想要一份共享的产品契约，而每个代码 repo 仍需要自己的实施任务、分支与评审。

用两层：

1. 把共享行为留在 `team-plans`。
2. 把实施计划留在各组件 repo，并把该 store 作为只读上游上下文引用。

先在该 store 里规划共享契约：

```bash
openspec new change add-checkout-promo --store team-plans
openspec status --change add-checkout-promo --store team-plans
```

proposal 与 specs 应描述组件边界处的行为 —— 例如服务返回的促销字段，以及前端如何处理不符合条件的结账。像任何分支与 pull request 一样，在 store repo 里评审这个 change。

### 规划能看到什么上下文？

选中一个 store 改变 OpenSpec 根；它不会发现或读取所有使用该 store 的代码 repo。store 的指令只看得到该 store 里的产物与配置的上下文。只有当那些组件文件夹也对 agent 或编辑器可用、且 agent 去读它们时，才看得到组件代码。

workset 是把规划 store 与两个代码 repo 一起打开的便捷方式：

```bash
openspec workset create checkout-promo \
  --member ~/openspec/team-plans \
  --member ~/src/checkout-api \
  --member ~/src/checkout-web \
  --tool code
openspec workset open checkout-promo
```

这让那些文件夹在一个 IDE 工作区里可见。它不会把源码上下文复制进 store、不会选定受影响的 repo、也不会授予 agent 编辑它们的权限。把持久的跨组件事实放进共享 specs；不要指望规划者记住它恰好读过哪些源码。

### 各 repo 里的实施怎么开始？

当没有显式的 `--store` 或更近的 `openspec/` 根时，`store: team-plans` 指针把命令路由到该 store。它不会按 `apply` 被调用的目录把一份 store 任务清单切开。OpenSpec 目前不把任务路由到 repo。

当每个组件需要独立范围的 apply/评审循环时，给它一个本地 OpenSpec 根，并引用中心 store，而不是指向它：

```yaml
# checkout-api/openspec/config.yaml（checkout-web 同理）
schema: spec-driven
references:
  - team-plans
```

共享契约获批并出现在 store 的主 specs 之后，为组件的部分创建一个小的本地 change：

```bash
cd ~/src/checkout-api
openspec new change implement-checkout-promo-api

cd ~/src/checkout-web
openspec new change implement-checkout-promo-ui
```

各 repo 指令里的引用索引会提供该 store spec 的摘要，以及确切取用命令 `openspec show ... --store team-plans`。每份本地 proposal 引用那份共享契约，其 tasks 只描述该组件的活儿。然后在每个 repo 里分别运行 `/opsx:apply`；根解析让产物与实施编辑都限定在该 repo。服务与前端的改动此时可以独立测试、评审、合并与归档。

若实施必须在共享 store change 仍进行中就开始，用 `openspec show add-checkout-promo --store team-plans` 显式取用它；引用索引列的是 store 的规范 specs，不是进行中的 store change。把 store 分支与组件分支在各自的 pull-request 描述里关联，让评审者看到每份实现遵循的是哪个版本的契约。

## 场景：跨团队线的需求

一个平台团队拥有需求。产品团队在自己的 repo 里、按自己的设计，基于它们构建。一个 reference 描述这种关系，而不搬动任何人的工作。

```
   platform-reqs（store）                 api-server（代码 repo）
   由平台团队拥有                          由产品团队拥有
   ┌──────────────────────────┐          ┌──────────────────────────┐
   │ openspec/specs/          │ ◀────────│ openspec/config.yaml     │
   │   payments/spec.md       │ 读取      │   references:            │
   │   auth/spec.md           │          │     - platform-reqs      │
   │                          │          │ openspec/specs/          │
   │ openspec/changes/        │          │   （他们自己的设计）      │
   │   平台的工作              │          │ openspec/changes/        │
   │                          │          │   （他们自己的工作）      │
   │                          │          └──────────────────────────┘
   └──────────────────────────┘
```

**产品团队在其 repo 的 `openspec/config.yaml` 里声明它借用什么：**

```yaml
references:
  - platform-reqs
```

references 是只读上下文。该 repo 保留自己的 `openspec/` 根；工作留在那里。变的是：该 repo 里的 `openspec instructions` 现在多出被引用 store 的 specs 索引 —— 每条带一行摘要和确切取用命令（`openspec show <spec-id> --type spec --store platform-reqs`）。在 `api-server` 里工作的 agent 能找到上游支付需求、引用它们，并在 repo 自己的根里写低层设计 —— 无人在四处粘贴上下文。

reference 可以携带其克隆源，于是还没有该 store 的队友会得到完整修法而非死路：

```yaml
references:
  - { id: platform-reqs, remote: "git@github.com:acme/platform-reqs.git" }
```

**想计划和代码一起开着，就做一个 workset。** 这是个人化且显式的：每个人选自己机器上实际在用的文件夹。那些本地检出路径不会被提交进共享规划 repo。

```bash
openspec workset create platform \
  --member ~/openspec/platform-reqs \
  --member ~/src/api-server \
  --member ~/src/web-app
```

## 两个你随时能问的问题

**「我的设置健康吗？」** —— `openspec doctor` 以只读方式检查当前根及其被引用 store，每个发现都带可粘贴的修法：

```
Doctor

Root
  Location: /Users/you/src/api-server
  OpenSpec root: ok

References
  - platform-reqs: ok (/Users/you/openspec/platform-reqs)
  - design-system: Referenced store 'design-system' is not registered on this machine.
    Fix: git clone -- git@github.com:acme/design-system.git '/Users/you/openspec/design-system' && openspec store register '/Users/you/openspec/design-system' --id design-system

```

**「我在和什么一起工作？」** —— `openspec context` 从 OpenSpec 声明汇总工作集：根及它引用的 store。

```
Working context for api-server (/Users/you/src/api-server)

OpenSpec root
  api-server  /Users/you/src/api-server

Referenced stores
  platform-reqs  /Users/you/openspec/platform-reqs
    Fetch: openspec show <spec-id> --type spec --store platform-reqs
```

两者都支持 `--json` 供 agent 使用。`openspec context --code-workspace <path>` 还会写出一个包含整套的 VS Code workspace 文件 —— 这是该命令唯一的写入。

<a id="worksets-reopen-the-folders-you-work-on-together"></a>
## Worksets：重新打开你一起用的那些文件夹

与上面一切分开的另一件事：大多数人每次会话都一起打开同样那几个文件夹 —— 规划 repo 加两三个代码 repo。**workset** 就是这种组合的个人化、具名视图，用一条命令在你选的工具里重新打开。

```
  workset「platform」                 openspec workset open platform
  ├── team-plans   ~/openspec/team-plans         │
  ├── api-server   ~/src/api-server              ▼
  └── web-app      ~/src/web-app       三者在你的工具里一起打开
```

```bash
openspec workset create platform \
  --member ~/openspec/team-plans --member ~/src/api-server \
  --tool code
openspec workset list
```

```
platform  (opens in VS Code)
  team-plans  /Users/you/openspec/team-plans
  api-server  /Users/you/src/api-server
```

`openspec workset open platform` 随后启动保存的工具：编辑器（VS Code、Cursor）打开一个含全部成员的窗口并返回。第一个成员是主成员。随时用 `--tool <id>` 覆盖工具。

worksets 刻意*不是*共享状态。它们住在你的机器上、从不提交、对工作不作任何声明 —— 只记录你喜欢一起开着什么。移除一个从不触碰成员文件夹。新工具是配置而非代码：任何通过 workspace 文件或按文件夹附加参数启动的东西，都能加进全局配置的 `openers` 键下（`openspec config edit`）。

## 命令如何决定在哪起作用

每条常规命令都按同一个顺序解析它的根：

```
1. --store <id>          你显式指定了              → 那个 store
2. 最近的 openspec/      此处有真实规划根           → 这个 repo
   （从 cwd 向上走）
3. store: 指针           config.yaml 声明了 store  → 那个 store
4. defaultStore          全局配置设了机器默认       → 那个 store
5. 以上都没有            本机注册了 store？        → 报错并给出
                                                  选择提示
                         没有注册 store？           → 当前目录
                                                  （经典行为）
```

`Using OpenSpec root:` 行（以及 `--json` 输出里的 `root` 块）告诉你处在哪种情形。

## 已知的限制

- **Beta 形态。** 本页一切内容都可能在版本之间变化 —— 名称、参数、文件格式、JSON 键。
- **每机器每个 store id 一个检出。** 在同一 id 下注册第二个检出会失败，并提示先 `store unregister`。
- **从不同步 —— 这是设计。** OpenSpec 从不克隆、拉取或推送。陈旧的检出会显示陈旧的 specs，直到*你*拉取；references 从磁盘上现有内容实时索引。
- **空的规划文件夹可以缺席。** 新 store 的 Git 里可能还没有 `openspec/changes/`、`openspec/specs/` 或 `openspec/changes/archive/`。beta 期间这被接受；等常规命令为它们创建文件时，这些文件夹就会出现。
- **指针 repo 始终是指针。** 一个只有配置、且 `openspec/config.yaml` 声明了 `store: <id>` 的 repo，被视为外部化规划，而不是要注册的 store 检出。若你有意想把该 repo 转成本地 store 根，先移除 `store:` 行。
- **有些命令原地不动。** `templates` 与已弃用的名词形式（`openspec change show` 等）只作用于当前目录 —— 没有 `--store`。`schemas` 遵循规范根选择优先级并接受 `--store <id>`，同时保持其成功的 JSON 数组形态不变。
- **每机器状态只在每机器。** store 注册表与 worksets 是本地设置。你机器的布局从不被提交进共享规划。
- **worksets 的两种启动方式。** 一个不能用 workspace 文件或按文件夹附加参数启动的工具，不能加为 opener。
- **Agent JSON 有一处已知的大小写分裂**（store 系键是 snake_case，工作流系是 camelCase）。记录在 [agent 契约](../agent-contract.md)；统一它被推迟到某个带版本的发布。

## 东西住在哪

| 什么 | 哪里 | 共享？ |
|---|---|---|
| store 的规划 | `<store>/openspec/`（specs、changes） | 是 —— commit 并 push 它 |
| store 的身份 | `<store>/.openspec-store/store.yaml` | 是 —— 随 store 提交 |
| store 注册表 | `<data dir>/openspec/stores/registry.yaml` | 否 —— 仅本机 |
| Worksets | `<data dir>/openspec/worksets/` | 否 —— 仅本机 |

`<data dir>` 在 macOS 与 Linux 上是 `~/.local/share/openspec`（设置了 `XDG_DATA_HOME` 时为 `$XDG_DATA_HOME/openspec`），Windows 上是 `%LOCALAPPDATA%\openspec`。

## 参考

本页每条命令的确切参数与 JSON 形态：[CLI 参考](../cli.md)（Stores、Doctor、工作上下文、个人 worksets）与 [agent 契约](../agent-contract.md)。
