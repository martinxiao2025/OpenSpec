# Stores（beta）

> 规划跨仓库的 change：一个 store，多个仓库。

OpenSpec 通常住在一个仓库里：`openspec/` 文件夹紧挨着它所规划的代码。store 把这个文件夹搬进它自己的仓库，多个代码仓库可以共享它。

在每台机器上做一次性配置后，`status`、`new change` 和 `archive` 这类命令就能从任意目录操作该 store。

```
         team-plans  （一个 store：OpenSpec 在自己的仓库里）
         ├── .openspec-store/store.yaml   store 的名称
         └── openspec/
             ├── specs/
             └── changes/
                   ▲
                   │ 每台机器配置一次，
                   │ 像普通仓库一样通过推送和克隆共享
     ┌─────────────┼─────────────┐
     │             │             │
 web-app       api-server     mobile-app
（代码仓库）  （代码仓库）    （代码仓库）
```

你用 git 共享 store，方式和共享代码一样：提交、推送、拉取，自己评审。specs 和 changes 也像代码一样获得分支和 Pull Request。

<a id="when-you-need-one"></a>
## 什么时候需要它

使用 store 的两个常见理由：

- **前端和后端在各自独立的仓库里**：一个功能同时涉及两边，计划需要一个统一的家，而不是各存一半。

  ```
        shop-plans  （store）
        └── openspec/changes/add-discounts/    这个功能的单一计划
                  ▲
        ┌─────────┴─────────┐
        │                   │
    storefront             api
  （前端仓库）        （后端仓库）
  ```

- **一个产品，多个客户端仓库**：Android、iOS 和 web 各自从自己的仓库发布，但共享同一份预期行为。spec 描述的是行为而不是实现，所以一份 spec 就能服务这三者。

  ```
          product-specs  （store）
          └── openspec/specs/checkout/spec.md    预期行为
                    ▲
      ┌─────────────┼─────────────┐
      │             │             │
  android-app    ios-app       web-app
 （代码仓库）  （代码仓库）   （代码仓库）
  ```

你可以有多个 store，不过我们建议数量越少越好。

<a id="set-up-a-store"></a>
## 配置一个 store

由一个人创建 store，其他人再加入。

1. **创建 store**（每人团队做一次）。运行 `openspec store setup` 并回答提示：

   ```bash
   # 可在任意目录运行；它会问你要创建什么、放在哪里
   openspec store setup
   ```
   
   它会问三个问题：
   
   - **Store 名称**：`team-plans`
   - **这个 store 放在哪里？**：预填为 `~/openspec/<name>`，按回车接受，或输入其他路径
   - **要创建这个 store 吗？**：展示即将创建的内容，回答 `Yes`
   
   然后它会报告创建了什么：
   
   ```yaml
   Store ready: team-plans
   Location: ~/openspec/team-plans
   OpenSpec root: ready
   Registry: registered
   
   Next: run normal OpenSpec commands against this store, for example:
     openspec new change <change-id> --store team-plans
   Share this store by committing and pushing it like any Git repo.
   ```

2. **推送到你的 git 托管平台。** 先在托管平台创建一个空的 `team-plans` 仓库。setup 不会添加 git remote，所以先把 store 连接到该仓库，再推送：

   ```bash
   # 把 store 连接到 git 托管平台上的空仓库
   cd ~/openspec/team-plans
   git remote add origin git@github.com:acme/team-plans.git

   # 发布它
   git push -u origin main
   ```
   
3. **加入该 store**（每位队友、每台机器做一次）：
   
   ```bash
   # 把 store 拉到你的机器上
   git clone git@github.com:acme/team-plans.git ~/openspec/team-plans
   
   # 告诉 OpenSpec 它在哪里
   openspec store register ~/openspec/team-plans
   ```

   ```yaml
   Store registered: team-plans
   Location: /Users/you/openspec/team-plans
   OpenSpec root: ready
   Registry: registered
   ```
   
   注册就是告诉你的机器这个 store 在哪里。store 的名称已经提交在它内部，位于 `.openspec-store/store.yaml`。setup 已经注册了创建者的副本，所以只有克隆出来的副本需要这一步。
   
4. **确认已生效**，从任意目录：
   
   ```bash
   # 任何 OpenSpec 命令都能按名字找到该 store
   openspec status --store team-plans
   ```

   ```yaml
   Using OpenSpec root: team-plans (/Users/you/openspec/team-plans)
   No active changes. Create one with: openspec new change <name> --store team-plans
   ```
   
## 配置的几种形态

OpenSpec 有三种配置形态。本页余下部分沿用这些叫法：

- **repo-local（仓库内）**：OpenSpec 在你的仓库里，不涉及 store。这是默认。
- **store-only（仅 store）**：你的仓库不保留自己的 specs 或 changes，一切都在 store 里。
- **store-optional（store 可选）**：你的项目有自己的 `openspec/` 文件夹，需要时也能访问某个 store。

### 默认：OpenSpec 在你的仓库里（`repo-local`）

`openspec init` 会在你的代码旁放一个 `openspec/` 文件夹，该仓库的 specs 和 changes 就住在那里。不涉及任何 store。这是[配置你的项目](../start/setup.md)教的形态，大多数项目永远不需要别的。

```
web-app  （代码仓库）
└── openspec/
    ├── specs/
    └── changes/
```

### OpenSpec 在仓库之外，位于 store 里（`store-only`）

仓库不保留自己的 specs 或 changes。它规划的一切都在 store 里，仓库配置里的一行把两者连起来。

当一个团队构建所有仓库并在同一处规划时，这很常见。[上面的例子](#when-you-need-one)都是这种形态。

```
team-plans  （store）
└── openspec/
    ├── specs/       该仓库的 specs 住在这里
    └── changes/     它的 changes 也是
          ▲
          │ store: team-plans   （连接的那一行）
web-app  （代码仓库）
└── openspec/
    └── config.yaml    别无他物
```

### OpenSpec 既在仓库里也在 store 里（`store-optional`）

仓库在自己的工作上保持 repo-local，而 store 持有共享的 specs 和 changes。在仓库内部，OpenSpec 使用你项目的 `openspec/` 文件夹，只有你传 `--store` 时才访问该 store。

当某个仓库在 store 出现之前就用了 OpenSpec，或一个基本独立的仓库只是偶尔碰共享工作时，这很常见。

```
team-plans  （store）
└── openspec/          共享的 specs 和 changes
          ▲
          │ 仅当你传 --store team-plans 时
web-app  （代码仓库）
└── openspec/          本仓库自己的
    ├── config.yaml
    ├── specs/
    └── changes/
```

一个仓库可以从 repo-local 起步，之后再把自己的 specs 和 changes 搬进 store。[把仓库的 specs 和 changes 搬进 store](#move-a-repos-specs-and-changes-into-the-store)说明了怎么做。

<a id="where-artifacts-get-created-when-using-stores"></a>
## 使用 store 时产物创建在哪里

使用 store 时，OpenSpec 还要决定产物创建在哪里。这取决于你的配置形态：

- **store-only**（你的项目只写入 store）：每个产物都创建在 store 里。下面提到的 `store:` 行就记录这一点。
- **store-optional**（你的项目有自己的 `openspec/` 文件夹，也使用某个 store）：产物创建在你的项目里，除非你在请求里点名该 store，或为那个 change 传了 `--store`。之后你的智能体会在工作流的其余部分一直带着这个参数。

OpenSpec 把产物写到两处之一：你项目的 `openspec/` 文件夹，或 store 的。它按下面的顺序选择，第一个适用的胜出：

1. **命令上的 `--store <id>`**。永远优先，任何目录下都成立。
2. **你项目的 `openspec/` 文件夹**。如果项目有自己的 `specs/` 或 `changes/` 文件夹，OpenSpec 就用它们。
3. **你项目里的 `store:` 行**。store-only 项目记录其 store 的方式。
4. **你机器上的 `defaultStore`**。以上都不适用时的后备。

如果这些都不适用、而你又注册过 store，命令会失败并列出它们。当某个 store 的 id 与你仓库 `origin` remote 里的名字一致时，错误会点名该 store 以及选择它的 `store:` 行。OpenSpec 从不自行按名字挑选 store，因为不同组织下的仓库可能重名。

当 OpenSpec 选中某个 store 时，它会在命令输出之前打印 `Using OpenSpec root: ...`。

### `store:` 行（store-only 项目）

在你项目的 `openspec/config.yaml` 里加一行：

```yaml
# web-app/openspec/config.yaml
store: team-plans
```

此后你或你的智能体在项目里运行的一切都使用该 store，不用再敲参数：

```bash
# 在 web-app 里，已连接
openspec status
```

```yaml
Using OpenSpec root: team-plans (/Users/you/openspec/team-plans)
No active changes. Create one with: openspec new change <name> --store team-plans
```

- **没有这一行**：在 store-only 项目里运行普通命令，OpenSpec 会停下并报错，列出你注册过的 store。
- **提交它**：克隆你项目的队友也会拿到这一行。他们仍需在自己的机器上注册该 store（[配置 store 的第 3 步](#set-up-a-store)），否则 OpenSpec 会报错并让他们去注册。
- **旁边有真实文件夹时**：如果项目同时还有 `specs/` 或 `changes/` 文件夹，OpenSpec 会使用那些并忽略该行，同时给出警告。

### 在 store-only 仓库里安装集成

从代码仓库根目录运行 init，安装 AI 工具集成文件，同时不把规划搬回该仓库：

```bash
# 在 web-app 里，位于仓库根目录
openspec init --scope project --tools claude
```

- **集成文件**：写在代码仓库里。不加 `--scope project` 时，新配置会把 skills 装到你机器上，仓库里什么也不会有。
- **`openspec/config.yaml`**：逐字节保留，包括 `store:` 行。
- **`openspec/specs/` 与 `openspec/changes/`**：不会在代码仓库里创建。

OpenSpec 拒绝在代码仓库的子目录里执行该命令。请从仓库根目录运行。

OpenSpec 在这里也会拒绝 `--language`，因为语言属于外部 store 的配置。请在该 store 的根目录运行 init，或直接编辑那份配置。

### 你机器上的 `defaultStore`

如果你参与的每个项目都使用同一个 store，设置一次即可。当它找不到参数、找不到本地 `openspec/` 文件夹、也找不到 `store:` 行时，OpenSpec 会回退到它：

```bash
# 当别处都没有指名 store 时，使用 team-plans
openspec config set defaultStore team-plans

# 撤销
openspec config unset defaultStore
```

**保持本地的命令。** `init`、`update`、`templates`、`schemas` 以及 `openspec schema` 子命令只作用于当前目录，不接受 `--store`。

<a id="move-a-repos-specs-and-changes-into-the-store"></a>
## 把仓库的 specs 和 changes 搬进 store

要把一个仓库从 repo-local 变成 store-only：

1. 把仓库 `openspec/specs/` 和 `openspec/changes/` 里的所有内容搬到 store 中相同的文件夹。
2. 删除已经清空的文件夹，让仓库的 `openspec/` 里只剩 `config.yaml`。
3. 在那份 `config.yaml` 里加上 `store:` 行。

此后在仓库里运行 `openspec status`，会以 `Using OpenSpec root: team-plans` 开头。

## 在 store 里工作

工作流不会改变，对你和你的智能体都是如此。Propose、apply 和 archive 照常运行。唯一的差别是产物创建在哪里，[上一节](#where-artifacts-get-created-when-using-stores)讲的就是这个。

在 store-only 仓库里创建一个 change，它会落到 store 里：

```bash
# 在 web-app 里；store: 行会把它路由到 team-plans
openspec new change add-login
```

```yaml
Using OpenSpec root: team-plans (/Users/you/openspec/team-plans)
Created change 'add-login' at /Users/you/openspec/team-plans/openspec/changes/add-login/
Schema: spec-driven
Next: openspec status --change add-login --store team-plans
```

- **它去了哪里**：进了 store 仓库，而不是你代码旁边。
- **如何共享**：在你提交并推送 store 仓库之前，这个 change 只存在于你的检出里。队友拉取后才能看到。工作流写入的每个产物都是如此。
- **文档里的路径**：凡是文档展示 `openspec/` 路径的地方，在 store 配置下那个文件夹就是 store 的。

当产物创建到了你没预期的地方时，`openspec doctor` 会检查你的配置而不做任何改动，并针对每个发现打印修复方法：

```bash
# 检查当前根及其 store
openspec doctor
```

```yaml
Doctor

Root
  Location: /Users/you/openspec/team-plans
  OpenSpec root: ok
  Store: team-plans (metadata ok)

References
  (none declared)
```

想在不做检查的情况下看到同样的图景，用 `openspec context` 列出当前目录可用的根和 store。

如果想在一个编辑器窗口里同时打开 store 和某个仓库，让智能体两边都能读，见 [Worksets（beta）](worksets.md)。

## 从另一个 store 读取 specs

你的仓库可以保留自己的 `openspec/` 文件夹，同时让智能体读取另一个 store 的 specs。在仓库的 `openspec/config.yaml` 的 `references:` 下声明该 store：

```yaml
# api-server/openspec/config.yaml
references:
  - team-plans
```

引用是只读的。你的工作留在你的仓库里，引用只改变智能体被告知的内容。

工作流创建产物时，它的指令会多出一份被引用 store 的 specs 索引，每项带一行摘要和拉取它的确切命令：

```xml
<referenced_stores>
<!-- Read-only upstream context. Fetch what you need; cite what you use. -->
Store team-plans (/Users/you/openspec/team-plans):
  - payments: Rules for charging and refunding customers.
  Fetch: openspec show <spec-id> --type spec --store team-plans
</referenced_stores>
```

引用还可以带上 store 的克隆 URL，供那些还没有该 store 的机器使用：

```yaml
references:
  - team-plans
  - { id: design-system, remote: "git@github.com:acme/design-system.git" }
```

声明了 URL 之后，`openspec doctor` 会把缺失的 store 变成一条可直接粘贴的修复：

```yaml
# output wrapped to fit
References
  - team-plans: ok (/Users/you/openspec/team-plans)
  - design-system: Referenced store 'design-system' is not registered on this machine.
    Fix: git clone -- git@github.com:acme/design-system.git '/Users/you/openspec/design-system' &&
         openspec store register '/Users/you/openspec/design-system' --id design-system
```

## Beta 限制

- **形态可能变化**：命令名、参数和文件格式可能在不同版本之间改变。升级后请重读本页。
- **有意不做同步**：OpenSpec 从不克隆、拉取或推送。过期的检出会显示过期的 specs，直到你拉取；引用也按磁盘上的内容读取。
- **每个 store 名称一个检出**：用一个已注册的名称再注册第二个文件夹会失败，并提示先运行 `openspec store unregister`。
