---
name: release-openspec
description: >-
  在发布 OpenSpec 时使用本技能：审计已合并的工作与 changeset 覆盖情况，判断是否需要补一个追赶型 changeset PR，准备或续接 Changesets 的 Version Packages PR，切 beta 或稳定版发布，核实发布产物，打磨 GitHub Release 说明。也适用于询问某个待合并的发布 PR 是否完备、下一步发布动作是什么，或继续一个因人审而暂停的发布。
metadata:
  internal: true
---

# 发布 OpenSpec

把 OpenSpec 发布流程当作一个可续接的状态机来跑。每次调用都检查 GitHub 上的实时状态，只走下一步安全的动作。不要假定上一次调用已经完成。

## 原则

- 以 `Fission-AI/OpenSpec` 和 `origin/main` 作为发布的唯一事实来源。
- 用户问状态、就绪度或建议时，默认只做只读审计。
- 用户要求发布、准备发布、继续或续接时，视为授权执行相应的发布动作。
- 保留用户的工作区。绝不为了准备 changeset 就丢弃无关改动或切换他们当前的分支。
- 当工作区不干净或不在 `main` 上时，从当前 `origin/main` 拉一个临时 worktree 来放发布相关的提交。
- 绝不批准自己提交的 PR。人工评审是一道刻意的关卡。
- 进入合并队列只是中间状态，不是已合并。只有 GitHub 报出 `mergedAt` 且提交确实在 `main` 上时才推进。
- 绝不手动创建自动化的 Version Packages PR。它归 Changesets action 所有。
- 绝不为了重跑 CI 就推一个空提交。先诊断失败或缺失的那次运行。
- 暂停时，报告 URL、当前到达的状态，以及需要人做的那件确切的事。

## 认清两类 PR

在输出和决策里都要把它们分开：

- **Changeset PR**：人写的普通 PR，新增一个或多个 `.changeset/*.md` 文件。优先在功能/修复 PR 里直接加 changeset；只有在已经合并、又应当纳入本次发布的工作上，才补一个追赶型 changeset PR。
- **Version Packages PR**：自动化创建、`head` 为 `changeset-release/main`、标题为 `chore(release): version packages` 的 PR。往 `main` 加 changeset 或合并 changeset 都会更新这同一个 PR。合并它即发布稳定版。

存在待合并的 Version Packages PR 并不妨碍补一个追赶型 changeset PR。它只意味着：只有当审计发现漏了值得发布的工作时，追赶 PR 才有用。该 PR 合并后，等现有的 Version Packages PR 自己更新。

## 先做发布审计

1. 核实仓库与工具：
   - 用 `gh repo view --json nameWithOwner,url` 解析 GitHub 仓库。
   - 任何写操作之前，要求 `gh`、`git`、`pnpm` 都已通过认证可用。
   - 若正典仓库不是 `Fission-AI/OpenSpec`，在任何发布变更之前停下。
2. 刷新远端但不改动工作区：

   ```bash
   git fetch origin main
   ```

   不要无差别地抓取所有标签。本仓库可能存在冲突的历史本地标签，即便 `origin/main` 抓取成功，`git fetch --tags` 也可能失败。

3. 找出最新的稳定版 GitHub Release。排除草稿与预发布；不要用 `git describe`，因为 beta 标签可能比稳定基线更新。

   ```bash
   gh release list --repo Fission-AI/OpenSpec \
     --exclude-drafts --exclude-pre-releases --limit 100 \
     --json tagName,publishedAt \
     --jq 'max_by(.publishedAt) | {tagName, publishedAt}'
   ```

   在使用它作为 `git log` 的边界之前，确认这个确切的稳定标签在本地能解析。缺失时只抓这一个标签。若本地同名标签与正典远端不一致，报告不一致并使用另行解析出的正典提交；绝不要把改写用户的标签当作审计的一部分。

4. 找出与发布相关的待合并 PR：

   ```bash
   gh pr list --repo Fission-AI/OpenSpec --state open \
     --head changeset-release/main \
     --json number,title,headRefName,baseRefName,url,reviewDecision,statusCheckRollup
   ```

   用 `headRefName == "changeset-release/main"` 认定 Version Packages PR，不要只看标题。另外列出可能的 changeset PR 并检查其文件；要求 `.changeset/*.md` 确有新增。不要把 Version Packages PR 删除的 changeset 误认成新增的 changeset，也不要依赖标题，因为功能/修复 PR 也可能带上发布跟踪。

5. 读 `.changeset/README.md` 里的实时发布策略、`origin/main` 上待合并的 `.changeset/*.md` 文件，以及存在时的 Version Packages PR 正文与文件。

6. 列出最新稳定标签以来的 first-parent 提交：

   ```bash
   git log --first-parent --date=short \
     --pretty=format:'%h%x09%ad%x09%s' <stable-tag>..origin/main
   ```

7. 把值得发布的已合并 PR 映射到既有 changeset 上。依据 PR 的文件与 changeset 历史，不要只凭措辞相似就推断已覆盖。

8. 把审计结果归类为：
   - `missing-tracking`：应当进入本次发布的面向用户的工作缺 changeset；
   - `awaiting-changeset-review`：已有合适的 changeset PR；
   - `awaiting-merge-queue`：已批准的 changeset 或 Version Packages PR 在队列中，但尚未落到 `main`；
   - `awaiting-version-update`：必需的 changeset 已在 `main` 上，但 Version Packages PR 还没吸收它们；
   - `awaiting-version-review`：Version Packages PR 已是最新，但缺批准；
   - `ready-to-publish`：Version Packages PR 最新、已批准、检查全绿；
   - `publishing`：Version Packages PR 已合并，但产物不全；
   - `needs-finalization`：npm、标签和 GitHub Release 都在，但说明还是原样；
   - `complete`：包、标签、GitHub Release 与打磨后的说明彼此一致。

给出一份紧凑的审计：稳定基线、拟发版本、已覆盖的改动、可能的遗漏、刻意跳过的内部/文档工作、待合并 PR，以及下一步动作。

## 判断 changeset 覆盖

遵循 `.changeset/README.md`，不要假定每个已合并 PR 都需要 changeset。

纳入发布跟踪的工作，尤其是：

- 面向用户的新功能或新命令；
- 值得注意的修复或热修；
- 破坏性变更或废弃；
- 用户可见的性能提升。

通常跳过纯文档、测试、CI/工具链和内部重构。对含糊的用户可见改动要标出来，而不是悄悄排除。只有当含糊会实质改变发布范围或语义版本号时才去问用户；否则凭最佳判断处理，让 PR 评审充当批准关卡。

## 创建或继续 changeset PR

只在 `missing-tracking` 时做这件事。

1. 已有待合并的 changeset PR 覆盖了缺失的工作，就复用它。检查它的 `headRefName`、head 仓库和 `maintainerCanModify`；从它归属的仓库抓取那个确切的 head 分支到临时 worktree，在那里改，然后推回同一个 PR head。分支不可写就停下。不要新建重复的 PR 或替代分支。
2. 写作之前，立刻读一遍 `.changeset/README.md`。
3. 只有确实没有合适的 PR 时，才从当前 `origin/main` 拉一个短的 `changeset-<scope>` 分支。用临时 worktree，让操作者的工作区保持不动。
4. 优先让一个 changeset 对应一个连贯的发布单元。一个追赶型 changeset 可以概括同一版本里的若干小项。
5. 用确切的包名 `"@fission-ai/openspec"`、所需的最高语义化升级级别、只保留相关标题，并写面向用户的描述。
6. 推送之前先校验：

   ```bash
   pnpm exec changeset status
   ```

7. 提交、推送，并开一个 PR，正文列出它所覆盖的已合并 PR，并说明为什么需要这次追赶。
8. 返回 PR URL 并请求人工批准后停下。不要自己批准它。

后续调用时，若该 PR 已批准且检查全绿，只有在用户要求继续或完成发布时才合并或入队。若 GitHub 使用合并队列，检查 `mergeQueueEntry`、队列检查和 `mergedAt`；在 PR 真正落到 `main` 之前停留在 `awaiting-merge-queue`。然后等 `main` 上的 Changesets action 更新现有的 Version Packages PR。轮询时给简洁的进度更新；不要推空提交或再更新分支，因为那会作废批准并重排队列。

## 校验 Version Packages PR

在说它就绪之前：

1. 确认它从 `changeset-release/main` 指向 `main`，且由预期的自动化生成。
2. 枚举当前 `main` 上每个待处理的 `.changeset/*.md` 文件，排除 `.changeset/README.md`。核实 PR 消耗了每一个，并含对应的 changelog 内容。若某个待处理的 changeset 应当延后，停下：通过一个单独评审的变更把它删除或改写，等自动化重新生成 Version Packages PR 之后再继续。
3. 用 `gh pr view` 取 `baseRefOid` 与 `headRefOid`，要求 `baseRefOid` 等于当前 `origin/main`，并为两个修订各建一个干净的分离式临时 worktree。若 head 对象本地缺失，先抓不可变的 `pull/<number>/head` 引用。绝不从操作者的当前工作区做校验。
4. 在 base worktree 里运行 `pnpm exec changeset status --output changeset-status.json`，从该文件读出预期的包与版本。若 Changesets CLI 不可用，先在临时 worktree 里安装锁定依赖。
5. 把 base 状态和完整的待处理 changeset 集合与 head worktree 对照：`package.json`、`CHANGELOG.md`、被删除的 changeset 文件、PR 正文和拟发版本必须彼此一致。这是 base 到 head 的比对，因为 head 已经消耗掉 changeset，无法自行算出待发布内容。
6. 校验完删掉临时 worktree，然后用 `gh pr view` / `gh pr checks` 查看所有必需检查与评审状态。

若已是最新但未批准，返回 URL 并停下来等人工批准。若已批准且全绿，只在用户要求发布或继续时才合并或入队。启用合并队列时，不要把批准、开启自动合并或入队当作稳定发布的触发条件；等 `mergedAt`，并确认合并确实到达 `main`。

## 核实稳定版发布

Version Packages PR 合并之后：

1. 找到该合并提交对应的发布工作流运行，等它结束。
2. 独立核实三样产物：
   - `npm view @fission-ai/openspec@<version> version`
   - 远端标签 `v<version>` 指向预期的提交；
   - `gh release view v<version>` 存在且不是预发布。
   - Release 的附件包含 8 个 `openspec-*` 独立包（`.tar.gz`，Windows 上还有 `.zip`）和 `SHA256SUMS`，由 Binaries 工作流（`binaries.yml`）在 Release 发布后约 10 分钟附上。在 `SHA256SUMS` 到位之前，安装脚本会一直装上一个版本，这样用户永远不会没有可用的版本。
3. 若只有部分产物存在，报告部分状态并在重试任何发布动作之前恢复核实。绝不要重新发布已在 npm 上的版本。缺二进制永远不需要 npm 动作：用 `workflow_dispatch` 带上该发布标签重跑 `binaries.yml` 附上即可。
4. 所有产物齐备后，读 [references/release-notes.md](references/release-notes.md)，打磨 GitHub Release，并核实保存后的标题与正文。

## 切 beta

只有用户明确要求 beta 或预发布时才走这条路径。

1. 跑同样的审计，确认待处理的 changeset 能产出下一个稳定版本。
2. 说明 beta 发布不消耗 changeset，也不替代稳定版的 Version Packages PR。
3. 在 `main` 上触发既有的 `release-prepare.yml` 工作流；不要在本地算或设 beta 版本号。
4. 核实工作流选定的版本、npm 的 `beta` dist-tag、远端标签和预发布 GitHub Release。
5. 不要因为一次 beta 请求就去合并稳定版的 Version Packages PR。

## 处理失败

- CI 失败时，先看失败的检查和日志，再提议重跑或改代码。
- Version Packages PR 过期时，先确认最新 changeset 到达 `main` 之后确实发生过一次成功的 `release-prepare.yml` `push` 运行。
- 分支分叉时，让 Changesets action 自己更新它的分支。不要强推 `changeset-release/main`。
- PR 在队列中时，看 merge-group 检查和队列状态。它正常推进时，不要重新入队、更新分支或重跑无关检查。
- npm 上已存在某版本时，停下并核对标签/GitHub Release，而不是隐式地加版本号或重新发布。
- 缺 GitHub 权限或必需评审时，报告确切的关卡与 URL；保留已探测到的状态，让下一次调用能靠检查续接。

## 完成报告

报告：

- 已发布版本及稳定/beta 渠道；
- 适用时，changeset PR 与 Version Packages PR 的 URL；
- 发布工作流结果；
- npm 包、标签和 GitHub Release 的核实结果；
- 发布说明的收尾状态；
- 任何刻意延后的改动。
