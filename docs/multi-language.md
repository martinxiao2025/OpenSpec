# 多语言指南

配置 OpenSpec，让产物用英语之外的语言生成。

## 快速设置

新项目在初始化时设定语言：

```bash
openspec init --language "Portuguese (pt-BR)"
```

这会把语言指令写进 `openspec/config.yaml`。若项目已有配置，直接编辑它的 `context` 字段，以保留现有项目指引。

你也可以手动配置同样的行为：

在你的 `openspec/config.yaml` 里加一段语言指令：

```yaml
schema: spec-driven

context: |
  Language: Portuguese (pt-BR)
  All artifacts must be written in Brazilian Portuguese.
  Keep OpenSpec structural headings and SHALL/MUST keywords in English.

  # Your other project context below...
  Tech stack: TypeScript, React, Node.js
```

就这些。此后所有生成的产物都会用该语言。

OpenSpec 的文档结构和规范性的 `SHALL`/`MUST` 关键词仍保留英文，因为校验依赖它们。需求与场景的叙述文字则可以用你选的语言。

## 语言示例

### 葡萄牙语（巴西）

```yaml
context: |
  Language: Portuguese (pt-BR)
  All artifacts must be written in Brazilian Portuguese.
```

### 西班牙语

```yaml
context: |
  Idioma: Español
  Todos los artefactos deben escribirse en español.
```

### 中文（简体）

```yaml
context: |
  语言：中文（简体）
  所有产出物必须用简体中文撰写。
```

### 日语

```yaml
context: |
  言語：日本語
  すべての成果物は日本語で作成してください。
```

### 法语

```yaml
context: |
  Langue : Français
  Tous les artefacts doivent être rédigés en français.
```

### 德语

```yaml
context: |
  Sprache: Deutsch
  Alle Artefakte müssen auf Deutsch verfasst werden.
```

## 提示

### 处理技术术语

决定如何处理技术术语：

```yaml
context: |
  Language: Japanese
  Write in Japanese, but:
  - Keep technical terms like "API", "REST", "GraphQL" in English
  - Code examples and file paths remain in English
```

### 与其他上下文组合

语言设置与其他项目上下文并行生效：

```yaml
schema: spec-driven

context: |
  Language: Portuguese (pt-BR)
  All artifacts must be written in Brazilian Portuguese.

  Tech stack: TypeScript, React 18, Node.js 20
  Database: PostgreSQL with Prisma ORM
```

## 验证

验证你的语言配置是否生效：

```bash
# 查看指令 —— 应显示你的语言上下文
openspec instructions proposal --change my-change

# 输出中会包含你的语言上下文
```

## 相关文档

- [定制指南](./customization.md) —— 项目配置选项
- [工作流指南](./workflows.md) —— 完整工作流文档
