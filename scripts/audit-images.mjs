import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import sharp from "sharp";

const ROOT = process.cwd();
const part1 = fs.readFileSync(path.join(ROOT, "src/data/products-part1.ts"), "utf8");
const part2 = fs.readFileSync(path.join(ROOT, "src/data/products-part2.ts"), "utf8");

const imageRefs = [
  ...Array.from(part1.matchAll(/images:\s*\["([^"]+)"\]/g)).map((m) => m[1]),
  ...Array.from(part2.matchAll(/images:\s*\["([^"]+)"\]/g)).map((m) => m[1]),
];

const errors = [];
const pathSet = new Set();
const hashMap = new Map();
const ALLOWED_EXT = new Set([".webp", ".png", ".jpg", ".jpeg", ".avif"]);

for (const rel of imageRefs) {
  if (pathSet.has(rel)) {
    errors.push(`Repeated primary image path: ${rel}`);
  }
  pathSet.add(rel);

  const abs = path.join(ROOT, "public", rel.replace(/^\//, ""));
  if (!fs.existsSync(abs)) {
    errors.push(`Missing image file: ${abs}`);
    continue;
  }

  const ext = path.extname(abs).toLowerCase();
  if (!ALLOWED_EXT.has(ext)) {
    errors.push(`Unsupported image format (${ext}): ${rel}`);
  }

  const buf = fs.readFileSync(abs);
  if (buf.byteLength > 500 * 1024) {
    errors.push(`Oversized asset (${Math.round(buf.byteLength / 1024)}KB): ${rel}`);
  }

  const hash = crypto.createHash("sha256").update(buf).digest("hex");
  if (hashMap.has(hash)) {
    errors.push(`Duplicate image hash between ${rel} and ${hashMap.get(hash)}`);
  } else {
    hashMap.set(hash, rel);
  }

  const meta = await sharp(buf).metadata();
  if (!meta.width || !meta.height || meta.width < 200 || meta.height < 200) {
    errors.push(`Invalid dimensions (${meta.width}x${meta.height}) for ${rel}`);
  }
}

// Check hero assets
for (const heroRel of ["/images/hero/hero-flagship.webp", "/images/hero/promo-ecosystem.webp"]) {
  const abs = path.join(ROOT, "public", heroRel.replace(/^\//, ""));
  if (!fs.existsSync(abs)) {
    errors.push(`Missing hero image: ${heroRel}`);
  }
}

console.log(`Image Audit: checked ${imageRefs.length} product images + 2 hero images.`);
if (errors.length > 0) {
  console.error("Image Audit FAILED:\n" + errors.join("\n"));
  process.exit(1);
}
console.log("Image Audit PASSED: 0 missing, 0 duplicate paths, 0 duplicate hashes.");
