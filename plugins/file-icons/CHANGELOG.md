# Changelog

## 1.0.0

- First release. 63 colour SVG icons in 64 `fileIcons` entries, covering 857
  extensions and 521 complete file names converted from the Atom
  file-icons 2.1.47 rule table.
- Shapes come from file-icons/icons, MFixx, Devicons 1.8.0 and Octicons 2.4.0.
- Each icon is drawn in the colour of the rule that contributes most of its
  mappings; rules with complex regular expressions, path matching or dynamic
  detectors (hashbang, modeline, grammar, `.gitattributes`) are not convertible
  to the declarative format and are left to Winc's built-in icons.
