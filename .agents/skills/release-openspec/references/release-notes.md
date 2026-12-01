# GitHub 发布说明

只在 npm 包、标签和 GitHub Release 都已存在之后读本文件，或用户明确要求预览、打磨发布说明时读。

## 收集素材

1. 一次性绑定发布相关取值并抓取当前 Release。替换示例值，但每个展开都要加引号：

   ```bash
   tag="vX.Y.Z"
   previous_tag="vA.B.C"
   gh release view "$tag" --repo Fission-AI/OpenSpec \
     --json body,name,isPrerelease,url
   ```

2. 稳定版发布时，用排除草稿和预发布的方式找出上一个稳定版。beta 发布时，若同一 beta 序列里有上一个标签就与之比较，否则与最新稳定版比较。
3. 抓取 GitHub 自动生成的说明，以找回首次贡献者归属和完整 changelog 链接：

   ```bash
   gh api repos/Fission-AI/OpenSpec/releases/generate-notes \
     -f "tag_name=$tag" -f "previous_tag_name=$previous_tag" -q '.body'
   ```
4. 最终内容要与已发布的 `CHANGELOG.md` 小节和已合并的 Version Packages PR 交叉核对。绝不要只凭提交标题编出条目。

## 标题

用：

```text
<tag> - <一到四个词的主题>
```

把最值得注意的面向用户的新增放在最前。两项同等重要时用逗号分隔。纯修复的发布，点名主要修复的领域。

## 正文

只用有内容的小节：

```markdown
## What's New in <tag>

<一句话直接说明本次发布的主题。>

### New

- **功能** - 用户现在能做什么，它在什么时候有用。

### Improved

- **领域** - 什么变得更简单、更安全、更快或更一致。

### Fixed

- **领域** - 什么现在行为正确了。

## New Contributors

* @username made their first contribution in #PR

**Full Changelog**: <compare-link>
```

## 腔调与清理

- 面向用 AI 编程助手配合 OpenSpec 的开发者写。
- 直接、务实；避免营销话术。
- 先讲用户能做什么、受何影响，而不是实现。
- 每条控制在一到两句话。
- 去掉提交哈希、changeset 包装、原始的语义升级标题，以及内联的 `Thanks @user` 套话。
- 省略内部 CI、测试和重构细节，除非用户能感受到结果。
- 贡献致谢放在 `New Contributors` 里，不要塞进功能条目。
- 保留 GitHub 的首次贡献措辞和 PR 链接。
- 把核心维护者 `@TabishB` 从 `New Contributors` 里排除。若没有外部首次贡献者剩下，就省掉这一节。
- 始终保留完整 changelog 的对比链接。

## 应用与核实

建一个临时文件，用可用的文件编辑工具把正文写进去，绑定最终标题，然后更新：

```bash
notes_file="$(mktemp)"
title="$tag - 发布主题"
# 继续之前，把打磨好的 Markdown 正文写进 "$notes_file"。
gh release edit "$tag" --repo Fission-AI/OpenSpec \
  --title "$title" --notes-file "$notes_file"
```

用户只要求预览或审计时，展示拟定的标题与正文，不做修改。用户要求执行、继续或完成发布时，直接应用打磨后的说明，不再多等一次确认，然后重新抓取该 Release 并核实保存后的标题与正文。
