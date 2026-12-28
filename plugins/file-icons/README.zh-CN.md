# File Icons

[English](README.md) · 简体中文

为 Winc 提供彩色文件和文件夹图标，基于 [Atom Material Icons](https://github.com/AtomMaterialUI/a-file-icon-idea)。文件图标显示在文件树、Git 视图、编辑器标签页、快速打开、搜索结果以及文件列表菜单中；文件夹图标显示在文件树、Git 提交视图、远程目录选择器和插件页面树中。未列出的名称继续使用 Winc 内置图标。

## 包含内容

本版本提供 2011 个彩色 SVG 图标，位于 1626 个 `fileIcons` 条目和 1763 个 `directoryIcons` 条目中。文件条目覆盖 **2596 个扩展名**和 **1901 个完整文件名**。目录条目覆盖 **4157 个完整文件夹名**，包括 `server`、`db`、`database`、`src`、`tests`、`lib`、`app`、`docs`、`config` 和 `node_modules`；其中 385 个条目使用 `icons/folders/` 中的专用文件夹形状，1378 个条目在文件夹名与图标文件名相同时复用 `icons/files/` 中的文件形状。

关联数据来自 `iconGenerator` 子模块的 `icon_associations.json`（1792 条规则）和 `folder_associations.json`（351 条规则）。按路径匹配的规则（`pattern` 含 `/` 的 77 条文件规则）以及含 `/` 或不支持通配符的条目会被丢弃；同名时优先级高的规则胜出，文件夹关联优先于图标同名匹配。

以下内容无法用声明式清单表达，未包含在内：

- 按路径而非名称匹配的规则（例如 `.github/.*\.ya?ml$` 或 `test/*.coffee`）；
- 不是 `*.ext` 形式的通配符条目（例如 `*_test.go` 或 `⚡*.blade.php`）；
- 经过路径压缩后仍超出单个图标 16 KiB 上限的 4 个形状（`koka`、`leo`、`lex` 以及文件夹形状 `subatom`）。

## 包含的图标

文件图标位于 [`icons/files/`](icons/files)，文件夹图标位于 [`icons/folders/`](icons/folders)；[`plugin.json`](plugin.json) 列出了每个图标对应的扩展名、完整文件名和完整文件夹名。

## 兼容性

插件声明文件夹图标（`directoryIcons`）的功能在 Winc v0.4.0 之后加入，因此清单要求 Winc `>=0.4.1`。本插件的图标使用 Winc 插件图标内存预算中的最多 16 MiB，该预算在 v0.4.1 中也由 8 MiB 提高到 16 MiB。

## 致谢与许可

本插件以 **MIT** 许可发布。图标与关联数据来自 [AtomMaterialUI/a-file-icon-idea](https://github.com/AtomMaterialUI/a-file-icon-idea) 及其 [iconGenerator](https://github.com/AtomMaterialUI/iconGenerator) 子模块，作者为 Elior "Mallowigi" Boukhobza 及贡献者（MIT）。完整文本见 [LICENSE](LICENSE)。
