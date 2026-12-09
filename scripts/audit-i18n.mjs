import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const locales = ["fr", "en", "ar"];
const dicts = Object.fromEntries(
  locales.map((loc) => [
    loc,
    JSON.parse(fs.readFileSync(path.join(ROOT, "src/messages", `${loc}.json`), "utf8")),
  ])
);

function flattenKeys(obj, prefix = "") {
  const keys = [];
  for (const [k, v] of Object.entries(obj)) {
    const full = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === "object" && !Array.isArray(v)) {
      keys.push(...flattenKeys(v, full));
    } else {
      keys.push([full, String(v ?? "")]);
    }
  }
  return keys;
}

const baseEntries = flattenKeys(dicts.fr);
const baseMap = new Map(baseEntries);
const errors = [];

for (const loc of ["en", "ar"]) {
  const entries = flattenKeys(dicts[loc]);
  const map = new Map(entries);
  for (const [k] of baseMap) {
    if (!map.has(k)) {
      errors.push(`[${loc}] Missing key: ${k}`);
    } else if (!map.get(k).trim()) {
      errors.push(`[${loc}] Empty value for key: ${k}`);
    }
  }
  for (const [k] of map) {
    if (!baseMap.has(k)) {
      errors.push(`[${loc}] Extra key not in fr.json: ${k}`);
    }
  }
}

console.log(`i18n Audit: verified ${baseMap.size} translation keys across fr, en, ar.`);
if (errors.length > 0) {
  console.error("i18n Audit FAILED:\n" + errors.join("\n"));
  process.exit(1);
}
console.log("i18n Audit PASSED.");
