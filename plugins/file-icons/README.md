# File Icons

English · [简体中文](README.zh-CN.md)

Colourful file and folder icons for Winc, based on [Atom Material Icons](https://github.com/AtomMaterialUI/a-file-icon-idea). File icons are drawn in the file tree, Git views, editor tabs, quick open, search results and the menus that list files. Folder icons are drawn in the file tree, Git commit views, remote folder pickers and plugin page trees. Any name not listed here keeps the built-in Winc icon.

## What is included

This release ships 2011 colour SVG icons in 1626 `fileIcons` entries and 1763 `directoryIcons` entries. The file entries cover **2596 extensions** and **1901 complete file names**. The directory entries cover **4157 complete folder names**, including `server`, `db`, `database`, `src`, `tests`, `lib`, `app`, `docs`, `config` and `node_modules`; 385 entries use dedicated folder shapes from `icons/folders/` and 1378 reuse file shapes from `icons/files/` because the folder name equals the icon's file name.

<<<<<<< HEAD
The associations come from `icon_associations.json` (1792 rules) and `folder_associations.json` (351 rules) of the `iconGenerator` submodule. Path-scoped rules (77 file rules whose `pattern` contains `/`) and tokens containing `/` or unsupported wildcards are dropped, and the highest-priority rule wins each name. Folder associations win over icon-name matching.
=======
The rules come from the 2089 file rules of `file-icons` 2.1.47. Of its 903 icon classes, 854 have a redistributable SVG shape; 776 of them are reachable through literal extension or complete-file-name rules and are all included here. Each icon is drawn in the colour of the rule that contributes most of its mappings.
>>>>>>> a4cb067af8b142ef0e49bd5a96d9252055b259bc

Not included, because the declarative manifest cannot express them:

- rules that match a path rather than a name (for example `.github/.*\.ya?ml$` or `test/*.coffee`);
- wildcard tokens that are not `*.ext` (for example `*_test.go` or `⚡*.blade.php`);
- four oversized shapes that do not fit the 16 KiB per-icon limit after path compaction (`koka`, `leo`, `lex` and the folder shape `subatom`).

## Included icons

File icons are in [`icons/files/`](icons/files) and folder icons are in [`icons/folders/`](icons/folders); [`plugin.json`](plugin.json) maps each icon to its extensions, complete file names and complete folder names.

## Compatibility

<<<<<<< HEAD
Folder icons declared by plugins (`directoryIcons`) were added to Winc after v0.4.0. The manifest therefore requires Winc `>=0.4.1`. The plugin's icons use up to 16 MiB of Winc's plugin icon memory budget, which v0.4.1 also raises from 8 MiB.
=======
The complete icon pack is supported by [Winc v0.4.0](https://github.com/DEEIX-AI/Winc/releases/tag/v0.4.0) and later stable releases: [Winc #2793](https://github.com/DEEIX-AI/Winc/pull/2793) removed the previous 64-entry `fileIcons` limit, and [winc-registry #66](https://github.com/DEEIX-AI/winc-registry/pull/66) updated the registry schema.

In Winc, open the community plugin marketplace, search for **File Icons** (`lazhenyi.file-icons`), then install and enable it. No reduced build is needed. The registered 1.1.0 manifest declares `>=0.3.1031`; v0.4.0 is the recommended stable release for the full pack.
>>>>>>> a4cb067af8b142ef0e49bd5a96d9252055b259bc

## Credits and license

This plugin is distributed under **MIT**. Icons and associations come from [AtomMaterialUI/a-file-icon-idea](https://github.com/AtomMaterialUI/a-file-icon-idea) and its [iconGenerator](https://github.com/AtomMaterialUI/iconGenerator) submodule by Elior "Mallowigi" Boukhobza and contributors (MIT). Full text is in [LICENSE](LICENSE).
