# Changelog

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
