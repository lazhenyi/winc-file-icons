# winc-file-icons

Colourful file-type icons for [Winc](https://github.com/DEEIX-AI/Winc), packaged as a declarative plugin. A port of Atom's [`file-icons`](https://github.com/file-icons/atom) package to the `contributes.fileIcons` manifest field.

The installable plugin lives in [`plugins/file-icons`](plugins/file-icons). See its [README](plugins/file-icons/README.md) for features, the included icons and license notes.

For the full icon pack, use [Winc v0.4.0](https://github.com/DEEIX-AI/Winc/releases/tag/v0.4.0) or later and search for **File Icons** (`lazhenyi.file-icons`) in the community plugin marketplace. Install and enable the plugin. The earlier 64-entry limit was removed in [Winc #2793](https://github.com/DEEIX-AI/Winc/pull/2793).

## Layout

```text
plugins/file-icons/
├── plugin.json        manifest with 777 fileIcons entries
├── README.md          plugin description (English)
├── README.zh-CN.md    plugin description (Simplified Chinese)
├── CHANGELOG.md
├── LICENSE            MIT AND ISC, with third-party notices
└── icons/*.svg        one recoloured SVG per icon
tools/build.mjs        generator (Node.js 18+, no dependencies)
tools/overrides/       pre-optimised shapes for icons that need a stronger minifier
```

## Rebuilding

`tools/build.mjs` reads the upstream data and writes `plugin.json` and `icons/*.svg`. It parses the compiled icon database of the Atom package as plain text and never executes code from the source checkouts.

```sh
node tools/build.mjs \
  --atom ../file-icons-atom \
  --icons ../file-icons-icons \
  --mfixx ../_sources/mfixx \
  --devicons ../_sources/devicons-legacy \
  --octicons ../_sources/octicons
```

Sources are optional arguments; the defaults are the sibling paths shown above. `--report-only` prints the selection statistics without writing files, and `--verbose` lists every chosen icon with its colour and mapping counts. The default build emits the complete catalogue (776 icons, 777 entries); `--limit N` restricts the selection to the N highest-coverage icons, and `--limit 64` remains available to build a reduced subset; it is not required for current Winc releases.

Sources used for version 1.1.0:

| Source | Revision | License |
| --- | --- | --- |
| [file-icons/atom](https://github.com/file-icons/atom) 2.1.47 | `d2ead27a6e6fe5a1b65773ba090898affa40e6a0` | MIT |
| [file-icons/icons](https://github.com/file-icons/icons) | `e6e6e6ac8cb1d91867167c228c00a667f4d47101` | ISC |
| [file-icons/MFixx](https://github.com/file-icons/MFixx) | `aabb5badb3fbf70ea2446794126e4247e184d653` | MIT |
| [vorillaz/devicons](https://github.com/vorillaz/devicons) 1.8.0 | `b574cde5e737e75e32a30b7867a4a99ff42a30a0` | MIT |
| [primer/octicons](https://github.com/primer/octicons) 2.4.0 | `b027d2d12b24749db5bbe05da6029ebd198a09b9` | MIT |

Devicons 1.8.0 is the last release with the `!SVG/` folder matching the v1 codepoints; later releases rewrote the repository.

## How the selection works

1. Rules from the compiled `file-icons` table are reduced to literal extensions and complete file names when their regular expression is simple enough to expand; the remaining rules (complex patterns, path matches, dynamic detectors) are dropped.
2. Every icon with a matching SVG in one of the four shape sources is a candidate. The default build selects every icon reachable through literal rules (776 icons, 3033 of 3294 convertible mappings, 92.1%); `--limit N` picks the N icons with the most new mappings instead.
3. Each selected icon gets the colour that contributes most of its mappings, evaluated with the palette and dark-theme adjustments of `styles/colours.less`.
4. SVG shapes are recoloured (fills and strokes replaced, root `fill` added), stripped of XML boilerplate, minified and checked against the 16 KiB per-icon limit. Shapes over the limit get rounded path numbers and minimal separators; `tools/overrides/lex.svg` is an svgo `--multipass --precision=0` copy of the upstream Lex shape that only fits after that stronger pass.

## License

The plugin is distributed under MIT AND ISC. See [plugins/file-icons/LICENSE](plugins/file-icons/LICENSE) for the component licenses and third-party notices.
