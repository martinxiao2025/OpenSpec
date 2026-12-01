/**
 * Shared project-root guidance for skill template workflows.
 *
 * Generated skills and commands are installed once per machine, so they are
 * offered in every repository the agent opens - including repositories that
 * never ran `openspec init`. Nothing stops the workflow there: `openspec new
 * change` falls back to an implicit root and creates `openspec/` in whatever
 * directory the agent happens to be in.
 *
 * This guidance is interpolated into every workflow so the agent checks for a
 * root before writing. `openspec list --json` is the check because it refuses
 * to fabricate an implicit root: it reports `root: null` both when nothing is
 * set up and when only stores are registered.
 *
 * What follows the check depends on how the workflow was reached, because the
 * two cases want opposite things (#1645). A skill the model picked on its own
 * in an unrelated repository must get out of the way: the user asked for help,
 * not for OpenSpec, and answering with a setup menu is the reported bug. A
 * user who named OpenSpec, named the skill, or invoked it by name is owed
 * an answer about OpenSpec, so that case stops and asks.
 *
 * Invoking a skill by name is an explicit request, so it falls in the second
 * branch.
 */
export const PROJECT_ROOT_GUARD = `**项目检查：** 这些步骤假定项目已经在用 OpenSpec。在第一个会写入任何东西的步骤（\`new change\`、\`archive\`、\`sync specs\`，或撰写产物文件）之前，先确认项目有根：运行 \`openspec list --json\`（已选中 store 时带 \`--store <id>\`，此时 store 就是根）并读取 \`root\`。有 root 对象说明项目已配置；\`"root": null\` 说明没有 —— 这里不存在 \`openspec/\` 目录，\`openspec new change\` 这类写入会顺手造一个出来。该命令同时以非零退出，这是它在回答问题而不是 CLI 坏了，所以请读 JSON，而不是重试或绕开。

有一种 \`"root": null\` 与配置无关：当 \`status\` 的错误消息以 \`Declared in\` 或 \`Invalid store declaration in\` 开头，并点名本项目的 \`openspec/config.yaml\`（或 \`config.yml\`）时，说明该项目确实通过它声明的 store 在用 OpenSpec，只是本机解析不了（store 未注册，或 \`store:\` 行写法有误）。不要把它当成未初始化而跳过下面的分支：在写入之前停下，把该错误的 \`message\` 与 \`fix\` 展示给用户。

否则，在没有根的情况下，接下来怎么做取决于这个工作流是怎么被触达的：

- **自动选中**：你自己选了这个工作流，用户没有点名 OpenSpec、没有点名这个技能、也没有按名称调用它。请停止使用 OpenSpec，按没有安装 OpenSpec 的常规方式回答请求。不要请用户去配置任何东西，也不要提 OpenSpec 配置。
- **明确的 OpenSpec 请求**：用户点名了 OpenSpec、点名了这个技能，或按名称调用它。在写入之前停下并询问如何继续：为本项目做配置（\`openspec init\`）、指向他们已有的 store（\`--store <id>\`），或本次请求不使用 OpenSpec 继续。等他们回答。

两种分支下都不要顺手造根：用户没要求就不要运行 \`openspec init\`，不要手工创建 \`openspec/\` 文件，也不要让某条命令替你创建。`;
