# File Icons

English · [简体中文](README.zh-CN.md)

Colourful file-type icons for Winc, ported from Atom's [`file-icons`](https://github.com/file-icons/atom) package. Icons are drawn in the file tree, Git views, editor tabs, quick open, search results and the menus that list files. Any name not listed here keeps the built-in Winc icon.

## What is included

This release ships 63 colour SVG icons in 64 `fileIcons` entries. Together they cover **857 extensions** and **521 complete file names** (1378 mappings).

Winc limits a plugin to 64 `fileIcons` entries, each holding at most 128 extensions and 128 file names, so this is a curated selection of the Atom package rather than the whole table. Icons were chosen greedily from the 2089 file rules of `file-icons` 2.1.47 for the largest number of mappings, and each icon is drawn in the colour of the rule that contributes most of its mappings. Together they cover 41.8% of the mappings that the declarative format can express at all.

Not included, because the declarative manifest cannot express them:

- regular expressions that do not reduce to a fixed extension or complete file name (for example `gruntfile.*.(?:[cm]?js|jsx)`);
- rules that match whole paths instead of file names;
- the dynamic detectors of the Atom package: hashbangs, modelines, grammar scopes, `.gitattributes` attributes and file signatures;
- icons whose SVG shape is not available under a redistributable license.

## Included icons

`code`, `image`, `bazel`, `terminal`, `pypi`, `database`, `config`, `ruby`, `zip`, `lefthook`, `sublime`, `tex`, `binary`, `model`, `asm-intel`, `vs`, `remark`, `sql`, `python`, `js`, `book`, `nsri`, `tailwind`, `video`, `checklist`, `manpage`, `openoffice`, `perl6`, `visio`, `dna`, `gear`, `unity3d`, `antwar`, `backbone`, `chartjs`, `markdown`, `moment`, `quasar`, `requirejs`, `storybook`, `xojo`, `appstore`, `pascal`, `postscript`, `textmate`, `bnf`, `clojure`, `font`, `font-bitmap`, `karma`, `package`, `postcss`, `vertex`, `ai`, `c`, `emacs`, `excel`, `fortran`, `graphql`, `kicad`, `matlab`, `snapsvg`, `access`.

## Compatibility

File icons declared by plugins were added to Winc after v0.3.1030. The manifest therefore requires Winc `>=0.3.1031`.

## Credits and license

This plugin is distributed under **MIT AND ISC**. The rules come from [`file-icons/atom`](https://github.com/file-icons/atom) by Daniel Brooker, John Gardner and contributors (MIT). SVG shapes come from [`file-icons/icons`](https://github.com/file-icons/icons) (ISC), [`MFixx`](https://github.com/file-icons/MFixx) (MIT), [`Devicons`](https://github.com/vorillaz/devicons) 1.8.0 (MIT) and [`Octicons`](https://github.com/primer/octicons) 2.4.0 (MIT). Full texts are in [LICENSE](LICENSE).
