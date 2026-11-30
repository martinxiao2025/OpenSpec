# Stores

> 多仓库 stores 背后的文件：registry.yaml 与 store.yaml，以及命令使用哪个根。

<!-- 骨架：仅有标题。和多仓库这一组一样处于 beta。这些文件由机器维护，
而不是手工编辑；记录下来是为了让读者能检查和修复它们。概念与工作流在
multi-repo/stores.md。根解析是 src/core/root-selection.ts 里的约定：
--store 参数，否则最近的祖先 openspec/，否则仅含配置的 openspec/ 的 store: 指针，
否则全局 defaultStore，否则报错。本页负责整条优先级阶梯，包括日常情况
（最近的 openspec/ 优先）；这一组的 Overview 只链接到这里。位置在
store/foundation.ts：registry.yaml 在 <dataDir>/stores/
（~/.local/share/openspec/stores/）；store.yaml 在每个检出的
.openspec-store/store.yaml。术语表的 "OpenSpec root" 一行链接到这里。 -->

## registry.yaml

## store.yaml

## 位置

## 根解析
