# 写好 specs

你很少从一张白纸开始写 spec。你用平实语言描述一个 change，`/opsx:propose` 草拟需求与场景，然后你把它变好。本页讲的就是最后这一步 —— 「好」长什么样，以及如何把 AI 引向它。

它是[评审一个 change](reviewing-changes.md)的姊妹篇：评审是抓住草稿里的薄弱点，写作是知道一份强稿由什么构成。

## spec 讲行为，不讲代码

spec 说你的系统*做什么*，用任何人都能核对的方式表述 —— 而不是它怎么造出来。它由**需求**（行为的陈述）与**场景**（证明需求的具体示例）构成。

```markdown
### Requirement: Session Timeout
The system SHALL expire a session after 30 minutes of inactivity.

#### Scenario: Idle timeout
- GIVEN an authenticated session
- WHEN 30 minutes pass with no activity
- THEN the session is invalidated and the user must re-authenticate
```

把*怎么做*——队列、库、表结构 —— 留在 `design.md` 或代码里。当行为与实现混进同一条需求，这条需求就不再可测，并在代码一变就开始过时。

## 好需求由什么构成

一条好需求是一个行为，陈述得足够平实，你可以交给别人去测。

- **一句陈述，一个 `SHALL`/`MUST`。** 若一条需求有三个「并且也」分句，它其实是三条需求。拆开。
- **可观察。** 代码之外的人应能判断它是否成立。「系统 SHALL 在上传超过 10 MB 时显示错误横幅」是可观察的。「系统 SHALL 优雅地处理大文件上传」则不是。
- **恰当强度。** OpenSpec 使用 RFC 2119 关键词，它们含义不同：

  | 关键词 | 含义 |
  |---------|---------|
  | `MUST` / `SHALL` | 硬性需求。不可商量。 |
  | `SHOULD` | 强推荐，留有带理由的例外空间。 |
  | `MAY` | 真正可选。 |

  默认用 `MUST`/`SHALL`。只有当你真的意指「除非有充分理由不这么做」时才用 `SHOULD`。

对一条需求的检验：*一个从没见过代码的测试者能判断它是否通过吗？* 不能，就需要磨利。

## 好场景由什么构成

场景是需求回本的地方。每一个都是具体的 GIVEN / WHEN / THEN，可以变成自动化测试。

- **它真正锻炼了那条需求。** 只是换个说法复述需求的场景什么都测不到。让它成为带具体结果的具体情境。
- **覆盖要紧的情形，而不只是顺路径。** 合法登录很容易。空输入、过期令牌、第二次点击、出岔子的那种 —— 这些才是 bug 住的地方，也是场景价值最大的地方。
- **在标题里点名情形。** 「Scenario: Rejects an expired token」一眼告诉评审者覆盖了什么；「Scenario: Test 2」则不能。

一个有用的习惯：批准之前问自己*哪一个情形被弄坏我会最难受？* —— 并确保有场景点名它。

## 选对增量类型

一个 change 用三种章节类型描述它对 specs 的编辑。用对才能让你归档后的 specs 保持诚实：

- **`## ADDED Requirements`** —— 此前不存在的全新行为。
- **`## MODIFIED Requirements`** —— 已存在且正在改变的行为。写完整的新版本；加一句简短说明改了什么，对评审者有帮助。
- **`## REMOVED Requirements`** —— 即将消失的行为，附一行说明原因。

归档时，ADDED 追加到主 spec，MODIFIED 替换旧版本，REMOVED 从其中删除。删掉某项能力的最后一条需求就下线了它：与其留下一个空 spec，archive 会删掉 `openspec/specs/<capability>/spec.md`。因为这是归档中唯一会删除文件的步骤，所以必须显式请求 —— 在该 change 的 `.openspec.yaml` 里加 `retire_capabilities: true`，与文件本就需要的 `schema:` 并列。没有它，archive 会中止并告知。下线会删掉整个文件，因此当 spec 在其标题、`## Purpose` 和需求块之外还有任何内容 —— 一个 `## Notes` 段、需求下的一条注释 —— 也会被拒绝。中止信息会点名那些行；把它们移进 `## Purpose` 或某条需求，或手工删掉该 spec。对调用者检出中的 spec，archive 输出还会给出恢复已提交文件的那条 `git checkout`；被选中的 store 则收到检出范围内的恢复指引。若你把一个真实的 change 标成 ADDED，你最终会有两条互相竞争的需求；若你把新行为写成 MODIFIED，就没有可替换的东西。拿不准时，打开当前 spec，看那条需求是否已经在那里。

还有一节值得知道。当你的增量创建了一个尚不存在的能力时，用 `## Purpose` 开头 —— 一两句说明该能力为何存在。归档时它被用作所创建主 spec 的 Purpose；跳过它，你会得到 `TBD` 占位符，需要手工填。已存在的 spec 本就有 Purpose，所以增量里的那节在那种情况下被忽略 —— 要改就直接编辑 `openspec/specs/<capability-path>/spec.md`。此处 `<capability-path>` 是相对 `specs/` 的目录，例如扁平项目里的 `user-auth`，或按领域组织的项目里的 `identity/user-auth`。

<a id="right-size-the-change"></a>
## 把 change 的规模定对

最常见的写作错误不是措辞糟的需求 —— 而是一个想当三个 change 的 change。

**一个好 change 有一个能用一句话说出的意图。** 「加一个深色模式开关。」「给登录端点限流。」「把会话从 cookie 迁走。」若描述这个 change 需要很多「并且也」，那就是该拆的信号。

change 太大的迹象：

- proposal 的范围读起来像一串互不相关的特性。
- 评审它要花一下午，所以没人会去评审。
- 两个人没法不冲突地同时做它。
- 一半的任务可以自行上线。

更小的 change 更容易评审、更容易在一个专注的会话里建完，也更容易在六个月后只剩归档时还能讲清。你随时可以并行跑几个 change —— 见[编辑与迭代](editing-changes.md)和[工作流](workflows.md)。

反过来也会发生：修一个一行的错别字不需要三条需求和一份设计文档。让仪式与赌注相配。

## 如何把 AI 引向好草稿

因为 `/opsx:propose` 做第一稿，你拿回的品质跟随你给出的品质。你不必手写需求 —— 你必须把 AI 瞄好：

- **说清意图与边界。** *「加一个深色模式开关，首次加载时跟随系统设置 —— 不要碰既有的主题 API。」* 出范围的那一半与在范围的那一半同样重要。
- **点名你在意的情形。** *「确保有个场景覆盖已经手工选过主题的用户。」* AI 会覆盖你指到的。
- **然后编辑。** 它是纯 Markdown。收紧含糊的 `SHALL`、删掉什么都不测的场景、补上它漏掉的情形 —— 或让 AI 做：*「超时那条需求太含糊，钉死在 30 分钟。」*

草拟、磨利、重复。几轮之后就会产出一份你愿意信任的 spec，而这正是全部的意义。

## 快速清单

- [ ] 每条需求是一个可观察的行为，带 `SHALL`/`MUST`。
- [ ] 需求里没有掺进实现细节。
- [ ] 每条需求至少有一个真正锻炼它的场景。
- [ ] 重要的边界与错误情形有场景，不只是顺路径。
- [ ] 增量相对当前 spec 正确使用 ADDED / MODIFIED / REMOVED。
- [ ] 整个 change 有一个能用一句话说出的意图。

## 接下来去哪

- [评审一个 change](reviewing-changes.md) —— 那两分钟的过一遍，抓住漏网的东西。
- [概念](concepts.md) —— specs、changes 与增量背后的更深模型。
- [示例与配方](examples.md) —— 真实的 change 从开始到结束。
