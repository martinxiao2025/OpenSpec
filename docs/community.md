# 社区展示

一份由社区维护的列表，收录围绕 OpenSpec 构建的项目与资源。工具、集成、工作流和学习资源都欢迎。社区成员通过开 issue 参与扩增，维护者负责加入条目。

列出的项目各自独立维护。收录不代表 OpenSpec 官方支持或背书。安装与支持请见各项目自己的文档与 issue 追踪。

## 项目与资源

- **[OpenSpec Workbench](https://github.com/VeryComplexAndLongName/OpenSpec-UI)**：在 OpenSpec change 上运行与监督 agent。
- **[openspec-guard](https://github.com/guillaume-flambard/spec-guard)**：CLI 与 GitHub Action，报告某个 Vitest 或 Jest 测试覆盖了哪些 OpenSpec 场景，而无需运行测试。

## 托管服务

补足 CLI 未提供的 OpenSpec 能力的托管产品。每个条目都说明其账号、付费与数据处理条款。

- **[MySpec](https://myspec.dev)**：云端 beta（需账号；有免费额度，不需信用卡），进行引导式 spec 访谈，并导出四文件包或 OpenSpec 兼容的 change。它的 MCP 服务器（`@myspec/mcp-server`）与 [Claude Code 插件](https://github.com/myspecs/claude-plugins)让编码 agent 读取这些 specs、写 OpenSpec change 并逐任务实施。该服务会把提交的内容发送给第三方 AI 提供方，不适合敏感数据。
- **[Entalpa](https://entalpa.com/en/openspec)**：把公开 GitHub 仓库的 `openspec/specs/`（最多 300 条需求）导入为可浏览项目，加入相关方、故事和标记为推断的开放问题，并把结果导出为 `openspec/specs/` 树；它从不写回该仓库。导入与阅读无需账号；保存或编辑需要账号，AI 功能使用付费点数。导入内容会发送给第三方 AI 提供方。
- **[OpenSpec Review](https://skillgild.dev/skills/openspec-review) 与 [OpenSpec Compact](https://skillgild.dev/skills/openspec-compact)**：SkillGild 提供的托管 skills，可用于 Claude Code、Codex、Cursor、Gemini CLI 或任意 MCP 客户端。Review 把一个 change 发布为链接，任何持有链接者无需账号即可逐需求批准、请求修改或评论，展示 `openspec archive` 将写出的主 spec，并标出其他进行中的 change 也会触碰的需求。Compact 在主 specs 中找出词面相似的需求和重复场景，并把清理写成 OpenSpec change。两者都需要 SkillGild CLI 与一个免费账号（每个 skill 每月 25 次运行）。两者都把 spec 内容发送到 SkillGild 的服务器，这些服务器运行闭源代码且不调用 AI 模型；Review 还会发送 proposal、design 与 tasks，并保留该 change 30 天。

## 加入你的项目

开一个 issue，写明你想加的那一行：项目名、直达链接，以及它与 OpenSpec 关系的简短说明。维护者会把它加进本文件。

- 条目应聚焦用 OpenSpec 构建或支持其使用的东西，而非泛泛的产品广告。
- 描述人们能用到什么。避免宣传性说法、推荐链接和追踪链接。
- 条目中披露付费功能或必需账号（若有）。
- 托管或付费服务仅当其补足了 CLI 尚未提供的 OpenSpec 能力、且有免费试用途径时，才列入托管服务。只是重新打包 OpenSpec 自身 skills 或命令的服务不列入。

也欢迎对现有条目提出更正与更新。
