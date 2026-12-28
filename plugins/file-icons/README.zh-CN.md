# File Icons

[English](README.md) · 简体中文

为 Winc 提供彩色文件类型图标，移植自 Atom 的 [`file-icons`](https://github.com/file-icons/atom) 包。图标显示在文件树、Git 视图、编辑器标签页、快速打开、搜索结果以及文件列表菜单中。未列出的文件名继续使用 Winc 内置图标。

## 包含内容

本版本提供 776 个彩色 SVG 图标，分布在 777 个 `fileIcons` 条目中，共覆盖 **2004 个扩展名**和 **1029 个完整文件名**：声明式格式能表达的 3294 条映射中的 3033 条（92.1%）。

规则来自 `file-icons` 2.1.47 的 2089 条文件规则。其 903 个图标类中，854 个有可再分发的 SVG 形状，其中 776 个可以通过字面扩展名或完整文件名规则命中，已全部包含。每个图标使用为其贡献最多映射的那条规则的颜色。

以下内容无法用声明式清单表达，未包含在内：

- 无法化简为固定扩展名或完整文件名的正则规则（例如 `gruntfile.*.(?:[cm]?js|jsx)`）；
- 按完整路径而非文件名匹配的规则；
- Atom 包的动态检测：hashbang、modeline、语法作用域、`.gitattributes` 属性和文件签名；
- 49 个没有可再分发 SVG 形状的图标类，以及 78 个名字只能由上述表达式匹配或已被更高优先级规则占用的图标类（261 条字面映射没有带形状的图标）。

## 包含的图标

全部 776 个图标位于 [`icons/`](icons)，[`plugin.json`](plugin.json) 列出了每个图标对应的扩展名和完整文件名。`code` 有 139 个扩展名，为遵守每条目 128 项的上限被拆成两条。

## 兼容性

完整图标包适用于 [Winc v0.4.0](https://github.com/DEEIX-AI/Winc/releases/tag/v0.4.0) 及后续正式版：[Winc #2793](https://github.com/DEEIX-AI/Winc/pull/2793) 已移除原先 `fileIcons` 条目的 64 条上限，[winc-registry #66](https://github.com/DEEIX-AI/winc-registry/pull/66) 也已更新注册表 schema。

在 Winc 中打开社区插件市场，搜索 **File Icons**（`lazhenyi.file-icons`），安装并启用即可，无需重新生成精简版图标包。已注册的 1.1.0 清单声明 `>=0.3.1031`；完整图标包推荐使用 v0.4.0 正式版或更高版本。

## 致谢与许可

本插件以 **MIT AND ISC** 许可发布。规则来自 [`file-icons/atom`](https://github.com/file-icons/atom)（Daniel Brooker、John Gardner 及贡献者，MIT）。SVG 形状来自 [`file-icons/icons`](https://github.com/file-icons/icons)（ISC）、[`MFixx`](https://github.com/file-icons/MFixx)（MIT）、[`Devicons`](https://github.com/vorillaz/devicons) 1.8.0（MIT）和 [`Octicons`](https://github.com/primer/octicons) 2.4.0（MIT）。完整许可文本见 [LICENSE](LICENSE)。
