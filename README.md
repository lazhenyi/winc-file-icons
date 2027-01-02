# winc-file-icons

Colourful file and folder icons for [Winc](https://github.com/DEEIX-AI/Winc), packaged as a declarative plugin. Icons and associations come from [Atom Material Icons](https://github.com/AtomMaterialUI/a-file-icon-idea) (`a-file-icon-idea`, whose icons are generated from its `iconGenerator` submodule).

The installable plugin lives in [`plugins/file-icons`](plugins/file-icons). See its [README](plugins/file-icons/README.md) for features, the included icons and license notes.

For the full icon pack, use [Winc v0.4.0](https://github.com/DEEIX-AI/Winc/releases/tag/v0.4.0) or later and search for **File Icons** (`lazhenyi.file-icons`) in the community plugin marketplace. Install and enable the plugin. The earlier 64-entry limit was removed in [Winc #2793](https://github.com/DEEIX-AI/Winc/pull/2793).

## Layout

```text
plugins/file-icons/
├── plugin.json             manifest with 1626 fileIcons and 1763 directoryIcons entries
├── README.md               plugin description (English)
├── README.zh-CN.md         plugin description (Simplified Chinese)
├── CHANGELOG.md
├── LICENSE                 MIT, with third-party notice
├── icons/files/*.svg      1626 file icons
└── icons/folders/*.svg    385 folder icons
tools/build.mjs             generator (Node.js 18+, no dependencies)
```

## Rebuilding

`tools/build.mjs` reads the upstream JSON associations and SVG sources and writes `plugin.json` and `icons/{files,folders}/*.svg`. It reads the source files as plain data and never executes code from the source repository.

```sh
node tools/build.mjs --source ../_sources/a-file-icon-idea
```

<<<<<<< HEAD
`--source` accepts either the `a-file-icon-idea` checkout or its `iconGenerator` submodule folder; the default is the sibling path `../_sources/a-file-icon-idea/iconGenerator`. `--report-only` prints the conversion statistics without writing files, `--verbose` lists every written icon and its size, and `--out` writes to another folder.
=======
Sources are optional arguments; the defaults are the sibling paths shown above. `--report-only` prints the selection statistics without writing files, and `--verbose` lists every chosen icon with its colour and mapping counts. The default build emits the complete catalogue (776 icons, 777 entries); `--limit N` restricts the selection to the N highest-coverage icons, and `--limit 64` remains available to build a reduced subset; it is not required for current Winc releases.
>>>>>>> a4cb067af8b142ef0e49bd5a96d9252055b259bc

Sources used for version 2.0.0:

| Source | Revision | License |
| --- | --- | --- |
| [AtomMaterialUI/a-file-icon-idea](https://github.com/AtomMaterialUI/a-file-icon-idea) | `c9b835e5c3ddb379428fc4db6014c99abb3b02aa` | MIT |
| [AtomMaterialUI/iconGenerator](https://github.com/AtomMaterialUI/iconGenerator) (submodule) | `c5bfd2b69138b7dfff31b44b638f561967a2c87f` | MIT |

## How the selection works

1. File associations come from `icon_associations.json`; folder associations come from `folder_associations.json`. Winc matches literal extensions, complete file names and complete folder names, so each rule's `fileNames` and `folderNames` list is reduced to that form: `*.ext` becomes an extension and a token without `*` or `/` becomes a complete name. Rules whose `pattern` contains `/` (path-scoped) are skipped, as are tokens containing `/` or other wildcards.
2. The highest `priority` rule wins a name; equal priorities keep the earlier rule. Icons whose SVG shape is missing in the source are skipped (`groovyfile.svg`).
3. A folder whose name equals an SVG icon file name also uses that icon: folder associations win, then folder icon names, then file icon names (which reuse the file icon). The file icon reuse accounts for 1378 of the 1763 `directoryIcons` entries.
4. SVG shapes are stripped of XML boilerplate, comments and `data-*` attributes, and minified. Shapes over the 16 KiB per-icon limit get rounded path numbers and minimal separators; `koka`, `leo`, `lex` (file and folder shapes) and `subatom` (folder shape) still do not fit and are dropped with their mappings.

## License

The plugin is distributed under MIT. See [plugins/file-icons/LICENSE](plugins/file-icons/LICENSE) for the notices.
