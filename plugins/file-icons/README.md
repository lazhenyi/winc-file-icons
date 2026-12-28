# File Icons

English · [简体中文](README.zh-CN.md)

Colourful file-type icons for Winc, ported from Atom's [`file-icons`](https://github.com/file-icons/atom) package. Icons are drawn in the file tree, Git views, editor tabs, quick open, search results and the menus that list files. Any name not listed here keeps the built-in Winc icon.

## What is included

This release ships 776 colour SVG icons in 777 `fileIcons` entries. Together they cover **2004 extensions** and **1029 complete file names**: 3033 of the 3294 mappings that the declarative format can express (92.1%).

The rules come from the 2089 file rules of `file-icons` 2.1.47. Of its 903 icon classes, 854 have a redistributable SVG shape; 776 of them are reachable through literal extension or complete-file-name rules and are all included here. Each icon is drawn in the colour of the rule that contributes most of its mappings.

Not included, because the declarative manifest cannot express them:

- regular expressions that do not reduce to a fixed extension or complete file name (for example `gruntfile.*.(?:[cm]?js|jsx)`);
- rules that match whole paths instead of file names;
- the dynamic detectors of the Atom package: hashbangs, modelines, grammar scopes, `.gitattributes` attributes and file signatures;
- 49 icon classes whose SVG shape is not available under a redistributable license, and 78 whose names are only matched by the expressions above or are already claimed by a higher-priority rule (261 literal mappings have no icon with a shape).

## Included icons

All 776 icons are in [`icons/`](icons); [`plugin.json`](plugin.json) maps each of them to its extensions and complete file names. `code` has 139 extensions, so its entry is split into two to respect the 128-names-per-entry limit.

## Compatibility

The complete icon pack is supported by [Winc v0.4.0](https://github.com/DEEIX-AI/Winc/releases/tag/v0.4.0) and later stable releases: [Winc #2793](https://github.com/DEEIX-AI/Winc/pull/2793) removed the previous 64-entry `fileIcons` limit, and [winc-registry #66](https://github.com/DEEIX-AI/winc-registry/pull/66) updated the registry schema.

In Winc, open the community plugin marketplace, search for **File Icons** (`lazhenyi.file-icons`), then install and enable it. No reduced build is needed. The registered 1.1.0 manifest declares `>=0.3.1031`; v0.4.0 is the recommended stable release for the full pack.

## Credits and license

This plugin is distributed under **MIT AND ISC**. The rules come from [`file-icons/atom`](https://github.com/file-icons/atom) by Daniel Brooker, John Gardner and contributors (MIT). SVG shapes come from [`file-icons/icons`](https://github.com/file-icons/icons) (ISC), [`MFixx`](https://github.com/file-icons/MFixx) (MIT), [`Devicons`](https://github.com/vorillaz/devicons) 1.8.0 (MIT) and [`Octicons`](https://github.com/primer/octicons) 2.4.0 (MIT). Full texts are in [LICENSE](LICENSE).
