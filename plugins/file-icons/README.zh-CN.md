# File Icons

[English](README.md) · 简体中文

为 Winc 提供彩色文件类型图标，移植自 Atom 的 [`file-icons`](https://github.com/file-icons/atom) 包。图标显示在文件树、Git 视图、编辑器标签页、快速打开、搜索结果以及文件列表菜单中。未列出的文件名继续使用 Winc 内置图标。

## 包含内容

本版本在 64 个 `fileIcons` 条目中提供 63 个彩色 SVG 图标，共覆盖 **857 个扩展名**和 **521 个完整文件名**（1378 条映射）。

Winc 规定每个插件最多 64 个 `fileIcons` 条目、每条最多 128 个扩展名和 128 个文件名，因此这里是从 Atom 包中精选的子集，而非完整图标表。图标按映射数量贪心选取自 `file-icons` 2.1.47 的 2089 条文件规则，每个图标使用为其贡献最多映射的那条规则的颜色。合计覆盖声明式格式所能表达的映射的 41.8%。

以下内容无法用声明式清单表达，未包含在内：

- 无法化简为固定扩展名或完整文件名的正则规则（例如 `gruntfile.*.(?:[cm]?js|jsx)`）；
- 按完整路径而非文件名匹配的规则；
- Atom 包的动态检测：hashbang、modeline、语法作用域、`.gitattributes` 属性和文件签名；
- 没有可再分发许可的 SVG 形状的图标。

## 包含的图标

`code`、`image`、`bazel`、`terminal`、`pypi`、`database`、`config`、`ruby`、`zip`、`lefthook`、`sublime`、`tex`、`binary`、`model`、`asm-intel`、`vs`、`remark`、`sql`、`python`、`js`、`book`、`nsri`、`tailwind`、`video`、`checklist`、`manpage`、`openoffice`、`perl6`、`visio`、`dna`、`gear`、`unity3d`、`antwar`、`backbone`、`chartjs`、`markdown`、`moment`、`quasar`、`requirejs`、`storybook`、`xojo`、`appstore`、`pascal`、`postscript`、`textmate`、`bnf`、`clojure`、`font`、`font-bitmap`、`karma`、`package`、`postcss`、`vertex`、`ai`、`c`、`emacs`、`excel`、`fortran`、`graphql`、`kicad`、`matlab`、`snapsvg`、`access`。

## 兼容性

插件声明文件图标的功能在 Winc v0.3.1030 之后加入，因此清单要求 Winc `>=0.3.1031`。

## 致谢与许可

本插件以 **MIT AND ISC** 许可发布。规则来自 [`file-icons/atom`](https://github.com/file-icons/atom)（Daniel Brooker、John Gardner 及贡献者，MIT）。SVG 形状来自 [`file-icons/icons`](https://github.com/file-icons/icons)（ISC）、[`MFixx`](https://github.com/file-icons/MFixx)（MIT）、[`Devicons`](https://github.com/vorillaz/devicons) 1.8.0（MIT）和 [`Octicons`](https://github.com/primer/octicons) 2.4.0（MIT）。完整许可文本见 [LICENSE](LICENSE)。
