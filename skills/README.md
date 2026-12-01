# 面向 skills.sh 的 OpenSpec 技能

把 OpenSpec 工作流技能安装进任何兼容 [skills.sh](https://skills.sh) 的 agent：

```bash
npx skills add Fission-AI/OpenSpec
```

这里的每个 `openspec-*/SKILL.md` 都是 `openspec init` 会写进项目里的同一个技能。这些技能驱动 `openspec` CLI，所以要完整装好（CLI + `openspec/` 项目脚手架 + 斜杠命令）请运行：

```bash
npx openspec@latest init
```

> 这些文件由技能模板生成 —— 不要手改。改了模板要运行
> `pnpm build && pnpm generate:skills`；若二者偏离，`skillssh-parity.test.ts` 会失败。
