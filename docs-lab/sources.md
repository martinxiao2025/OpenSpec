# 当前每个页面的去向

旧到新的映射：草拟阶段每个 `docs-lab/` 页面的素材来源，以及切换时的重定向清单。目标结构见 [README.md](README.md) 里的页面索引。

| 当前（`docs/`） | 去向 |
|---|---|
| README.md（索引） | `start/overview.md`，改写为宣传与路由 |
| getting-started.md | `start/quickstart.md` |
| installation.md | 拆分：`start/installation.md`（机器级：支持矩阵、更新、卸载）· `start/setup.md`（项目级：init、init 写什么、skills 与 commands 的交付方式、stores 路由） |
| how-commands-work.md | `start/quickstart.md`（就地标注）· `help/faq.md` · `help/troubleshooting.md` |
| existing-projects.md | `guides/existing-codebases.md`（「Existing codebases」）；走查那一半去 `start/quickstart.md` |
| overview.md | `guides/concepts.md` |
| concepts.md | `guides/concepts.md`（核心）· delta 格式去 `reference/schemas/spec-driven/index.md`（Delta specs 一节）· 内嵌术语表删除 |
| explore.md | `guides/explore.md` |
| workflows.md | `guides/apply.md`（执行模式、continue/ff）· `reference/skills.md` |
| opsx.md | 四路拆分：config 去 `customize/project-config.md` · 命令去 `reference/skills.md` · 理念去 `guides/concepts.md` · 架构去 `reference/architecture/` |
| reviewing-changes.md + writing-specs.md | `guides/review-the-plan.md`（合并） |
| editing-changes.md | `guides/change-course.md` |
| team-workflow.md | `guides/teams.md` |
| examples.md | 搁置：`guides/examples.md` 骨架保持在索引与同步配置之外，直到有真实的已归档 change（见 README TODO） |
| customization.md | `customize/project-config.md` + `customize/schemas.md` + `customize/overview.md`（决策阶梯）· schema.yaml 字段去 `reference/schemas/schema-yaml.md` |
| multi-language.md | `customize/project-config.md` 的 §context，「Another language」说明 |
| stores-beta/user-guide.md | `multi-repo/stores.md` · worksets 一节去 `multi-repo/worksets.md` |
| commands.md | `reference/skills.md`（旧的 `/openspec:*` 一节移除） |
| cli.md | `reference/cli.md`（去掉 install，那部分移到 `start/installation.md`） |
| supported-tools.md | `reference/supported-tools.md` |
| glossary.md | `reference/glossary.md` |
| faq.md | `help/faq.md`（未发布模型的表述删除；update/uninstall 去 `start/installation.md`） |
| troubleshooting.md | `help/troubleshooting.md`，全部 5 份副本的规范归宿，另加 Getting help |
| migration-guide.md | `help/legacy/migration.md`（降级） |
| agent-contract.md | **站外**，交由仓库侧的贡献者文档 |

没有单一当前来源的新页面：`customize/overview.md`、`customize/profiles.md`（今天：散落在 12 个页面里的两行碎片），以及 `reference/schemas/` 与 `reference/configuration/` 各节（它们取代了原计划的 `reference/file-formats.md`）。

## Cutover

把 `website/docs.sync.config.mjs` 指向这里，在 `website/public/_redirects` 加上旧到新的重定向，并校验 `llms.txt` / `llms-full.txt` / 每页 markdown 路由。`docs/` 原地保留、不动。站点只是不再读它。
