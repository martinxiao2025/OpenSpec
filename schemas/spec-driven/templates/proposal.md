# Proposal

## Why

<!-- 说明本 change 的动机。它解决什么问题？为什么是现在？ -->

## What Changes

<!-- 描述将要改什么。具体说明新增能力、修改或移除的内容。 -->

## Capabilities

### New Capabilities
<!-- 引入的能力。按能够随系统演进而长期承载相关需求的凝聚系统行为命名，
     不要用实现任务或提案小节的名字。避免大而全的兜底名。你新引入的路径片段
     用 kebab-case（例如 user-auth 或 identity/user-auth），并沿项目现有 spec
     组织方式。每个能力都会创建 specs/<capability-path>/spec.md。 -->
- `<capability-path>`: <该能力覆盖什么的简述>

### Modified Capabilities
<!-- 需求正在变化的既有能力（不只是实现变化）。只有 spec 层行为变化时才列在此处。
     每个都需要一份 delta spec 文件。使用 openspec/specs/ 下确切存在的路径。
     无需求变化则留空。完全没有能力的 change（纯重构、工具、文档）必须在其
     .openspec.yaml 里设置 `skip_specs: true` —— 没有该标记时 openspec validate
     会拒绝零 delta 的 change。不要只为通过校验而虚构需求。 -->
- `<existing-capability-path>`: <哪条需求在变>

## Impact

<!-- 受影响的代码、API、依赖、系统 -->
