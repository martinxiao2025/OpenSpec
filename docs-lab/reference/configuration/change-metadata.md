# Change 元数据（.openspec.yaml）

> 每个 change 随附的元数据：受支持的字段和校验规则。

## 位置

每个 change 把元数据放在 `openspec/changes/<change-name>/.openspec.yaml`，与它的产物放在一起。创建 change 时会写入该文件，并填好 `schema` 和 `created`。

## 字段

| 键 | 类型 | 必填 | 作用 |
| --- | --- | --- | --- |
| `schema` | string | 是 | 此 change 遵循的工作流 schema |
| `created` | string，YYYY-MM-DD | 否 | 记录 change 创建日期 |
| `goal` | string | 否 | 记录这个 change 想达成什么 |
| `affected_areas` | 字符串列表 | 否 | 记录这个 change 预期涉及的领域 |
| `initiative` | map：`store` 与 `id` | 否 | 记录此 change 所属的 initiative |
| `skip_specs` | boolean | 否 | 声明此 change 不产生 spec 增量，因此零增量也能通过校验 |
| `retire_capabilities` | boolean | 否 | 授权 archive 删除被此 change 清空的能力 |

### schema

此 change 遵循的工作流 schema。它在 change 创建时设定，并优先于项目配置，所以即使之后 `openspec/config.yaml` 改变，change 仍保留自己的 schema。运行 [`openspec schemas`](../cli.md#openspec-schemas) 可列出可用的 schema 名。

### initiative

此 change 所属的 initiative，由 store id 和 initiative id 组成，均为 kebab-case：

```yaml
initiative:
  store: platform-specs
  id: unify-billing
```

除 `store` 和 `id` 之外的键会被拒绝。目前没有命令读取这个关联。

### skip_specs

声明这个 change 有意不产生 spec 增量：纯重构、工具或文档类改动。设置后，校验接受零增量，而本应生成 spec 文件的产物视为已完成。如果在 specs/ 下已经存在 spec 文件时设置它，会是校验错误。

### retire_capabilities

授权 archive 退役某项能力。当这个 change 的 REMOVED 增量拿走了某项能力的最后一条需求时，archive 会删除该能力的主 spec，而不是停下。这个开关之所以存在，是因为这种删除只能从 git 恢复，所以最终仍由作者决定。

<a id="extension-keys"></a>
### 扩展键

以小写 `x-` 开头的顶层键属于你，用来存放其他工具或团队与该 change 并排保存的数据，比如任务追踪 id 或负责人：

```yaml
schema: spec-driven
x-tracker: SB-5497
x-jiraKey: ABC-1
x-owner:
  team: payments
```

- **命名**：小写 `x-` 前缀后跟至少一个字符，任何位置都不能有空白。前缀之后大小写和拼写随意，所以 `x-jiraKey` 和 `x-trackerID` 合格。`X-Tracker`、单独的 `x-`、以及 `x- tracker` 不合格，会被报告为未知键。
- **值**：任意 YAML 值。OpenSpec 不读取也不校验它，它不改变任何行为。
- **范围**：仅限顶层。`initiative` 里的 `x-` 键仍会被拒绝，和那里其他任何键一样。
- **校验**：扩展键永远不会被报告为未知，因此带它们的 change 能通过 `openspec validate --strict`。
- **归档**：文件随 change 原样移动，扩展键一并带走。

## 示例

一份填好的 .openspec.yaml：

```yaml
schema: spec-driven
created: 2026-08-14
goal: Add magic-link login to the API
affected_areas:
  - auth
  - api
```

## 校验

命令写入或读取该文件时都会校验。写入时校验失败会抛出异常，什么都不写。读取已有文件时，以下情况会失败：YAML 非法、字段违反约定、或 schema 名不可用。文件缺失不算错误，这个 change 会被当作没有元数据。

与 [config.yaml](config-yaml.md) 不同，坏值不会被丢弃并给出警告。元数据错误会中止命令。

- **未知顶层键**：OpenSpec 会忽略它们。`status`、`instructions`、`validate` 和 `archive` 会报告它们没有作用。JSON 输出会在结构化结果里带上该警告。[扩展键](#extension-keys)不算未知，永远不会被报告。
- **严格校验**：`openspec validate --strict` 会把未知键警告当作失败。只有扩展键作为额外键的 change 可以通过。
