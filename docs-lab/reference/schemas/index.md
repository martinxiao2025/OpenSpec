# 总览

> 所有可用的工作流 schema，以及它们各自定义的产物。

<!-- 这一组说明格式。schema 如何塑造产物、如何修改或编写
schema，是 customize/schemas.md 的职责。 -->

一个 schema 定义 change 提案产出哪些产物、按什么顺序。在磁盘上，它是一个包含 schema.yaml 的文件夹。该文件的每个字段都在 [schema.yaml](schema-yaml.md) 页面。

## 可用的 schema

CLI 自带一个 schema：

| Schema | 产物 |
|---|---|
| [spec-driven](spec-driven/index.md)（默认） | `proposal`、`specs`、`design`、`tasks` |

项目可以添加自己的 schema，机器级也可以全局覆盖。这些文件夹放在哪里、哪一份优先，见 schema.yaml 的[位置](schema-yaml.md#location)一节。

在终端里，[`openspec schemas`](../cli.md#openspec-schemas)会打印你的项目能看到的所有 schema。
