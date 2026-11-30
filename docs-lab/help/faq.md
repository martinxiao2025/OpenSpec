# 常见问题（FAQ）

> 那些不需要单独一页的问题，用简短答案回复。

<!-- 进行中，在待办清单上：本页尚未撰写，并且暂时从站点隐藏
（它所在的章节在 website/docs.sync.config.mjs 里被注释掉了，2026-08-21）。
文件保留下来，是为了让结构和入站链接不消失；正文落地后再在同步配置里重新列出。 -->

<!-- 每条都是一句话：要么是简短回答，要么是指向负责该主题页面的路由链接；操作指南类内容绝不放在这里（README 的"FAQ 只写一句话"规则）。更新/卸载已移到 installation.md；skills 缺失的修复和获取帮助在 troubleshooting.md；git 那个问题是给 guides/teams.md 的一句"是"，团队约定由那一页负责。未填写的标题都是骨架。 -->

## 需要把 openspec/ 提交进 git 吗？

## 哪些在终端里运行，哪些在对话里？

## OpenSpec 支持我的工具吗？

如果它在[支持矩阵](../reference/supported-tools.md)里有对应的一行，就支持。在 init 时选择它的 id。如果没列出，但它会读取共享的 `.agents/skills/` 文件夹，就选 **Other / Universal**（`--tools agents`），见支持矩阵的 Other / Universal 一节。如果它只读自己的文件夹，就用一个链接把那个文件夹指向 `.agents/skills/`（[链接另一个工具](../reference/supported-tools.md#link-another-tool)）。

## 以前的 /openspec:* 命令去哪了？
