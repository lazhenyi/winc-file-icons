#!/usr/bin/env node
// Builds plugins/file-icons from Atom Material Icons (AtomMaterialUI/a-file-icon-idea).
//
// Reads:
//   --source  checkout of https://github.com/AtomMaterialUI/a-file-icon-idea with its
//             iconGenerator submodule (icon_associations.json, folder_associations.json
//             and assets/icons/{files,folders}/*.svg). Passing either the repository
//             root or its iconGenerator folder works.
//
// Writes plugins/file-icons/{plugin.json, icons/{files,folders}/*.svg}. Nothing from the
// source repository is executed.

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

let SOURCE = path.resolve(args.source ?? path.join(REPO, "../_sources/a-file-icon-idea/iconGenerator"));
if (!fs.existsSync(path.join(SOURCE, "icon_associations.json"))) {
  const nested = path.join(SOURCE, "iconGenerator");
  if (fs.existsSync(path.join(nested, "icon_associations.json"))) SOURCE = nested;
}
const OUT = path.resolve(args.out ?? path.join(REPO, "plugins/file-icons"));
const REPORT_ONLY = args["report-only"] === true;
const VERBOSE = args.verbose === true;
const MAX_NAMES = 128;
const MAX_BYTES = 16 * 1024;
const FILES_SRC = path.join(SOURCE, "assets/icons/files");
const FOLDERS_SRC = path.join(SOURCE, "assets/icons/folders");

const log = (...a) => console.log(...a);

function readJson(name) {
  return JSON.parse(fs.readFileSync(path.join(SOURCE, name), "utf8"));
}

// ---------------------------------------------------------------------------
// 1. Validation (mirrors Winc manifest checks)
// ---------------------------------------------------------------------------

function validExtension(ext) {
  return !ext.endsWith(" ") && ext.split(".").every((part) => part !== "" && !/[\x00-\x1f/\\:<>"|?*]/.test(part));
}

function validFileName(name) {
  if (name === "" || name.endsWith(".") || name.endsWith(" ") || /[\x00-\x1f\\:<>"|?*]/.test(name)) return false;
  const stem = name.split(".")[0].toUpperCase();
  if (["CON", "PRN", "AUX", "NUL"].includes(stem)) return false;
  return !["COM", "LPT"].some((prefix) => stem.startsWith(prefix) && /^[1-9¹²³]$/.test(stem.slice(prefix.length)));
}

const priorityOf = (rule) => {
  const value = Number(rule.priority);
  return Number.isFinite(value) ? value : 0;
};

// ---------------------------------------------------------------------------
// 2. Associations
// ---------------------------------------------------------------------------

/** Add `key` for `entry`, keeping the highest priority and the first rule on ties. */
function offer(best, key, entry) {
  const previous = best.get(key);
  if (!previous || entry.priority > previous.priority) best.set(key, entry);
}

/** Convert file associations to literal extensions and complete file names. */
function collectFiles(rules, available) {
  const extensions = new Map();
  const names = new Map();
  let skippedRules = 0, skippedTokens = 0;
  for (const rule of rules) {
    // Rules that match a path contain a slash in their pattern; Winc matches names only.
    if (String(rule.pattern).includes("/")) { skippedRules++; continue; }
    const icon = String(rule.icon).split("/").pop();
    if (!icon || !available.has(icon)) { skippedRules++; continue; }
    const priority = priorityOf(rule);
    let used = false;
    for (const raw of String(rule.fileNames || "").split(",")) {
      const token = raw.trim();
      if (!token) continue;
      if (/^\*\.[^*/]+$/.test(token)) {
        const ext = token.slice(2).toLowerCase();
        if (!validExtension(ext)) { skippedTokens++; continue; }
        offer(extensions, ext, { icon, priority });
        used = true;
      } else if (!token.includes("*") && !token.includes("/")) {
        if (!validFileName(token)) { skippedTokens++; continue; }
        offer(names, token, { icon, priority });
        used = true;
      } else {
        skippedTokens++;
      }
    }
    if (!used) skippedRules++;
  }
  return { extensions, names, skippedRules, skippedTokens };
}

/** Convert folder associations to complete folder names. */
function collectFolders(rules, available) {
  const folders = new Map();
  let skippedTokens = 0;
  for (const rule of rules) {
    if (String(rule.pattern).includes("/")) continue;
    const icon = String(rule.icon).split("/").pop();
    if (!icon || !available.has(icon)) continue;
    const priority = priorityOf(rule);
    for (const raw of String(rule.folderNames || "").split(",")) {
      const name = raw.trim();
      if (!name) continue;
      if (!validFileName(name)) { skippedTokens++; continue; }
      offer(folders, name, { icon, priority });
    }
  }
  return { folders, skippedTokens };
}

// ---------------------------------------------------------------------------
// 3. SVG output
// ---------------------------------------------------------------------------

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

/** Strip markup boilerplate, custom data attributes and redundant whitespace. */
function prepareSvg(raw) {
  let t = raw;
  t = t.replace(/^\uFEFF/, "");
  t = t.replace(/<\?xml[\s\S]*?\?>/gi, "");
  t = t.replace(/<!DOCTYPE[\s\S]*?>/gi, "");
  t = t.replace(/<!--[\s\S]*?-->/g, "");
  t = t.replace(/<metadata[\s\S]*?<\/metadata>/gi, "");
  t = t.replace(/\sdata-[A-Za-z0-9_-]+\s*=\s*("[^"]*"|'[^']*')/g, "");
  t = t.replace(/>\s+</g, "><").replace(/\s{2,}/g, " ").trim() + "\n";
  if (Buffer.byteLength(t) > MAX_BYTES) {
    for (const dec of [2, 1, 0]) {
      const shrunk = compactPaths(t, dec);
      if (Buffer.byteLength(shrunk) <= MAX_BYTES) return shrunk;
    }
    return null;
  }
  return t;
}

// ---------------------------------------------------------------------------
// 4. Main
// ---------------------------------------------------------------------------

function main() {
  const fileAvailable = new Set(fs.readdirSync(FILES_SRC).filter((f) => f.endsWith(".svg")));
  const folderAvailable = new Set(fs.readdirSync(FOLDERS_SRC).filter((f) => f.endsWith(".svg")));

  const fileAssociations = readJson("icon_associations.json").associations.associations.regex.map((x) => x.value);
  const folderAssociations = readJson("folder_associations.json").associations.associations.regex.map((x) => x.value);

  const { extensions, names, skippedRules, skippedTokens: fileSkipped } = collectFiles(fileAssociations, fileAvailable);
  const { folders, skippedTokens: folderSkipped } = collectFolders(folderAssociations, folderAvailable);

  // Group the chosen file mappings by icon.
  const fileIcons = new Map();
  const fileGroup = (icon) => {
    if (!fileIcons.has(icon)) fileIcons.set(icon, { extensions: [], names: [] });
    return fileIcons.get(icon);
  };
  for (const [ext, { icon }] of extensions) fileGroup(icon).extensions.push(ext);
  for (const [name, { icon }] of names) fileGroup(icon).names.push(name);
  for (const entry of fileIcons.values()) {
    entry.extensions = [...new Set(entry.extensions)].sort();
    entry.names = [...new Set(entry.names)].sort();
  }

  // A folder named after an SVG icon uses that icon too. Folder associations win, then
  // folder icon names, then file icon names.
  for (const icon of [...folderAvailable].sort()) {
    const base = icon.replace(/\.svg$/, "");
    if (validFileName(base) && !folders.has(base)) folders.set(base, { icon, priority: -1 });
  }
  for (const icon of [...fileIcons.keys()].sort()) {
    const base = icon.replace(/\.svg$/, "");
    if (validFileName(base) && !folders.has(base)) folders.set(base, { icon, priority: -1, file: true });
  }

  const folderIcons = new Map();
  for (const [name, { icon, file }] of folders) {
    if (!folderIcons.has(icon)) folderIcons.set(icon, { names: [], file: !!file });
    folderIcons.get(icon).names.push(name);
  }
  for (const entry of folderIcons.values()) entry.names = [...new Set(entry.names)].sort();

  const chunks = (entry) => Math.max(1, Math.ceil(entry.extensions.length / MAX_NAMES), Math.ceil(entry.names.length / MAX_NAMES));
  let fileEntries = 0;
  for (const entry of fileIcons.values()) fileEntries += chunks(entry);
  let folderEntries = 0;
  for (const entry of folderIcons.values()) folderEntries += Math.max(1, Math.ceil(entry.names.length / MAX_NAMES));

  log(`file associations: ${fileAssociations.length} rules (${skippedRules} skipped, ${fileSkipped} tokens dropped)`);
  log(`file mappings: ${extensions.size} extensions, ${names.size} file names in ${fileEntries} entries over ${fileIcons.size} icons`);
  log(`folder associations: ${folderAssociations.length} rules (${folderSkipped} tokens dropped)`);
  log(`folder mappings: ${folders.size} folder names in ${folderEntries} entries over ${folderIcons.size} icons`);

  if (REPORT_ONLY) return;

  const iconsOut = path.join(OUT, "icons");
  fs.rmSync(iconsOut, { recursive: true, force: true });
  fs.mkdirSync(path.join(iconsOut, "files"), { recursive: true });
  fs.mkdirSync(path.join(iconsOut, "folders"), { recursive: true });

  const fileIconsOut = path.join(iconsOut, "files");
  const oversizedFiles = new Set();
  let fileBytes = 0;
  for (const icon of [...fileIcons.keys()].sort()) {
    const svg = prepareSvg(fs.readFileSync(path.join(FILES_SRC, icon), "utf8"));
    if (svg === null) { oversizedFiles.add(icon); continue; }
    fs.writeFileSync(path.join(fileIconsOut, icon), svg);
    fileBytes += Buffer.byteLength(svg);
    if (VERBOSE) log(`  files/${icon} ${Buffer.byteLength(svg)} B`);
  }
  if (oversizedFiles.size) log(`WARNING file icons over 16 KiB dropped: ${[...oversizedFiles].sort().join(", ")}`);
  log(`file SVGs written: ${fileIcons.size - oversizedFiles.size}, ${(fileBytes / 1024).toFixed(0)} KiB`);

  const folderOversized = new Set();
  let folderBytes = 0;
  for (const icon of [...folderIcons.keys()].sort()) {
    const entry = folderIcons.get(icon);
    if (entry.file && oversizedFiles.has(icon)) { folderOversized.add(icon); continue; }
    const source = entry.file ? path.join(FILES_SRC, icon) : path.join(FOLDERS_SRC, icon);
    const outDir = entry.file ? fileIconsOut : path.join(iconsOut, "folders");
    const svg = prepareSvg(fs.readFileSync(source, "utf8"));
    if (svg === null) { folderOversized.add(icon); continue; }
    if (!entry.file) { fs.writeFileSync(path.join(outDir, icon), svg); folderBytes += Buffer.byteLength(svg); }
    if (VERBOSE) log(`  folders/${icon}${entry.file ? " (file icon)" : ""}`);
  }
  if (folderOversized.size) log(`WARNING folder icons over 16 KiB dropped: ${[...folderOversized].sort().join(", ")}`);
  log(`folder SVGs written: ${folderIcons.size - folderOversized.size}, ${(folderBytes / 1024).toFixed(0)} KiB`);

  const fileIconsEntries = [...fileIcons.keys()].sort().flatMap((icon) => {
    if (oversizedFiles.has(icon)) return [];
    const entry = fileIcons.get(icon);
    const iconPath = `icons/files/${icon}`;
    const parts = chunks(entry);
    const items = [];
    for (let i = 0; i < parts; i++) {
      const item = { icon: iconPath };
      const exts = entry.extensions.slice(i * MAX_NAMES, (i + 1) * MAX_NAMES);
      const fileNames = entry.names.slice(i * MAX_NAMES, (i + 1) * MAX_NAMES);
      if (exts.length) item.extensions = exts;
      if (fileNames.length) item.fileNames = fileNames;
      items.push(item);
    }
    return items;
  });

  const directoryIconsEntries = [...folderIcons.keys()].sort().flatMap((icon) => {
    if (folderOversized.has(icon)) return [];
    const entry = folderIcons.get(icon);
    const iconPath = `icons/${entry.file ? "files" : "folders"}/${icon}`;
    const parts = Math.max(1, Math.ceil(entry.names.length / MAX_NAMES));
    const items = [];
    for (let i = 0; i < parts; i++) {
      items.push({ icon: iconPath, directoryNames: entry.names.slice(i * MAX_NAMES, (i + 1) * MAX_NAMES) });
    }
    return items;
  });

  const manifest = {
    $schema: "https://winc.si/schema/plugin.schema.json",
    manifestVersion: 1,
    type: "declarative",
    id: "lazhenyi.file-icons",
    name: "File Icons",
    version: "2.0.0",
    winc: ">=0.4.1",
    license: "MIT",
    description: "Colourful file and folder icons for the file tree, Git views, editor tabs, quick open and search results, based on Atom Material Icons.",
    contributes: {
      fileIcons: fileIconsEntries,
      directoryIcons: directoryIconsEntries,
    },
  };
  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(path.join(OUT, "plugin.json"), JSON.stringify(manifest, null, 2) + "\n");
  log(`wrote ${fileIconsEntries.length} file entries and ${directoryIconsEntries.length} directory entries to ${path.relative(REPO, path.join(OUT, "plugin.json"))}`);
}

main();
