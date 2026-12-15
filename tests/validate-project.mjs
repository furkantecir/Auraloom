import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const root = path.resolve(import.meta.dirname, "..");
const errors = [];

function assert(cond, msg) {
  if (!cond) errors.push(msg);
}

function read(rel) {
  return fs.readFileSync(path.join(root, rel), "utf8");
}

function flattenKeys(obj, prefix = "") {
  let out = [];
  for (const [k, v] of Object.entries(obj)) {
    const p = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === "object" && !Array.isArray(v)) {
      out = out.concat(flattenKeys(v, p));
    } else {
      out.push(p);
    }
  }
  return out.sort();
}

function parseIni(text) {
  const sections = {};
  let current = null;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith(";") || line.startsWith("#")) continue;
    if (line.startsWith("[") && line.endsWith("]")) {
      current = line.slice(1, -1).trim();
      sections[current] = {};
      continue;
    }
    const idx = line.indexOf("=");
    if (idx > 0 && current) {
      sections[current][line.slice(0, idx).trim()] = line.slice(idx + 1).trim();
    }
  }
  return sections;
}

function hexLuminance(hex) {
  const clean = hex.replace(/^#/, "");
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const conv = (c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * conv(r) + 0.7152 * conv(g) + 0.0722 * conv(b);
}

function contrastRatio(hex1, hex2) {
  const l1 = hexLuminance(hex1);
  const l2 = hexLuminance(hex2);
  const [hi, lo] = l1 > l2 ? [l1, l2] : [l2, l1];
  return (hi + 0.05) / (lo + 0.05);
}

// 1. JSON & localization key parity
const tr = JSON.parse(read("shared/localization/tr-TR.json"));
const en = JSON.parse(read("shared/localization/en-US.json"));
assert(JSON.stringify(flattenKeys(tr)) === JSON.stringify(flattenKeys(en)), "tr-TR.json and en-US.json key parity mismatch");

for (const tokenFile of ["vinyl.json", "cupid.json", "neumorphic.json"]) {
  JSON.parse(read(`shared/design-tokens/${tokenFile}`));
}

// 2. Desktop color.ini validation (Vinyl + Cupid)
const expectedDesktopKeys = [
  "text", "subtext", "main", "main-elevated", "highlight", "highlight-elevated",
  "sidebar", "player", "card", "shadow", "selected-row", "button",
  "button-active", "button-disabled", "tab-active", "notification", "notification-error", "misc"
];

for (const [iniPath, section] of [
  ["desktop/themes/Vinyl/color.ini", "vinyl"],
  ["desktop/themes/Cupid/color.ini", "cupid"],
  ["desktop/themes/Neumorphic/color.ini", "neumorphic"]
]) {
  const parsed = parseIni(read(iniPath));
  assert(!!parsed[section], `${iniPath} missing [${section}] section`);
  if (parsed[section]) {
    for (const k of expectedDesktopKeys) {
      assert(/^[0-9A-Fa-f]{6}$/.test(parsed[section][k] || ""), `${iniPath} invalid/missing key: ${k}`);
    }
  }
}

// 3. Android color.ini validation + WCAG contrast checks (Vinyl + Cupid)
const morpheRoles = [
  "main", "main-elevated", "card", "highlight", "highlight-elevated",
  "text", "subtext", "button", "button-active", "on-button",
  "button-disabled", "selected-row", "tab-active", "notification", "notification-error", "shadow"
];

const androidChecks = [
  ["android/palettes/vinyl/color.ini", ["vinyl-obsidian", "vinyl-warm-slate"]],
  ["android/palettes/cupid/color.ini", ["cupid-plum-velvet", "cupid-blush-light"]],
  ["android/palettes/neumorphic/color.ini", ["neumorphic-sage-light", "neumorphic-pine-night"]]
];

for (const [iniPath, schemes] of androidChecks) {
  const parsed = parseIni(read(iniPath));
  for (const scheme of schemes) {
    const s = parsed[scheme];
    assert(!!s, `${iniPath} missing [${scheme}]`);
    if (!s) continue;
    for (const r of morpheRoles) {
      assert(/^[0-9A-Fa-f]{6}$/.test(s[r] || ""), `${iniPath} [${scheme}] invalid/missing role: ${r}`);
    }
    const textMain = contrastRatio(s.text, s.main);
    const subMain = contrastRatio(s.subtext, s.main);
    const onBtn = contrastRatio(s["on-button"], s.button);
    assert(textMain >= 10, `${iniPath} [${scheme}] text/main contrast too low: ${textMain.toFixed(2)}`);
    assert(subMain >= 5.5, `${iniPath} [${scheme}] subtext/main contrast too low: ${subMain.toFixed(2)}`);
    assert(onBtn >= 4.5, `${iniPath} [${scheme}] on-button/button contrast too low: ${onBtn.toFixed(2)}`);
    console.log(`Android [${scheme}] contrast -> text/main: ${textMain.toFixed(2)}:1, subtext/main: ${subMain.toFixed(2)}:1, on-button/button: ${onBtn.toFixed(2)}:1`);
  }
}

// 4. CSS balanced braces check
for (const cssRel of [
  "desktop/themes/Vinyl/user.css",
  "desktop/custom-apps/vinyl-home/style.css",
  "desktop/themes/Cupid/user.css",
  "desktop/custom-apps/cupid-player/style.css",
  "desktop/themes/Neumorphic/user.css",
  "desktop/custom-apps/neumorphic-player/style.css"
]) {
  const css = read(cssRel);
  const openBraces = (css.match(/\{/g) || []).length;
  const closeBraces = (css.match(/\}/g) || []).length;
  assert(openBraces === closeBraces, `${cssRel} unbalanced braces: ${openBraces} open vs ${closeBraces} close`);
  if (cssRel.includes("/themes/")) {
    assert(!/@keyframes/i.test(css) && !/animation\s*:[^;]*infinite/i.test(css), `${cssRel} must not contain infinite animations`);
  }
}

// 5. Custom App manifests & JS syntax checks
for (const mRel of [
  "desktop/custom-apps/vinyl-home/manifest.json",
  "desktop/custom-apps/cupid-player/manifest.json",
  "desktop/custom-apps/neumorphic-player/manifest.json"
]) {
  const manifest = JSON.parse(read(mRel));
  assert(!!manifest.name && !!manifest.name.tr && !!manifest.icon, `${mRel} missing required fields`);
}

for (const jsRel of [
  "desktop/themes/Vinyl/theme.js",
  "desktop/themes/Cupid/theme.js",
  "desktop/themes/Neumorphic/theme.js",
  "desktop/extensions/smt-theme-bundles.js",
  "desktop/extensions/theme-switcher.js",
  "desktop/custom-apps/vinyl-home/index.js",
  "desktop/custom-apps/cupid-player/index.js",
  "desktop/custom-apps/neumorphic-player/index.js"
]) {
  execFileSync(process.execPath, ["--check", path.join(root, jsRel)], { stdio: "inherit" });
}

// 6. Android PNG assets check (1080x2400)
for (const pngRel of ["android/assets/vinyl-bg.png", "android/assets/cupid-bg.png", "android/assets/neumorphic-bg.png"]) {
  const pngBuf = fs.readFileSync(path.join(root, pngRel));
  assert(pngBuf.subarray(0, 8).toString("hex") === "89504e470d0a1a0a", `${pngRel} invalid PNG signature`);
  const w = pngBuf.readUInt32BE(16);
  const h = pngBuf.readUInt32BE(20);
  assert(w === 1080 && h === 2400, `${pngRel} expected 1080x2400, got ${w}x${h}`);
  console.log(`${pngRel} verified: ${w}x${h}`);
}

// 7. Required docs check
for (const doc of [
  "ARCHITECTURE.md",
  "ANDROID-LIMITATIONS.md",
  "README.md",
  "MEMORY.md",
  "android/palettes/vinyl/README.tr.md",
  "android/palettes/cupid/README.tr.md",
  "android/palettes/neumorphic/README.tr.md"
]) {
  assert(fs.existsSync(path.join(root, doc)), `Missing required document: ${doc}`);
}

if (errors.length > 0) {
  console.error("VALIDATION FAILED:");
  for (const e of errors) console.error(" -", e);
  process.exit(1);
}

console.log("ALL PROJECT VALIDATION CHECKS PASSED.");
