/**
 * Shared store-selection guidance for skill template workflows.
 *
 * Interpolated into every workflow's instructions so generated skills
 * consistently teach how to target a registered store with `--store <id>`.
 */
export const STORE_SELECTION_GUIDANCE = `**Store 选择：** 如果用户点名了某个 store（store 是本机已注册的独立 OpenSpec repo），或工作就住在其中，先运行 \`openspec store list --json\` 发现已注册的 store id，然后在读写 specs 与 changes 的命令（\`new change\`、\`status\`、\`instructions\`、\`lifecycle actions\`、\`list\`、\`show\`、\`validate\`、\`archive\`、\`doctor\`、\`context\`、\`schemas\`、\`view\`）上带 \`--store <id>\`。一旦选定，在本工作流余下的部分把 \`--store <id>\` 视为粘性参数。下文这些命令所有不带范围的示例都是简写：运行之前先补上该参数。例如运行 \`openspec status --change "<name>" --json --store "<id>"\`，而不是下面展示的不带范围形式。其他命令不接受该参数。命令打印的提示已经带着它；在后续命令里继续保留。没有 store 时，命令作用于最近的本地 \`openspec/\` 根。`;
