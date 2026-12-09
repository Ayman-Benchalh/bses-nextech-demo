import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const HERO_OUT = path.join(ROOT, "public", "images", "hero");
const PRODUCTS_OUT = path.join(ROOT, "public", "images", "products");

fs.mkdirSync(HERO_OUT, { recursive: true });
fs.mkdirSync(PRODUCTS_OUT, { recursive: true });

// 1. Convert generated hero/editorial JPGs to optimized WebP
const ARTIFACT_DIR =
  "C:\\Users\\ayman\\.gemini\\antigravity\\brain\\2ebb046f-556d-46f6-9a1c-bed843627197";

const heroSources = [
  {
    src: path.join(ARTIFACT_DIR, "hero_flagship_final_1796682199831.jpg"),
    dest: path.join(HERO_OUT, "hero-flagship.webp"),
    width: 1408,
  },
  {
    src: path.join(ARTIFACT_DIR, "promo_ecosystem_1796682149836.jpg"),
    dest: path.join(HERO_OUT, "promo-ecosystem.webp"),
    width: 1280,
  },
];

for (const item of heroSources) {
  if (fs.existsSync(item.src)) {
    await sharp(item.src)
      .resize({ width: item.width, withoutEnlargement: true })
      .webp({ quality: 86 })
      .toFile(item.dest);
    console.log(`Generated hero asset: ${path.relative(ROOT, item.dest)}`);
  } else {
    console.warn(`Missing source hero asset: ${item.src}`);
  }
}

// 2. Parse product slugs, categories, colors, and brands from src/data/products-part*.ts
function extractProductsFromFile(filePath) {
  const raw = fs.readFileSync(filePath, "utf8");
  const blocks = raw.split(/\n  \{\n    id: "/g).slice(1);
  return blocks.map((block) => {
    const id = block.split('"')[0];
    const slugMatch = block.match(/slug:\s*"([^"]+)"/);
    const catMatch = block.match(/category:\s*"([^"]+)"/);
    const brandMatch = block.match(/brand:\s*"([^"]+)"/);
    const modelMatch = block.match(/model:\s*"([^"]+)"/);
    const hexMatch = block.match(/colorHex:\s*"([^"]+)"/);
    return {
      id,
      slug: slugMatch?.[1] ?? id,
      category: catMatch?.[1] ?? "accessories",
      brand: brandMatch?.[1] ?? "NEXTECH",
      model: modelMatch?.[1] ?? id.toUpperCase(),
      colorHex: hexMatch?.[1] ?? "#397BFF",
    };
  });
}

const products = [
  ...extractProductsFromFile(path.join(ROOT, "src", "data", "products-part1.ts")),
  ...extractProductsFromFile(path.join(ROOT, "src", "data", "products-part2.ts")),
];

function hashIndex(str) {
  let h = 0;
  for (let i = 0; i < str.length; i += 1) {
    h = (h * 31 + str.charCodeAt(i)) >>> 0;
  }
  return h;
}

const ACCENTS = ["#397BFF", "#9D87FF", "#65D9F5", "#32C48D", "#60A5FA"];

function buildHardwareSvg(product, idx) {
  const h = hashIndex(product.slug);
  const accent = ACCENTS[h % ACCENTS.length];
  const accent2 = ACCENTS[(h + 2) % ACCENTS.length];
  const bodyColor = product.colorHex || "#263042";
  const angle = (idx % 5) * 4 - 8;

  let deviceMarkup = "";
  switch (product.category) {
    case "smartphones": {
      const isFold = product.slug.includes("fold");
      if (isFold) {
        deviceMarkup = `
          <g transform="translate(400,400) rotate(${angle * 0.4})">
            <rect x="-175" y="-215" width="350" height="430" rx="28" fill="#18202E" stroke="${bodyColor}" stroke-width="6"/>
            <rect x="-162" y="-202" width="324" height="404" rx="20" fill="url(#screenGrad)"/>
            <line x1="0" y1="-202" x2="0" y2="202" stroke="#0B0F19" stroke-width="3" opacity="0.5"/>
            <circle cx="0" cy="-180" r="5" fill="#0B0F19"/>
            <rect x="-95" y="-120" width="190" height="190" rx="95" fill="${accent}" opacity="0.18"/>
            <path d="M-80 60 Q 0 -80 90 40 T 140 -60" fill="none" stroke="${accent2}" stroke-width="4" opacity="0.7"/>
          </g>`;
      } else {
        deviceMarkup = `
          <g transform="translate(400,400) rotate(${angle * 0.5})">
            <rect x="-118" y="-242" width="236" height="484" rx="34" fill="#151C28" stroke="${bodyColor}" stroke-width="7"/>
            <rect x="-106" y="-230" width="212" height="460" rx="26" fill="url(#screenGrad)"/>
            <rect x="-34" y="-218" width="68" height="14" rx="7" fill="#0B0F19"/>
            <circle cx="-12" cy="-211" r="3.5" fill="#1E293B"/>
            <ellipse cx="0" cy="-30" rx="78" ry="120" fill="${accent}" opacity="0.22"/>
            <path d="M-86 80 C -20 -40, 40 120, 88 -50" fill="none" stroke="${accent2}" stroke-width="5" opacity="0.8"/>
            <rect x="-42" y="212" width="84" height="4" rx="2" fill="#F5F7FB" opacity="0.45"/>
            <!-- Side camera module hint -->
            <rect x="74" y="-190" width="66" height="110" rx="18" fill="#111722" stroke="${bodyColor}" stroke-width="2" opacity="0.95"/>
            <circle cx="96" cy="-164" r="13" fill="#0B0F19" stroke="${accent}" stroke-width="2"/>
            <circle cx="118" cy="-136" r="13" fill="#0B0F19" stroke="${accent2}" stroke-width="2"/>
            <circle cx="96" cy="-108" r="12" fill="#0B0F19" stroke="#64748B" stroke-width="2"/>
          </g>`;
      }
      break;
    }
    case "laptops": {
      deviceMarkup = `
        <g transform="translate(400,405)">
          <!-- Screen Lid -->
          <rect x="-245" y="-190" width="490" height="305" rx="16" fill="#151C28" stroke="${bodyColor}" stroke-width="6"/>
          <rect x="-232" y="-176" width="464" height="277" rx="8" fill="url(#screenGrad)"/>
          <circle cx="0" cy="-183" r="3" fill="#65D9F5" opacity="0.7"/>
          <path d="M-190 40 Q -40 -120 190 -20" fill="none" stroke="${accent}" stroke-width="5" opacity="0.75"/>
          <circle cx="60" cy="-50" r="85" fill="${accent2}" opacity="0.18"/>
          <!-- Base / Keyboard Deck -->
          <polygon points="-245,120 245,120 285,185 -285,185" fill="${bodyColor}" stroke="#334155" stroke-width="2"/>
          <rect x="-200" y="130" width="400" height="26" rx="4" fill="#0F1522" opacity="0.85"/>
          <rect x="-65" y="162" width="130" height="16" rx="3" fill="#1E293B" opacity="0.9"/>
          <rect x="-285" y="185" width="570" height="8" rx="4" fill="#0B0F19"/>
        </g>`;
      break;
    }
    case "tablets": {
      deviceMarkup = `
        <g transform="translate(400,400) rotate(${angle * 0.4})">
          <rect x="-215" y="-160" width="430" height="320" rx="22" fill="#161E2C" stroke="${bodyColor}" stroke-width="6"/>
          <rect x="-200" y="-145" width="400" height="290" rx="14" fill="url(#screenGrad)"/>
          <circle cx="0" cy="-152" r="3" fill="#64748B"/>
          <path d="M-160 60 C -70 -90, 60 80, 165 -60" fill="none" stroke="${accent}" stroke-width="6" opacity="0.85"/>
          <circle cx="-40" cy="-20" r="70" fill="${accent2}" opacity="0.22"/>
          <!-- Stylus -->
          <rect x="-150" y="180" width="300" height="14" rx="7" fill="${bodyColor}" stroke="${accent}" stroke-width="1.5"/>
          <polygon points="150,180 172,187 150,194" fill="${accent2}"/>
        </g>`;
      break;
    }
    case "headphones": {
      const isEarbuds = product.slug.includes("buds") || product.slug.includes("open-air");
      if (isEarbuds) {
        deviceMarkup = `
          <g transform="translate(400,405)">
            <!-- Charging Case -->
            <rect x="-110" y="-65" width="220" height="185" rx="48" fill="${bodyColor}" stroke="${accent}" stroke-width="3"/>
            <line x1="-110" y1="0" x2="110" y2="0" stroke="#0B0F19" stroke-width="4"/>
            <circle cx="0" cy="36" r="5" fill="${accent2}"/>
            <!-- Earbuds -->
            <ellipse cx="-145" cy="-70" rx="34" ry="42" fill="#1B2434" stroke="${accent}" stroke-width="3"/>
            <rect x="-155" y="-36" width="18" height="72" rx="9" fill="${bodyColor}"/>
            <ellipse cx="145" cy="-70" rx="34" ry="42" fill="#1B2434" stroke="${accent2}" stroke-width="3"/>
            <rect x="137" y="-36" width="18" height="72" rx="9" fill="${bodyColor}"/>
          </g>`;
      } else {
        deviceMarkup = `
          <g transform="translate(400,410)">
            <!-- Headband -->
            <path d="M-145 10 C -145 -185, 145 -185, 145 10" fill="none" stroke="${bodyColor}" stroke-width="26" stroke-linecap="round"/>
            <path d="M-145 10 C -145 -185, 145 -185, 145 10" fill="none" stroke="${accent}" stroke-width="3" opacity="0.6"/>
            <!-- Earcups -->
            <rect x="-185" y="-10" width="76" height="145" rx="34" fill="#161E2B" stroke="${bodyColor}" stroke-width="5"/>
            <rect x="-165" y="12" width="38" height="100" rx="19" fill="#0B0F19" stroke="${accent}" stroke-width="2"/>
            <rect x="109" y="-10" width="76" height="145" rx="34" fill="#161E2B" stroke="${bodyColor}" stroke-width="5"/>
            <rect x="127" y="12" width="38" height="100" rx="19" fill="#0B0F19" stroke="${accent2}" stroke-width="2"/>
          </g>`;
      }
      break;
    }
    case "smartwatches": {
      const isBand = product.slug.includes("band");
      deviceMarkup = `
        <g transform="translate(400,400)">
          <!-- Straps -->
          <rect x="${isBand ? -38 : -54}" y="-235" width="${isBand ? 76 : 108}" height="120" rx="16" fill="#1B2434" stroke="#2A3447" stroke-width="2"/>
          <rect x="${isBand ? -38 : -54}" y="115" width="${isBand ? 76 : 108}" height="120" rx="16" fill="#1B2434" stroke="#2A3447" stroke-width="2"/>
          <!-- Case -->
          <rect x="${isBand ? -52 : -105}" y="-125" width="${isBand ? 104 : 210}" height="250" rx="${isBand ? 36 : 44}" fill="${bodyColor}" stroke="${accent}" stroke-width="4"/>
          <rect x="${isBand ? -42 : -90}" y="-110" width="${isBand ? 84 : 180}" height="220" rx="${isBand ? 28 : 34}" fill="#0B0F19"/>
          <!-- Dial Rings -->
          <circle cx="0" cy="0" r="${isBand ? 28 : 58}" fill="none" stroke="${accent}" stroke-width="7" stroke-dasharray="240 80"/>
          <circle cx="0" cy="0" r="${isBand ? 18 : 40}" fill="none" stroke="${accent2}" stroke-width="5" stroke-dasharray="150 90"/>
          <circle cx="0" cy="0" r="6" fill="#F5F7FB"/>
          <!-- Crown -->
          <rect x="${isBand ? 52 : 105}" y="-28" width="14" height="44" rx="5" fill="${accent}"/>
        </g>`;
      break;
    }
    case "gaming": {
      if (product.slug.includes("mouse")) {
        deviceMarkup = `
          <g transform="translate(400,400) rotate(${angle * 0.6})">
            <rect x="-92" y="-175" width="184" height="350" rx="88" fill="${bodyColor}" stroke="${accent}" stroke-width="4"/>
            <line x1="0" y1="-175" x2="0" y2="-40" stroke="#0B0F19" stroke-width="4"/>
            <rect x="-10" y="-135" width="20" height="48" rx="10" fill="${accent2}"/>
            <path d="M-60 95 Q 0 135 60 95" fill="none" stroke="${accent}" stroke-width="4"/>
          </g>`;
      } else if (product.slug.includes("handheld")) {
        deviceMarkup = `
          <g transform="translate(400,400)">
            <rect x="-265" y="-120" width="530" height="240" rx="52" fill="${bodyColor}" stroke="${accent}" stroke-width="4"/>
            <rect x="-165" y="-98" width="330" height="196" rx="12" fill="url(#screenGrad)"/>
            <circle cx="-215" cy="-35" r="24" fill="#0B0F19" stroke="${accent}" stroke-width="3"/>
            <circle cx="215" cy="30" r="24" fill="#0B0F19" stroke="${accent2}" stroke-width="3"/>
            <circle cx="215" cy="-42" r="10" fill="${accent}"/>
            <circle cx="-215" cy="40" r="10" fill="#64748B"/>
          </g>`;
      } else if (product.slug.includes("mic")) {
        deviceMarkup = `
          <g transform="translate(400,400)">
            <rect x="-56" y="-175" width="112" height="210" rx="54" fill="${bodyColor}" stroke="${accent}" stroke-width="4"/>
            <line x1="-52" y1="-80" x2="52" y2="-80" stroke="#0B0F19" stroke-width="4"/>
            <line x1="-52" y1="-110" x2="52" y2="-110" stroke="#0B0F19" stroke-width="4"/>
            <line x1="-52" y1="-140" x2="52" y2="-140" stroke="#0B0F19" stroke-width="4"/>
            <path d="M-85 -30 L-85 55 C-85 110 85 110 85 55 L85 -30" fill="none" stroke="#64748B" stroke-width="10" stroke-linecap="round"/>
            <rect x="-10" y="96" width="20" height="75" fill="#475569"/>
            <ellipse cx="0" cy="175" rx="95" ry="18" fill="#1E293B" stroke="${accent}" stroke-width="2"/>
          </g>`;
      } else {
        // Mechanical Keyboard / Deskmat / Controller
        deviceMarkup = `
          <g transform="translate(400,400) rotate(${angle * 0.3})">
            <rect x="-255" y="-110" width="510" height="220" rx="18" fill="${bodyColor}" stroke="${accent}" stroke-width="4"/>
            <rect x="-235" y="-90" width="470" height="180" rx="10" fill="#0B0F19"/>
            ${Array.from({ length: 4 })
              .map((_, row) =>
                Array.from({ length: 12 })
                  .map(
                    (__, col) =>
                      `<rect x="${-220 + col * 37}" y="${-76 + row * 40}" width="30" height="30" rx="5" fill="${
                        (row + col) % 5 === 0 ? accent : "#1E293B"
                      }" stroke="${accent2}" stroke-width="0.6" opacity="0.9"/>`
                  )
                  .join("")
              )
              .join("")}
          </g>`;
      }
      break;
    }
    case "monitors": {
      const isUltrawide = product.slug.includes("ultrawide");
      const w = isUltrawide ? 540 : 460;
      const x = -w / 2;
      deviceMarkup = `
        <g transform="translate(400,385)">
          <rect x="${x}" y="-165" width="${w}" height="275" rx="14" fill="#151C28" stroke="${bodyColor}" stroke-width="5"/>
          <rect x="${x + 12}" y="-153" width="${w - 24}" height="251" rx="8" fill="url(#screenGrad)"/>
          <path d="M${x + 40} 30 Q 0 -110 ${-x - 40} -10" fill="none" stroke="${accent}" stroke-width="6" opacity="0.8"/>
          <circle cx="0" cy="-35" r="75" fill="${accent2}" opacity="0.18"/>
          <!-- Stand -->
          <rect x="-22" y="110" width="44" height="75" fill="#2A3447"/>
          <polygon points="-110,185 110,185 135,205 -135,205" fill="#1E293B" stroke="${accent}" stroke-width="2"/>
        </g>`;
      break;
    }
    case "storage": {
      deviceMarkup = `
        <g transform="translate(400,400) rotate(${angle * 0.5})">
          <rect x="-150" y="-195" width="300" height="390" rx="28" fill="${bodyColor}" stroke="${accent}" stroke-width="4"/>
          <rect x="-125" y="-165" width="250" height="330" rx="16" fill="#0F1522"/>
          <line x1="-90" y1="-90" x2="90" y2="-90" stroke="${accent}" stroke-width="4"/>
          <line x1="-90" y1="-55" x2="90" y2="-55" stroke="${accent2}" stroke-width="4" opacity="0.7"/>
          <line x1="-90" y1="-20" x2="40" y2="-20" stroke="#64748B" stroke-width="4"/>
          <rect x="-35" y="105" width="70" height="16" rx="8" fill="${accent}" opacity="0.85"/>
        </g>`;
      break;
    }
    case "chargers": {
      deviceMarkup = `
        <g transform="translate(400,400)">
          <rect x="-125" y="-150" width="250" height="300" rx="28" fill="${bodyColor}" stroke="${accent}" stroke-width="4"/>
          <rect x="-75" y="-95" width="150" height="75" rx="12" fill="#0B0F19" stroke="${accent2}" stroke-width="2"/>
          <path d="M10 -80 L-12 -52 L4 -52 L-10 -32 L18 -60 L2 -60 Z" fill="${accent2}"/>
          <!-- USB-C ports -->
          <rect x="-65" y="25" width="48" height="18" rx="9" fill="#0B0F19" stroke="${accent}" stroke-width="2"/>
          <rect x="17" y="25" width="48" height="18" rx="9" fill="#0B0F19" stroke="${accent}" stroke-width="2"/>
          <rect x="-65" y="65" width="48" height="18" rx="9" fill="#0B0F19" stroke="${accent2}" stroke-width="2"/>
          <rect x="17" y="65" width="48" height="18" rx="9" fill="#0B0F19" stroke="#64748B" stroke-width="2"/>
        </g>`;
      break;
    }
    default: {
      // Accessories (dock, webcam, stand, cable)
      deviceMarkup = `
        <g transform="translate(400,400) rotate(${angle * 0.4})">
          <rect x="-210" y="-85" width="420" height="170" rx="24" fill="${bodyColor}" stroke="${accent}" stroke-width="4"/>
          <rect x="-185" y="-45" width="370" height="90" rx="12" fill="#0B0F19"/>
          <rect x="-150" y="-12" width="44" height="24" rx="6" fill="#1E293B" stroke="${accent}" stroke-width="2"/>
          <rect x="-85" y="-12" width="44" height="24" rx="6" fill="#1E293B" stroke="${accent}" stroke-width="2"/>
          <rect x="-20" y="-12" width="44" height="24" rx="6" fill="#1E293B" stroke="${accent2}" stroke-width="2"/>
          <circle cx="90" cy="0" r="14" fill="${accent}" opacity="0.8"/>
          <circle cx="140" cy="0" r="8" fill="#32C48D"/>
        </g>`;
      break;
    }
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" viewBox="0 0 800 800">
  <defs>
    <radialGradient id="bgGlow" cx="50%" cy="45%" r="55%">
      <stop offset="0%" stop-color="${accent}" stop-opacity="0.22"/>
      <stop offset="60%" stop-color="#121826" stop-opacity="0.95"/>
      <stop offset="100%" stop-color="#0B0F19" stop-opacity="1"/>
    </radialGradient>
    <linearGradient id="screenGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0F172A"/>
      <stop offset="50%" stop-color="#1E293B"/>
      <stop offset="100%" stop-color="#0B1120"/>
    </linearGradient>
    <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
      <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#397BFF" stroke-width="0.6" opacity="0.12"/>
    </pattern>
  </defs>
  <rect width="800" height="800" fill="#0B0F19"/>
  <rect width="800" height="800" fill="url(#grid)"/>
  <circle cx="400" cy="390" r="320" fill="url(#bgGlow)"/>
  <ellipse cx="400" cy="645" rx="210" ry="26" fill="#000000" opacity="0.45"/>
  ${deviceMarkup}
  <!-- Unique subtle geometric index marker per product -->
  <circle cx="${70 + (idx % 7) * 8}" cy="730" r="4" fill="${accent}" opacity="0.65"/>
  <circle cx="${90 + (idx % 5) * 8}" cy="730" r="4" fill="${accent2}" opacity="0.45"/>
</svg>`;
}

for (let i = 0; i < products.length; i += 1) {
  const product = products[i];
  const svg = buildHardwareSvg(product, i);
  const outPath = path.join(PRODUCTS_OUT, `${product.slug}.webp`);
  await sharp(Buffer.from(svg)).webp({ quality: 88 }).toFile(outPath);
}

console.log(`Generated ${products.length} unique 800x800 WebP product images.`);
