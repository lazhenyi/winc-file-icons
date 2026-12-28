# Changelog

## 2.0.0

- Switch icon shapes and associations to Atom Material Icons
  (`AtomMaterialUI/a-file-icon-idea` with its `iconGenerator` submodule,
  MIT). The plugin now ships 2011 colour SVG icons: 1626 in `fileIcons`
  entries covering 2596 extensions and 1901 complete file names, and 1763
  in `directoryIcons` entries covering 4157 complete folder names (385
  dedicated folder shapes and 1378 file shapes reused by icon name).
- Folder associations now cover common folders such as `server`, `db`,
  `database`, `src`, `tests`, `lib`, `app`, `docs`, `config` and
  `node_modules`.
- Icons live in `icons/files/` and `icons/folders/`. Path-scoped rules and
  unsupported wildcard tokens are dropped; four shapes that exceed 16 KiB
  (`koka`, `leo`, `lex`, `subatom`) are dropped with their mappings.
- Require Winc `>=0.4.1` (folder icons and the 16 MiB icon budget).

## 1.2.0

- Add folder icons: 43 `directoryIcons` entries cover the 58 complete folder
  names converted from the directory table of Atom file-icons 2.1.47, including
  `.git`, `.github`, `node_modules`, `.vscode` and `CVS`. Hidden-name suffix
  rules (such as `\.git$`) contribute the hidden folder name itself; complex
  regexes, path rules and 3 folder names without an SVG shape are dropped.
- A folder whose name equals an SVG icon file name also uses that icon (for
  example `database`, `python` or `api`), adding 786 folder names. The manifest
  has 789 `directoryIcons` entries covering 844 folder names in total.
- 13 of the folder icons are not reachable through file rules; their SVG shapes
  are added, bringing the plugin to 789 icons.
- Require Winc `>=0.4.1`, the first release with `directoryIcons` support.

## 1.1.0

- Ship the full catalogue: 776 colour SVG icons in 777 `fileIcons` entries,
  covering 2004 extensions and 1029 complete file names (3033 of 3294
  declarative mappings, 92.1%), converted from the Atom file-icons 2.1.47
  rule table.
- Drop file names that Winc rejects when reading a manifest (`relative_path`
  forbids trailing dots): `.drawio.`, `tmac.` (shipped in 1.0.0) and
  `.yaspellerrc.`.
- Add `tools/overrides/lex.svg`, an svgo-optimised copy of the upstream Lex
  shape so it fits the 16 KiB per-icon limit; the other oversized shapes
  (GNU, OpenBSD, PointWise) are compacted by the builder itself.
- Note the upstream 64-entry cap (DEEIX-AI/Winc#2792); the 64-entry subset can
  still be built with `--limit 64`.

## 1.0.0

- First release. 63 colour SVG icons in 64 `fileIcons` entries, covering 857
  extensions and 521 complete file names converted from the Atom
  file-icons 2.1.47 rule table.
- Shapes come from file-icons/icons, MFixx, Devicons 1.8.0 and Octicons 2.4.0.
- Each icon is drawn in the colour of the rule that contributes most of its
  mappings; rules with complex regular expressions, path matching or dynamic
  detectors (hashbang, modeline, grammar, `.gitattributes`) are not convertible
  to the declarative format and are left to Winc's built-in icons.
