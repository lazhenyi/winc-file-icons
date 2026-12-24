#!/usr/bin/env node
// Builds plugins/file-icons from the Atom file-icons package data and SVG sources.
//
// Reads:
//   --atom      checkout of https://github.com/file-icons/atom (compiled rules + styles)
//   --icons     checkout of https://github.com/file-icons/icons (custom font SVGs + icons.tsv)
//   --mfixx     checkout of https://github.com/file-icons/MFixx (svg/ + charmap.md)
//   --devicons  legacy checkout of https://github.com/vorillaz/devicons v1.8.0 (!SVG/ + selection.json)
//   --octicons  checkout of https://github.com/primer/octicons v2.4.0 (svg/ + octicons.css)
//
// Writes plugins/file-icons/{plugin.json, icons/*.svg}. Nothing from the source repositories is executed.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, "..");

const args = {};
for (let i = 2; i < process.argv.length; i++) {
  const a = process.argv[i];
  if (a.startsWith("--")) {
    const key = a.slice(2);
    const next = process.argv[i + 1];
    if (next === undefined || next.startsWith("--")) args[key] = true;
    else { args[key] = next; i++; }
  }
}
const ATOM = path.resolve(args.atom ?? path.join(REPO, "../file-icons-atom"));
const ICONS = path.resolve(args.icons ?? path.join(REPO, "../file-icons-icons"));
const MFIXX = path.resolve(args.mfixx ?? path.join(REPO, "../_sources/mfixx"));
const DEVICONS = path.resolve(args.devicons ?? path.join(REPO, "../_sources/devicons-legacy"));
const OCTICONS = path.resolve(args.octicons ?? path.join(REPO, "../_sources/octicons"));
const OUT = path.resolve(args.out ?? path.join(REPO, "plugins/file-icons"));
const OVERRIDES = path.join(HERE, "overrides");
// Winc's manifest schema caps `fileIcons` at 64 entries, which is far fewer than the
// number of icons in file-icons/atom. The default build emits the full set (776 icons,
// 773 entries); pass `--limit 64` for the curated subset that fits the current schema.
const LIMIT = Number(args.limit ?? 1024);
const NAME_WEIGHT = Number(args["name-weight"] ?? 1);
const REPORT_ONLY = args["report-only"] === true;
const MAX_BYTES = 16 * 1024;

const log = (...a) => console.log(...a);

// ---------------------------------------------------------------------------
// 1. Regular-expression subset expansion
// ---------------------------------------------------------------------------

const EXPAND_LIMIT = 500;

/** Expand the simple regex subset used by file-icons rules into literal strings. Returns null when unsupported. */
function expand(src) {
  let i = 0;
  function parseSeq(stop) {
    let alts = [[]];
    const flat = (x) => (Array.isArray(x) ? x.map(flat).join("") : x);
    const pushAll = (piece) => {
      const next = [];
      for (const a of alts) for (const p of piece) next.push(a.concat([flat(p)]));
      alts = next;
      if (alts.length > EXPAND_LIMIT) throw new Error("too many alternatives");
    };
    while (i < src.length) {
      const ch = src[i];
      if (stop && ch === stop) break;
      if (ch === "|") { i++; return alts.concat(parseSeq(stop)); }
      let atoms;
      if (ch === "(") {
        i++;
        if (src.startsWith("?:", i)) i += 2;
        else if (src[i] === "?") throw new Error("lookaround");
        const inner = parseSeq(")");
        if (src[i] !== ")") throw new Error("unbalanced group");
        i++;
        atoms = inner;
      } else if (ch === "[") {
        i++;
        let neg = false;
        if (src[i] === "^") { neg = true; i++; }
        const chars = [];
        while (src[i] !== "]") {
          let c = src[i];
          if (c === undefined) throw new Error("unbalanced class");
          if (c === "\\") { i++; c = src[i]; if ("dwsSbB".includes(c)) throw new Error("class escape"); }
          if (src[i + 1] === "-" && src[i + 2] !== "]") {
            const from = c.charCodeAt(0), to = src[i + 2].charCodeAt(0);
            if (to < from || to - from > 20) throw new Error("range");
            for (let k = from; k <= to; k++) chars.push(String.fromCharCode(k));
            i += 3;
          } else { chars.push(c); i++; }
        }
        i++;
        if (neg) throw new Error("negated class");
        atoms = [...new Set(chars)].map((c) => [c]);
      } else if (ch === "\\") {
        i++;
        const c = src[i++];
        if ("dwsSbB".includes(c)) throw new Error("class escape");
        if (/[1-9]/.test(c)) throw new Error("backreference");
        if ("xu0".includes(c)) throw new Error("hex escape");
        atoms = [[c]];
      } else if (".*+{}".includes(ch) || ch === ")") {
        throw new Error("unsupported " + ch);
      } else if (ch === "^" || ch === "$") {
        i++;
        atoms = [[""]];
      } else {
        i++;
        atoms = [[ch]];
      }
      if (src[i] === "?") { i++; atoms = atoms.concat([[""]]); }
      else if ("*+{".includes(src[i])) throw new Error("quantifier");
      pushAll(atoms);
    }
    return alts;
  }
  try {
    return parseSeq(null).map((x) => x.join(""));
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------------------
// 2. Read file-icons/atom data
// ---------------------------------------------------------------------------

/** Parse lib/icons/.icondb.js as text. Returns fileIcons rules sorted by priority (as the compiler emitted them). */
function readRules() {
  const lines = fs.readFileSync(path.join(ATOM, "lib/icons/.icondb.js"), "utf8").split(/\r?\n/);
  const start = lines.findIndex((l) => l.startsWith('[[["lock-icon"'));
  const end = lines.findIndex((l, i) => i > start && l.startsWith("[["));
  if (start < 0 || end < 0) throw new Error("Unexpected .icondb.js layout");
  const rules = [];
  for (let n = start; n < end; n++) {
    const line = lines[n];
    const m = line.match(/^\["((?:[^"\\]|\\.)+)",\[([^\]]*)\],\//);
    if (!m) continue;
    let i = m[0].length, re = "", inClass = false;
    for (; i < line.length; i++) {
      const c = line[i];
      if (c === "\\") { re += c + line[i + 1]; i++; continue; }
      if (c === "[") inClass = true;
      else if (c === "]") inClass = false;
      if (c === "/" && !inClass) break;
      re += c;
    }
    const fm = line.slice(i + 1).match(/^([a-z]*)((?:,.*)?)\],?\s*$/);
    if (!fm) throw new Error(`Cannot parse rule at line ${n + 1}`);
    const fields = fm[2] ? fm[2].slice(1).split(",") : [];
    const colours = m[2].split(",").map((c) => {
      const t = c.trim();
      return t === "null" ? null : JSON.parse(t);
    });
    const icon = m[1].replace(/-icon$/, "");
    const matchPath = fields[1] === "true";
    rules.push({ order: rules.length, icon, colour: colours[0] ?? colours[1] ?? null, re, flags: fm[1], matchPath });
  }
  return rules;
}

/** Parse styles/icons.less: icon class -> { font, code } where code is the glyph codepoint in upper-case hex. */
function readIconMeta() {
  const less = fs.readFileSync(path.join(ATOM, "styles/icons.less"), "utf8").split(/\r?\n/);
  const fonts = { octicons: "Octicons", fa: "FontAwesome", mf: "Mfizz", devicons: "Devicons", fi: "file-icons" };
  const sectionFont = { octicons: "Octicons", fontawesome: "FontAwesome", mfizz: "Mfizz", devicons: "Devicons", "custom file icons": "file-icons" };
  const meta = new Map();
  let section = null;
  for (const line of less) {
    const header = line.trim().toLowerCase();
    if (header === "octicons" || header === "fontawesome" || header === "mfizz" || header === "devicons" || header === "custom file icons") {
      section = sectionFont[header];
      continue;
    }
    const m = line.match(/^\.([A-Za-z0-9_-]+)-icon:before\s*\{/);
    if (!m) continue;
    const glyph = line.match(/\.(octicons|fa|mf|devicons|fi)\s*;/);
    let font = glyph ? fonts[glyph[1]] : section;
    if (!font) continue;
    const content = line.match(/content:\s*"([^"]*)"/);
    if (!content) continue;
    let code = null;
    const hex = content[1].match(/^\\([0-9a-fA-F]+)$/);
    if (hex) code = hex[1].toUpperCase().padStart(4, "0");
    else if ([...content[1]].length === 1) code = content[1].codePointAt(0).toString(16).toUpperCase().padStart(4, "0");
    if (code) meta.set(m[1], { font, code });
  }
  return meta;
}

// ---------------------------------------------------------------------------
// 3. SVG source resolution
// ---------------------------------------------------------------------------

function readText(file) {
  return fs.readFileSync(file, "utf8");
}

/** file-icons font: icons.tsv column 5 (CSS class) -> column 4 (SVG file). */
function customResolver() {
  const svgDir = path.join(ICONS, "svg");
  const files = new Set(fs.readdirSync(svgDir));
  const map = new Map();
  for (const line of readText(path.join(ICONS, "icons.tsv")).split(/\r?\n/)) {
    if (!line || line.startsWith("#")) continue;
    const p = line.split("\t");
    if (p.length < 5) continue;
    const cls = p[4].replace(/-icon$/, "");
    const name = p[3];
    const actual = files.has(name) ? name : files.has(decodeURIComponent(name)) ? decodeURIComponent(name) : null;
    if (actual && !map.has(cls)) map.set(cls, path.join(svgDir, actual));
  }
  return (cls) => map.get(cls) ?? null;
}

/** MFixx: charmap.md lists each glyph's SVG and codepoint. */
function mfixxResolver() {
  const svgDir = path.join(MFIXX, "svg");
  const files = new Set(fs.readdirSync(svgDir));
  const map = new Map();
  const text = readText(path.join(MFIXX, "charmap.md"));
  for (const row of text.split(/<tr>/).slice(1)) {
    const href = row.match(/\/svg\/([^?"']+\.svg)/);
    const code = row.match(/<code>\\([0-9A-Fa-f]{2,6})<\/code>/);
    if (!href || !code) continue;
    const codeKey = code[1].toUpperCase().padStart(4, "0");
    if (files.has(href[1]) && !map.has(codeKey)) map.set(codeKey, path.join(svgDir, href[1]));
  }
  return (cls, code) => map.get(code) ?? null;
}

/** Devicons v1.8.0: selection.json gives codepoint -> glyph name; !SVG holds the SVGs. */
function deviconsResolver() {
  const svgDir = path.join(DEVICONS, "!SVG");
  const files = fs.readdirSync(svgDir);
  const byLower = new Map(files.map((f) => [f.toLowerCase(), f]));
  // Names whose SVG file uses a different name.
  const aliases = {
    ruby_on_rails: "ror",
    angular: "angular_simple",
    jquery: "jquery_logo",
    jquery_ui: "jquery_ui_logo",
  };
  const selection = JSON.parse(readText(path.join(DEVICONS, "selection.json")));
  const map = new Map();
  for (const item of selection.icons) {
    const name = item.properties.name;
    const code = item.properties.code.toString(16).toUpperCase().padStart(4, "0");
    const file = byLower.get(`${name}.svg`.toLowerCase()) ?? byLower.get(`${aliases[name] ?? ""}.svg`.toLowerCase());
    if (file && !map.has(code)) map.set(code, path.join(svgDir, file));
  }
  return (cls, code) => map.get(code) ?? null;
}

/** Octicons v2.4.0: octicons.css maps class names to codepoints; svg/<name>.svg holds the shapes. */
function octiconsResolver() {
  const svgDir = path.join(OCTICONS, "svg");
  const files = new Set(fs.readdirSync(svgDir));
  const map = new Map();
  const css = readText(path.join(OCTICONS, "octicons/octicons.css"));
  for (const m of css.matchAll(/\.octicon-([a-z0-9-]+):before\s*\{\s*content:\s*'\\([0-9a-fA-F]+)'/g)) {
    const code = m[2].toUpperCase().padStart(4, "0");
    const file = `${m[1]}.svg`;
    if (files.has(file) && !map.has(code)) map.set(code, path.join(svgDir, file));
  }
  return (cls, code) => map.get(code) ?? null;
}

function buildResolver() {
  const meta = readIconMeta();
  const resolvers = {
    "file-icons": customResolver(),
    Mfizz: mfixxResolver(),
    Devicons: deviconsResolver(),
    Octicons: octiconsResolver(),
  };
  const fonts = new Map();
  const resolve = (cls) => {
    const info = meta.get(cls);
    if (!info) return null;
    const fn = resolvers[info.font];
    if (!fn) return null;
    const file = fn(cls, info.code);
    if (!file) return null;
    if (!fonts.has(file)) fonts.set(file, info.font);
    return file;
  };
  return { meta, resolve, fonts };
}

// ---------------------------------------------------------------------------
// 4. Colours (Less palette from styles/colours.less, dark theme)
// ---------------------------------------------------------------------------

function hexToRgb(hex) {
  const v = hex.replace("#", "");
  return [parseInt(v.slice(0, 2), 16) / 255, parseInt(v.slice(2, 4), 16) / 255, parseInt(v.slice(4, 6), 16) / 255];
}
function rgbToHsl([r, g, b]) {
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h;
  if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
  else if (max === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  return [h / 6, s, l];
}
function hslToRgb([h, s, l]) {
  if (s === 0) return [l, l, l];
  const hue = (p, q, t) => {
    if (t < 0) t += 1;
    if (t > 1) t -= 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  return [hue(p, q, h + 1 / 3), hue(p, q, h), hue(p, q, h - 1 / 3)];
}
function toHex(rgb) {
  return "#" + rgb.map((v) => Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, "0")).join("");
}
const lighten = (hex, pct) => { const [h, s, l] = rgbToHsl(hexToRgb(hex)); return hslToRgb([h, s, Math.min(1, l + pct / 100)]); };
const darken = (hex, pct) => { const [h, s, l] = rgbToHsl(hexToRgb(hex)); return hslToRgb([h, s, Math.max(0, l - pct / 100)]); };
const saturate = (rgb, pct) => { const [h, s, l] = rgbToHsl(rgb); return hslToRgb([h, Math.min(1, s + pct / 100), l]); };

/** Returns colour-name -> hex for the palette classes in styles/colours.less as applied on a dark theme. */
function buildPalette() {
  const base = {
    red: "#ac4142", green: "#90a959", yellow: "#f4bf75", blue: "#6a9fb5", maroon: "#8f5536",
    purple: "#aa759f", orange: "#d28445", cyan: "#75b5aa", pink: "#ff00cc", grey: "#7f7f7f",
  };
  const palette = {};
  for (const [hue, hex] of Object.entries(base)) {
    palette[`medium-${hue}`] = hex;
    palette[`light-${hue}`] = toHex(lighten(hex, 15));
    palette[`dark-${hue}`] = toHex(darken(hex, 15));
  }
  // Rules that apply with the default dark tree-view background (#303030), see styles/colours.less and mixins.less.
  palette["dark-red"] = toHex(saturate(lighten(palette["dark-red"], 15), 15));
  palette["dark-maroon"] = toHex(saturate(lighten(palette["dark-maroon"], 8), 8));
  palette["dark-grey"] = toHex(lighten(palette["dark-grey"], 15));
  return palette;
}

// ---------------------------------------------------------------------------
// 5. Selection
// ---------------------------------------------------------------------------

// Winc validates extension and file name syntax when it reads a manifest.
function validExtension(ext) {
  return !ext.endsWith(" ") && ext.split(".").every((part) => part !== "" && !/[\x00-\x1f/\\:<>"|?*]/.test(part));
}

function validFileName(name) {
  if (name === "" || name.endsWith(".") || name.endsWith(" ") || /[\x00-\x1f\\:<>"|?*]/.test(name)) return false;
  const stem = name.split(".")[0].toUpperCase();
  if (["CON", "PRN", "AUX", "NUL"].includes(stem)) return false;
  return !["COM", "LPT"].some((prefix) => stem.startsWith(prefix) && /^[1-9¹²³]$/.test(stem.slice(prefix.length)));
}

function collectItems(rules, resolve) {
  const ext = new Map(), names = new Map();
  const stats = { rules: rules.length, extRules: 0, nameRules: 0, complex: 0, pathRules: 0 };
  for (const r of rules) {
    if (r.matchPath) { stats.pathRules++; continue; }
    const ex = expand(r.re);
    const aStart = r.re.startsWith("^"), aEnd = r.re.endsWith("$");
    if (!ex || ex.some((s) => s === "")) { stats.complex++; continue; }
    const cand = { cls: r.icon, colour: r.colour, order: r.order, hasSvg: !!resolve(r.icon) };
    if (aEnd && !aStart && ex.every((s) => s.startsWith(".") && s.length > 1)) {
      stats.extRules++;
      for (const s of ex) {
        const key = s.slice(1).toLowerCase();
        if (!validExtension(key)) continue;
        if (!ext.has(key)) ext.set(key, []);
        const list = ext.get(key);
        if (!list.some((c) => c.cls === cand.cls)) list.push(cand);
      }
    } else if (aEnd && aStart) {
      stats.nameRules++;
      for (const s of ex) {
        if (!validFileName(s)) continue;
        if (!names.has(s)) names.set(s, []);
        const list = names.get(s);
        if (!list.some((c) => c.cls === cand.cls)) list.push(cand);
      }
    } else {
      stats.complex++;
    }
  }
  const items = [];
  for (const [key, cands] of ext) items.push({ kind: "ext", key, cands });
  for (const [key, cands] of names) items.push({ kind: "name", key, cands });
  return { items, stats };
}

function selectItems(items, limit, nameWeight) {
  const selected = [];
  const selectedSet = new Set();
  const weight = (it) => (it.kind === "ext" ? 1 : nameWeight);
  const totalWeight = new Map();
  for (const it of items) {
    const first = it.cands.find((c) => c.hasSvg);
    if (first) totalWeight.set(first.cls, (totalWeight.get(first.cls) ?? 0) + weight(it));
  }
  while (selected.length < limit) {
    const gains = new Map();
    for (const it of items) {
      if (it.cands.some((c) => selectedSet.has(c.cls))) continue;
      const pick = it.cands.find((c) => c.hasSvg && !selectedSet.has(c.cls));
      if (pick) gains.set(pick.cls, (gains.get(pick.cls) ?? 0) + weight(it));
    }
    let best = null, bestGain = -1, bestTotal = -1;
    for (const [cls, gain] of gains) {
      const total = totalWeight.get(cls) ?? 0;
      if (gain > bestGain || (gain === bestGain && (total > bestTotal || (total === bestTotal && cls < best)))) {
        best = cls; bestGain = gain; bestTotal = total;
      }
    }
    if (!best) break;
    selected.push(best);
    selectedSet.add(best);
  }
  // Assign each item to the first selected candidate in rule order.
  const perIcon = new Map();
  for (const it of items) {
    const pick = it.cands.find((c) => selectedSet.has(c.cls));
    if (!pick) continue;
    if (!perIcon.has(pick.cls)) perIcon.set(pick.cls, { ext: [], names: [], colours: new Map() });
    const s = perIcon.get(pick.cls);
    if (it.kind === "ext") s.ext.push(it.key); else s.names.push(it.key);
    const key = pick.colour ?? "(default)";
    s.colours.set(key, (s.colours.get(key) ?? 0) + 1);
  }
  return { selected, perIcon };
}

// ---------------------------------------------------------------------------
// 6. SVG output
// ---------------------------------------------------------------------------

/** Formats a number with at most `dec` decimals, dropping redundant zeros. */
function formatNumber(value, dec) {
  let s = value.toFixed(dec);
  if (s.includes(".")) s = s.replace(/0+$/, "").replace(/\.$/, "");
  if (s === "-0") return "0";
  if (s.startsWith("0.")) return s.slice(1);
  if (s.startsWith("-0.")) return "-" + s.slice(2);
  return s;
}

/** Rounds the numbers of a path `d` value and drops separators that SVG does not require. */
function compactPathData(d, dec) {
  const token = /([MmLlHhVvCcSsQqTtAaZz])|(-?\d*\.?\d+(?:e[-+]?\d+)?)/gi;
  let out = "", prev = null, m;
  while ((m = token.exec(d))) {
    if (m[1]) { out += m[1]; prev = null; continue; }
    const s = formatNumber(parseFloat(m[2]), dec);
    if (prev === null || s[0] === "-" || (s[0] === "." && prev.includes("."))) out += s;
    else out += " " + s;
    prev = s;
  }
  return out;
}

function compactPaths(t, dec) {
  return t.replace(/\bd="([^"]*)"/g, (m, d) => `d="${compactPathData(d, dec)}"`);
}

function renderSvg(raw, hex, strict) {
  let t = raw;
  t = t.replace(/^\uFEFF/, "");
  t = t.replace(/<\?xml[\s\S]*?\?>/gi, "");
  t = t.replace(/<!DOCTYPE[\s\S]*?>/gi, "");
  t = t.replace(/<!--[\s\S]*?-->/g, "");
  t = t.replace(/<metadata[\s\S]*?<\/metadata>/gi, "");
  // Presentation properties in style attributes and <style> rules.
  t = t.replace(/\b(fill|stroke)(\s*:\s*)([^;}"']+)/gi, (m, prop, sep, value) =>
    /^(none|transparent|inherit|currentcolor|url\()/i.test(value.trim()) ? m : `${prop}${sep}${hex}`);
  // Presentation attributes.
  t = t.replace(/\b(fill|stroke)(\s*=\s*)(["'])(.*?)\3/gi, (m, prop, eq, q, value) =>
    /^(none|transparent|inherit|currentcolor|url\()/i.test(value.trim()) ? m : `${prop}${eq}${q}${hex}${q}`);
  // The parser understands pixel-less lengths best; keep numbers only.
  t = t.replace(/\b(width|height)(\s*=\s*)(["'])(\d+(?:\.\d+)?)px\3/gi, (m, p, eq, q, n) => `${p}${eq}${q}${n}${q}`);
  // Root fill makes shapes without their own fill inherit the icon colour.
  t = t.replace(/<svg\b([^>]*)>/i, (m, attrs) => (/\bfill\s*=/i.test(attrs) ? m : `<svg${attrs} fill="${hex}">`));
  // Minify.
  t = t.replace(/>\s+</g, "><").replace(/\s{2,}/g, " ").trim() + "\n";
  if (Buffer.byteLength(t) > MAX_BYTES) {
    // Drop precision from path coordinates and redundant separators until the file fits.
    for (const dec of [2, 1, 0]) {
      const shrunk = compactPaths(t, dec);
      if (Buffer.byteLength(shrunk) <= MAX_BYTES) return shrunk;
    }
    if (strict) throw new Error("SVG exceeds 16 KiB");
    return null;
  }
  return t;
}

// ---------------------------------------------------------------------------
// 7. Main
// ---------------------------------------------------------------------------

function main() {
  const rules = readRules();
  const { meta, resolve, fonts } = buildResolver();
  const { items, stats } = collectItems(rules, resolve);
  const pool = new Set();
  for (const r of rules) if (resolve(r.icon)) pool.add(r.icon);
  const poolFonts = {};
  for (const cls of pool) poolFonts[meta.get(cls).font] = (poolFonts[meta.get(cls).font] ?? 0) + 1;

  log(`rules: ${stats.rules} (extension ${stats.extRules}, exact name ${stats.nameRules}, complex regex ${stats.complex}, path ${stats.pathRules})`);
  log(`mappings: ${items.filter((i) => i.kind === "ext").length} extensions, ${items.filter((i) => i.kind === "name").length} file names`);
  log(`icons with an SVG source: ${pool.size}`, JSON.stringify(poolFonts));

  // An entry holds at most 128 extensions and 128 file names, so a large icon may need several entries.
  // Pick icons until the total entry count fits the 64-entry manifest limit.
  const chunks = (s) => Math.max(1, Math.ceil(s.ext.length / 128), Math.ceil(s.names.length / 128));
  let pickLimit = LIMIT, selection;
  for (;;) {
    selection = selectItems(items, pickLimit, NAME_WEIGHT);
    let slots = 0;
    for (const s of selection.perIcon.values()) slots += chunks(s);
    if (slots <= LIMIT) break;
    pickLimit -= slots - LIMIT;
  }
  const { selected, perIcon } = selection;
  let coveredItems = 0, coveredExt = 0, coveredNames = 0;
  for (const s of perIcon.values()) { coveredExt += s.ext.length; coveredNames += s.names.length; }
  coveredItems = coveredExt + coveredNames;
  const total = items.length;
  log(`selected ${selected.length} icons, covering ${coveredExt} extensions + ${coveredNames} file names = ${coveredItems}/${total} (${((coveredItems / total) * 100).toFixed(1)}%)`);

  // Colour per icon: majority colour among the mappings it receives.
  const palette = buildPalette();
  const entries = [];
  let overLimit = [];
  for (const cls of selected) {
    const s = perIcon.get(cls);
    if (!s) continue;
    const colour = [...s.colours.entries()].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))[0][0];
    const hex = colour === "(default)" ? "#cccccc" : palette[colour];
    if (!hex) throw new Error(`No palette colour for ${colour}`);
    const file = resolve(cls);
    if (s.ext.length > 128 || s.names.length > 128) overLimit.push(`${cls} (ext=${s.ext.length}, names=${s.names.length}) split across entries`);
    entries.push({
      cls, file, colour, hex, font: meta.get(cls).font,
      ext: [...new Set(s.ext)].sort(),
      names: [...new Set(s.names)].sort(),
    });
    if (args.verbose) log(`  ${cls.padEnd(22)} ${colour.padEnd(14)} ${hex} ${meta.get(cls).font.padEnd(10)} ext=${s.ext.length} names=${s.names.length}`);
  }
  if (overLimit.length) log("WARNING over per-entry limit:", overLimit.join("; "));

  const fontCounts = {};
  for (const e of entries) fontCounts[e.font] = (fontCounts[e.font] ?? 0) + 1;
  log("selected by font:", JSON.stringify(fontCounts));

  if (REPORT_ONLY) return;

  // Write icons.
  const iconsOut = path.join(OUT, "icons");
  fs.rmSync(iconsOut, { recursive: true, force: true });
  fs.mkdirSync(iconsOut, { recursive: true });
  const oversized = [];
  for (const e of entries) {
    // A few upstream shapes with thousands of path points only fit 16 KiB after an
    // external optimiser pass; those pre-optimised copies live in tools/overrides/.
    const override = path.join(OVERRIDES, `${e.cls}.svg`);
    const raw = readText(fs.existsSync(override) ? override : e.file);
    const svg = renderSvg(raw, e.hex, false);
    if (!svg) { oversized.push(e.cls); continue; }
    fs.writeFileSync(path.join(iconsOut, `${e.cls}.svg`), svg);
  }
  if (oversized.length) log("WARNING could not fit under 16 KiB:", oversized.join(", "));

  // plugin.json
  const manifest = {
    $schema: "https://winc.si/schema/plugin.schema.json",
    manifestVersion: 1,
    type: "declarative",
    id: "lazhenyi.file-icons",
    name: "File Icons",
    version: "1.1.0",
    winc: ">=0.3.1031",
    license: "MIT AND ISC",
    description: "Colourful file-type icons for the file tree, Git views, editor tabs, quick open and search results. A declarative port of the Atom file-icons package.",
    contributes: {
      fileIcons: entries
        .filter((e) => !oversized.includes(e.cls))
        .sort((a, b) => (a.cls < b.cls ? -1 : 1))
        .flatMap((e) => {
          const icon = `icons/${e.cls}.svg`;
          const parts = Math.max(1, Math.ceil(e.ext.length / 128), Math.ceil(e.names.length / 128));
          const items = [];
          for (let i = 0; i < parts; i++) {
            const item = { icon };
            const exts = e.ext.slice(i * 128, (i + 1) * 128);
            const names = e.names.slice(i * 128, (i + 1) * 128);
            if (exts.length) item.extensions = exts;
            if (names.length) item.fileNames = names;
            items.push(item);
          }
          return items;
        }),
    },
  };
  if (manifest.contributes.fileIcons.length > LIMIT) throw new Error("Manifest exceeds the entry limit");
  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(path.join(OUT, "plugin.json"), JSON.stringify(manifest, null, 2) + "\n");
  log(`wrote ${manifest.contributes.fileIcons.length} entries to ${path.relative(REPO, path.join(OUT, "plugin.json"))}`);
}

main();
