# OpenSpec Agent 契约

`openspec` CLI 的机器可读接口面，已对照 `src/` 核验（capstone 审计，2026-06-11）。下面每个形态都出自产出它的代码。

## 1. 通用约定

- **每次调用一份 JSON 文档。** `--json` 模式下 stdout 只承载一份 JSON 文档（2 空格美化）。人类可读的散文、spinner 和 store 横幅走 stderr。
- **Store 横幅。** 人类模式下，选中 store 的根会向 stderr 打印 `Using OpenSpec root: <id> (<path>)`。JSON 模式下从不打印。
- **键的大小写依接口面而定**（见「已知的不一致」）：store/doctor/context 载荷用 `snake_case`；工作流载荷（`status`、`instructions`、`new change`、`validate`、`list`）用 `camelCase`，但内嵌的 `root` 对象例外，它始终用 `store_id`。
- **可选键被省略，而非置 null**，在多数载荷中如此（例如 `root.store_id`、`member.path`）。用显式 `null` 的例外按形态逐一标出（store doctor 的 `git.*`、失败载荷）。

## 2. 诊断信封

所有机器可读诊断共享一种信封形态（`StoreDiagnostic`）：

```json
{
  "severity": "error" | "warning" | "info",
  "code": "snake_case_string",
  "message": "human sentence",
  "target": "dotted.surface (optional)",
  "fix": "one actionable sentence/command (optional)"
}
```

诊断出现在两个位置：**status 数组**（顶层或每条目的 `status: StoreDiagnostic[]`）承载健康发现；**抛出的错误**在命令失败时被转成单元素 `status` 数组。

## 3. 根选择与 `RootOutput`

所有解析根的命令（`list`、`show`、`validate`、`status`、`instructions`、`instructions apply`、`instructions archive`、`new change`、`archive`、`doctor`、`context`、`schemas`）都按一个优先级解析一个 OpenSpec 根：

1. `--store <id>` → 已注册 store 的根（`source: "store"`）。
2. 否则取最近的、含 `openspec/` 的祖先：规划形态 → `source: "nearest"`（`store:` 指针被忽略并向 stderr 报警告）；只有配置、且带有效 `store:` 指针的目录 → 那个 store，`source: "declared"`。
3. 无最近根 + 设置了全局 `defaultStore`（`openspec config set defaultStore <id>`）→ 那个 store，`source: "global_default"`；陈旧 id 会以底层 store 错误失败，并带一个点名 `openspec config unset defaultStore` 的 `fix`。
4. 无最近根、无默认 + 存在已注册 store → 错误 `no_root_with_registered_stores`。
5. 无根、无默认、无 store：命令可把 cwd 当作 `source: "implicit"`；`doctor`、`context`、`list` 与批量 `validate` 则改为以 `no_openspec_root` 失败。对带 `openspec/project.md` 的遗留项目，`list` 保留该隐式兜底。

成功的 JSON 载荷通常内嵌根；成功的 `schemas --json` 则刻意保持 §4.13 记录的兼容裸数组：

```json
"root": { "path": "/abs/path", "source": "store" | "declared" | "global_default" | "nearest" | "implicit", "store_id": "id（仅当选中 store 时）" }
```

**根失败契约**：JSON 模式下解析失败会在 stdout 打印 `{ ...commandNullShape, "status": [diagnostic] }` 并以 1 退出。

## 4. 命令 JSON 形态

### 4.1 `list --json`
`{ "changes": [ { "name", "completedTasks", "totalTasks", "lastModified", "status": "no-tasks"|"complete"|"in-progress", "nested"?: ["<area>/<name>", ...] } ], "warnings"?: [ { "code", "name", "nested", "message" } ], "root": RootOutput }` —— 注意这里每个 change 的 `status` 是字符串枚举。`--specs`：`{ "specs": [ { "id", "requirementCount" } ], "root" }`。

`warnings`（为空时省略）报告 `changes/` 下不是 change 的目录。目前唯一的 code 是 `nested_change_directory`：一个包裹 change 目录的命名空间文件夹，OpenSpec 无法寻址，因为 change 永远是 `changes/` 正下方的一个目录。同一条目在所列 change 上带 `nested`，此时其 `status` 无意义。不要把这样的条目当作 change；报告该消息，别动那些目录。

### 4.2 `show <item> --json`
Change：`{ "id", "title", "deltaCount", "deltas": [...], "root" }`。Spec：`{ "id", "title", "overview", "requirementCount", "requirements": [...], "metadata": { "version", "format", "sourcePath"? }, "root" }`。一条 requirement，无论在 spec 中还是在 change delta 的 `requirement`/`requirements` 中，都是 `{ "name", "text", "scenarios": [ { "name", "rawText" } ] }`。requirement 的 `name` 是其标题去掉 `Requirement:` 并去掉结尾的 `#` 串，即 archive 用来与 MODIFIED/REMOVED/RENAMED 条目匹配的那个确切名称。scenario 的 `name` 是其四级标题去掉 `Scenario:` 并去掉结尾的 `#` 串，即 MODIFIED 场景丢失检查所比较的那个名称。

### 4.3 `validate --json`
`{ "items": [ { "id", "type": "change"|"spec", "valid", "issues": [ { "level", "path", "message", "line"?, "column"? } ], "durationMs" } ], "summary": { "totals": {items,passed,failed}, "byType": {...} }, "version": "1.0", "root" }`。任一条目失败则退出 1。

### 4.4 `status --json`
`{ "changeName", "schemaName", "planningHome"?: { "kind", "root", "changesDir", "defaultSchema" }, "changeRoot", "artifactPaths": { "<id>": {outputPath, resolvedOutputPath, existingOutputPaths} }, "nextSteps": ["..."], "actionContext": { "mode": "repo-local", "sourceOfTruth": "repo", "planningArtifacts", "linkedContext", "allowedEditRoots", "requiresAffectedAreaSelection", "constraints" }, "isPlanningComplete", "isComplete", "applyRequires", "artifacts": [ {id, outputPath, status: "done"|"skipped"|"ready"|"blocked", requires, missingDeps?} ], "root" }`。对选中 store 的根，当当前路径上最近的项目是一个只有配置、且 `store:` 指针指向该 store 的根时，`allowedEditRoots` 为 `[<声明项目>, <store>]`，否则为 `[<store>]`（含全局 `defaultStore` 情形），并附一条要求 agent 询问该编辑哪个 repository 的约束。OpenSpec 不把 store 的任务路由到 repo，因此声明项目就是当前这个，而不是该 change 触及的每个 repo。`isPlanningComplete` 表示每个未被跳过的规划产物都存在；被跳过的产物视为已满足而无需创建。它不表示实施任务已完成。`isComplete` 保留为同值的兼容别名。每个产物的 `requires` 是它的直接依赖 id（每种 status 下都存在，因此即使在产物为 `done` 时也能算出传递必需集）；`missingDeps` 只在 `blocked` 时出现。`artifacts` 数组按依赖顺序，同一时刻变为就绪的产物之间由 schema 的 `artifacts:` 声明顺序打破平局（从不按字母序），所以第一个 `ready` 条目就是下一步要写的产物；`missingDeps` 用同一顺序。`"skipped"` 标记那种在 `.openspec.yaml` 声明了 `skip_specs: true` 的 change 中、其 `generates` 路径位于 `specs/` 之下的产物；它满足依赖但不得创建。无进行中的 change：`{ "changes": [], "message", "root" }`，退出 0。

`--all`（批处理，与 `--change` 互斥 —— 两者并用会报错，并给出 `{ "changes": [], "root": null, "status": [d] }` 的空形态）：`{ "changes": [ <每个 change 的 status 对象，不含各 change 的 root>, ... ], "root" }`，按 change 名排序。加载失败的 change 就地贡献 `{ "changeName", "status": [d] }`；扫描继续，保持完整信封，并在文本与 JSON 两种模式下都以 1 退出。无效的 `--schema` 会让整个调用以空形态失败，即使不存在任何 change。

### 4.5 `instructions <artifact> --json`
`{ "changeName", "artifactId", "schemaName", "changeDir", "planningHome"?, "outputPath", "resolvedOutputPath", "existingOutputPaths", "description", "instruction"?, "context"?, "rules"?, "references"?: ReferenceIndexEntry[], "skipped"?, "warning"?, "template", "dependencies": [{id,done,path,description,skipped?}], "unlocks", "root" }`。`unlocks` 列出本产物使之就绪的产物，按 schema 的声明顺序（与 `status` 推荐它们的顺序相同）。当 change 声明了 `skip_specs: true` 且本产物被跳过时，出现 `"skipped": true`（连同 `"warning"`）—— 不要创建它的文件。依赖条目带 `skipped: true` 表示无文件即已满足 —— 不要去读它的路径。

`ReferenceIndexEntry`：`{ "store_id", "root"?, "specs"?: [{id,summary}], "fetch"?, "status": [] }` —— 已解析条目带 root/specs/fetch；未解析条目带 store_id 加警告 status。索引封顶 50KB（`reference_index_truncated`）。

### 4.6 `instructions apply --json`
`{ "changeName", "changeDir", "schemaName", "contextFiles": { "<artifactId>": ["/abs", ...] }, "progress": {total,complete,remaining}, "tasks": [{id,description,done}], "state": "blocked"|"all_done"|"ready", "missingArtifacts"?, "missingPrerequisites"?, "warnings"?, "instruction", "references"?, "context"?, "operationGuidance"?, "root" }`。`missingArtifacts` 是 apply 被什么挡住（schema 的 `apply.requires`）；`missingPrerequisites` 是 apply 能跑之前还须构建的一切，按构建顺序 —— 即那些 requires 的传递闭包，所以可能是更长的清单。`warnings` 列出 change 自身非阻塞的问题 —— 目前是那种已可实施、却既无 delta specs 又无 `skip_specs: true` 的 change，即 `openspec validate` 拒绝的状态。两个可选根字段（`context`、`operationGuidance`）每次调用都从选中的根读取。`context` 是必需的提示级输入，其中相关的项目事实、约定与约束必须被应用；`operationGuidance` 是建议性输入，其中的条目仅在适用且与内置工作流兼容时才遵循。两者都与 state、tasks、progress、context files 及内置指令分开。

### 4.7 `instructions archive --json`
`{ "changeName", "context"?, "operationGuidance"?, "root" }`。要求在解析出的 repo/store 根中存在有效的 `--change`，并使用与 apply 相同的必需上下文/建议指导语义。这是一个只读的运行时输入接口面：它不返回静态 archive 工作流、不检查或合并 delta specs、不写主 specs、不移动 change。

### 4.8 `new change <name> --json`
成功：`{ "change": { "id", "path", "metadataPath", "schema" }, "root" }`。失败：`{ "change": null, "status": [d] }`，退出 1。

### 4.9 `archive <name> --json`
成功：`{ "archive": { "change", "archivedAs": "YYYY-MM-DD-name", "path", "specsUpdated", "totals"?, "warnings"? }, "root" }`。失败：`{ "archive": null, "root"?, "status": [d] }`，退出 1。`specsUpdated` 仅在至少一个 spec 文件被写入或退役时为 true（当一个 capability 的最后一条 requirement 被该 change 移除后，其 spec 被删除，这需要 change 的 `.openspec.yaml` 里有 `retire_capabilities: true`；每次退役都在 `warnings` 中点名，且仅当该 spec 住在调用者的检出里时才带可粘贴的 Git 恢复命令）；一个已同步的 change 归档时总计全为零，跳过的项列在 `warnings` 里。JSON 模式严格非交互：每个提示点都变成 `archive_*` code。

- **`archive: null`**：命令失败。这不保证文件未变。
- **`archive_retirement_cleanup_failed`**：change 已归档，但退役备份的校验或清理失败。所列某个备份路径可能已改变或消失。消息也可能报告一次失败的后备复制清理所遗留的暂存源。清理前请检查当前归档与所有报告的恢复路径。保留任何需要的内容。重试 archive 不会清理这些路径。
- **`archive_error`**：兜底诊断，不指明文件是否改变。重试前检查该 change、归档与受影响的 specs。

### 4.10 `doctor --json`
`{ "root": { "path", "source", "store_id"?, "healthy", "status": [] }, "store": { "id", "metadata": {present,valid,remote?}, "origin_url"?, "drift"?: {ahead,behind}, "status": [] } | null, "references": [...], "status": [] }`。`drift`（仅对带 upstream 跟踪 ref 的 git 后端 store 检出出现）是相对上次抓取的 upstream 的超前/滞后计数，而非实时远端。任何严重级健康发现都退出 0。失败载荷：`{ "root": null, "store": null, "references": [], "status": [d] }`，退出 1。

### 4.11 `context --json`
`{ "root": { "path", "source", "store_id"?, "role": "openspec_root" }, "members": [ { "role": "referenced_store", "id", "path"?, "remote"?, "fetch"?, "status": [] } ], "status": [] }`。AVAILABLE = 路径存在且 status 为空。`--code-workspace <path>` 写出 `{folders:[{name,path}]}`（只含可用的被引用 store，带 `ref:` 前缀）；JSON 模式下该写入在打印之前发生，因此即使写入失败，stdout 也只持有恰好一份文档。失败：`{ "root": null, "members": [], "status": [d] }`，退出 1。

### 4.12 `store ... --json`
setup/register：`{ "store": {id, root, metadata_path?}, "registry": {path, registered, already_registered}, "git": {is_repository, initialized, committed}, "created_files": [], "status": [] }`。unregister/remove：`{ "store", "registry": {path, removed}, "files": {deleted, deleted_path, left_on_disk}, "status": [] }`。list：`{ "stores": [{id, root}], "status": [] }`。doctor：`{ "stores": [ { id, root, metadata_path?, openspec_root: {...healthy, status}, metadata: {present, valid, id?, remote}, git: {is_repository, has_commits, has_uncommitted_changes, has_remote, origin_url}, status } ], "status": [] }`（`null` = 未知/未探测）。健康发现退出 0；失败以对应空形态退出 1。提示取消退出 130。

### 4.13 `schemas --json` / `templates --json`
`schemas`：成功仍是裸数组 `[ {name, description, artifacts, source} ]`；它遵循规范根选择优先级并接受 `--store <id>`。根选择失败：`{ "schemas": [], "root": null, "status": [d] }`，退出 1。`templates`：键控对象 `{ "<artifactId>": {path, source} }`，仍基于 cwd，无 root/status 键。

## 5. 退出码契约

| 情形 | 退出码 | Stdout |
|---|---|---|
| 成功，含健康发现（doctor/context/store doctor） | 0 | 载荷 |
| `--json` 模式下命令失败 | 1 | 一份 JSON 文档，含 `status: [d]` 与该命令的空形态 |
| `validate` 有条目失败 | 1 | 完整报告 |
| 提示取消（`store` 组，人类模式） | 130 | 仅 stderr |

## 6. 诊断 code 目录

### 解析
`no_openspec_root`、`no_root_with_registered_stores`、`no_registered_stores`、`unknown_store`、`store_identity_mismatch`、`unhealthy_store_root`、`store_path_not_supported`、`invalid_store_pointer`、`initiative_option_removed`、`areas_option_removed`；透传：`invalid_store_id`、`invalid_store_registry`、`invalid_store_metadata`。

### OpenSpec 根健康（error，无 fix）
`openspec_store_root_missing`、`openspec_store_root_not_directory`、`openspec_root_missing`、`openspec_root_not_directory`、`openspec_config_missing`、`openspec_config_not_file`、`openspec_specs_not_directory`、`openspec_changes_not_directory`、`openspec_archive_not_directory`。stores beta 期间，健康根里 `openspec/specs/`、`openspec/changes/`、`openspec/changes/archive/` 可以缺席；只有当它们存在却不是目录时才是健康错误。

### Store 注册表/身份/状态
`invalid_store_id`、`invalid_store_registry`、`invalid_store_metadata`、`store_registry_busy`、`store_not_found`、`no_store_registry`、`store_registry_changed`、`store_metadata_missing`、`store_metadata_id_mismatch`、`store_metadata_invalid`、`store_id_conflict`、`store_path_conflict`、`store_already_registered`（info）。

### Store setup/register/remove
`store_setup_id_required`、`store_setup_path_required`、`store_setup_path_not_directory`、`store_setup_inside_git_repo`、`store_setup_non_empty_directory`、`store_setup_cancelled`、`store_path_required`、`store_path_missing`、`store_path_not_directory`、`store_root_pointer_declared`、`store_register_root_unhealthy`、`store_register_identity_confirmation_required`、`store_register_cancelled`、`store_remote_empty`、`store_remote_requires_hand_edit`、`store_remove_confirmation_required`、`store_remove_cancelled`、`store_remove_path_not_directory`、`store_remove_metadata_missing`、`store_remove_contains_registered_store`、`store_root_missing`（remove 中为 warning，doctor 中为 error）、`store_root_not_directory`。

### Store git
`store_git_init_failed`、`store_git_identity_missing`、`store_git_commit_failed`、`store_git_no_commits`（warning）、`store_clone_fragile_directories`（warning）、`store_remote_divergence`（info，doctor）、`store_checkout_drift`（info，doctor）。

### References（warning）
`reference_invalid_id`、`reference_registry_unreadable`、`reference_unresolved`、`reference_root_unhealthy`、`reference_index_truncated`。

### 关系（warning；doctor；context 只保留注册表那一条）
`relationship_registry_unreadable`、`root_pointer_ignored`、`root_pointer_invalid`、`pointer_declarations_inert`。

### Archive（JSON 模式）
`archive_change_name_required`、`archive_change_not_found`、`archive_change_symlink`、`archive_validation_failed`、`archive_confirmation_required`、`archive_tasks_incomplete`、`archive_spec_update_failed`、`archive_spec_validation_failed`、`archive_target_exists`、`archive_retirement_cleanup_failed`、`archive_error`。

### Context 写入
`context_file_exists`、`context_output_dir_missing`。

### 兜底
`doctor_failed`、`context_failed`、`store_error`、`change_error`、`archive_error`。

## 已知的不一致

由 capstone 审计记录；已发布键的重命名属于产品决策，推迟到本次发布之后：

1. ~~`--json` 模式下，若干失败路径只打印 stderr 而没有 JSON 文档。~~ 已在 capstone gauntlet 轮修复：`show`/`validate` 的未知与歧义条目会发出 `{status:[{code: unknown_item | ambiguous_item, ...}]}`；`status`/`instructions`/`list`/`show`/`validate` 中抛出的错误经由 JSON 感知的失败助手路由（该命令的空形态 + `status`）；`store <unknown subcommand> --json` 发出 `{status:[{code: unknown_store_subcommand}]}`；`list` 在解析失败时携带其 `{changes|specs: [], root: null}` 空形态。
2. `store_root_missing` 以两种严重级发出（remove 中为 warning，store doctor 中为 error）—— 依上下文而定，已在上文记录。
3. snake_case（store 系）与 camelCase（工作流系）的键大小写之别；`root.store_id` 到处是 snake_case。
4. src 中存在四份并行的信封类型声明；archive 诊断从不带 `target`。
5. `list --json` 把 `status` 键复用为每个 change 的字符串枚举。
6. 只有 `validate` 输出带 `version` 字段。
7. `templates` 忽略根选择（基于 cwd，无 `--store`）。
8. 已弃用的名词形式（`change`/`spec` 子命令）发出未封装载荷，无 `root`/`status`。
