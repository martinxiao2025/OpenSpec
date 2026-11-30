# 项目配置（config.yaml）

> openspec/config.yaml 的每个字段：本项目进行规划时使用的 schema、context 和 rules。

## 位置

每个 OpenSpec 项目把配置文件放在项目根目录的 `openspec/config.yaml`。

## 字段

| 键 | 类型 | 必填 | 作用 |
| --- | --- | --- | --- |
| `schema` | string | 是 | 本项目各 change 遵循的工作流 schema |
| `context` | string | 否 | 注入每个产物、apply 和 archive |
| `rules` | map：产物 ID → 字符串列表 | 否 | 追加到某个产物内置指引上的额外规则 |
| `operations` | map：操作 → 指引列表 | 否 | 对 apply 和 archive 执行方式的建议性指引 |
| `store` | string | 否 | 当此 openspec/ 仅含配置时使用的后备 OpenSpec 根 |
| `references` | list | 否 | 其 specs 会被索引进指令输出的 store |
| `skillsScope` | string：`project` | 否 | 团队把 OpenSpec 的 skills 放在本仓库 |

无效字段永远不会让命令失败。每个字段单独校验，坏值会被丢弃并给出警告。无法读取或不是合法 YAML 的文件会被忽略并给出警告，但 `openspec validate` 例外——它会以退出码 1 结束，好让 CI 抓到问题。

这些字段里该写什么，见[项目配置](../../customize/project-config.md)。

### schema

本项目里每个 change 都遵循的工作流 schema。合法值是 `spec-driven` 或项目自己定义的 schema 名。运行 [`openspec schemas`](../cli.md#openspec-schemas) 可列出可用的 schema 名。

### context

一段自由文本，会注入每个产物的指令，并提供给 apply 和 archive。上限 50KB，超出会被忽略并给出警告。

### rules

针对某一个产物的额外规则，追加到 schema 的内置指引之上：

```yaml
rules:
  proposal:
    - Keep proposals under 500 words
```

产物 ID 不局限于内置名称，所以自定义 schema 的产物也可以作为键。

### operations

关于 apply 和 archive 如何执行的建议性指引，与产物规则分开：

```yaml
operations:
  apply:
    guidance:
      - Keep test summaries concise
```

只会读取 `apply` 和 `archive`。

### store

作为 OpenSpec 根使用的 store id，仅当此 openspec/ 目录只有配置（没有 specs/ 或 changes/）时才会被查询。它是后备，绝不是覆盖。完整的优先级阶梯见[根解析](../../multi-repo/stores.md#where-artifacts-get-created-when-using-stores)。

### references

本项目工作所依赖的 store id。每个 store 的 specs 索引（id、摘要、拉取命令）会加到指令输出里。spec 内容绝不会内联，根解析也绝不受影响。条目可以是一个 store id，或一个带 `id` 和可选 `remote` 克隆源的 map：

```yaml
references:
  - platform-specs
  - id: billing-specs
    remote: git@github.com:acme/billing-specs.git
```

### skillsScope

`skillsScope: project` 表示你的团队把 OpenSpec 的 skills 放在本仓库。当你选择 **Keep in this project** 时，`openspec update` 会写入它；该文件被提交并拉取之后，它就不再询问。以后想把仓库迁到[全局 skills](../../start/setup.md#move-an-existing-project-to-the-global-skills)，运行 `openspec init --scope global`，它也会移除这一行。手动删除这一行不会迁移任何东西：update 会再次提问。

## 示例

一份填好的 config.yaml：

```yaml
schema: spec-driven

context: |
  Designs and tasks must cover Windows, macOS, and Linux
  Write all artifacts in Spanish

rules:
  proposal:
    - Keep proposals under 500 words
    - Always state what is out of scope
  tasks:
    - Break tasks into chunks of max 2 hours

operations:
  apply:
    guidance:
      - Keep test summaries concise
  archive:
    guidance:
      - Summarize the archive outcome before finishing
```

## 旧名称

当 `config.yaml` 不存在时，`openspec/config.yml` 会作为别名被读取。两个文件都存在时，`config.yaml` 优先，`config.yml` 被忽略。`openspec init` 创建的是 `config.yaml`。
