import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const part1 = fs.readFileSync(path.join(ROOT, "src/data/products-part1.ts"), "utf8");
const part2 = fs.readFileSync(path.join(ROOT, "src/data/products-part2.ts"), "utf8");
const catsRaw = fs.readFileSync(path.join(ROOT, "src/data/categories.ts"), "utf8");

const validCategories = Array.from(catsRaw.matchAll(/slug:\s*"([^"]+)"/g)).map((m) => m[1]);

function parseProducts(raw) {
  const blocks = raw.split(/\n  \{\n    id: "/g).slice(1);
  return blocks.map((b) => {
    const id = b.split('"')[0];
    const slug = b.match(/slug:\s*"([^"]+)"/)?.[1] ?? "";
    const category = b.match(/category:\s*"([^"]+)"/)?.[1] ?? "";
    const price = Number(b.match(/priceMad:\s*(\d+)/)?.[1] ?? 0);
    const image = b.match(/images:\s*\["([^"]+)"\]/)?.[1] ?? "";
    const hasFr = /fr:\s*"[^"]+"/.test(b);
    const hasAr = /ar:\s*"[^"]+"/.test(b);
    const hasEn = /en:\s*"[^"]+"/.test(b);
    return { id, slug, category, price, image, hasFr, hasAr, hasEn };
  });
}

const products = [...parseProducts(part1), ...parseProducts(part2)];
const errors = [];

if (products.length < 48) {
  errors.push(`Expected at least 48 products, found ${products.length}`);
}

const ids = new Set();
const slugs = new Set();

for (const p of products) {
  if (!p.id) errors.push("Product missing id");
  if (ids.has(p.id)) errors.push(`Duplicate product id: ${p.id}`);
  ids.add(p.id);

  if (!p.slug) errors.push(`Product ${p.id} missing slug`);
  if (slugs.has(p.slug)) errors.push(`Duplicate product slug: ${p.slug}`);
  slugs.add(p.slug);

  if (!validCategories.includes(p.category)) {
    errors.push(`Product ${p.id} has invalid category: ${p.category}`);
  }
  if (!p.price || p.price <= 0) {
    errors.push(`Product ${p.id} has invalid priceMad: ${p.price}`);
  }
  if (!p.image) {
    errors.push(`Product ${p.id} missing primary image`);
  }
  if (!p.hasFr || !p.hasAr || !p.hasEn) {
    errors.push(`Product ${p.id} missing localized text (fr/ar/en)`);
  }
}

console.log(`Catalog Audit: ${products.length} products, ${validCategories.length} categories.`);
if (errors.length > 0) {
  console.error("Catalog Audit FAILED:\n" + errors.join("\n"));
  process.exit(1);
}
console.log("Catalog Audit PASSED.");
