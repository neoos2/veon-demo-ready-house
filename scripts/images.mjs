// Prepares client photos for the homepage: node scripts/images.mjs
// Sources: ../audit/img-src (main house, logo) and ../audit/img-src/objects (catalog photos, 800x600).
import sharp from "sharp";
import { mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const here = path.dirname(fileURLToPath(import.meta.url));
const src = path.resolve(here, "../../audit/img-src");
const out = path.resolve(here, "../public/img");
mkdirSync(out, { recursive: true });

async function emit(input, name, widths, crop, ratio) {
  for (const w of widths) {
    const h = Math.round(w * ratio);
    let img = sharp(input);
    if (crop) img = img.extract(crop);
    img = img.resize(w, h, { fit: "cover", position: "centre" });
    await img.clone().webp({ quality: 74 }).toFile(`${out}/${name}-${w}.webp`);
    await img.clone().avif({ quality: 52 }).toFile(`${out}/${name}-${w}.avif`);
  }
}

// Main house: vertical 3:4 crop on house + pool (desktop), wide strip (phone).
const hero = `${src}/home-hero.webp`;
await emit(hero, "hero-v", [480, 720], { left: 340, top: 0, width: 768, height: 1024 }, 4 / 3);
await emit(hero, "hero-h", [640, 960], { left: 0, top: 120, width: 1536, height: 864 }, 9 / 16);

// Catalog objects: 4:3 thumbnails.
const ids = ["249", "276", "25", "299", "288", "285", "298", "291", "294", "297"];
for (const id of ids) await emit(`${src}/objects/${id}.webp`, `obj-${id}`, [240, 480], null, 3 / 4);
// Previews from the catalog page-data (objects shown by the registry switches).
const more = ["286", "279", "280", "275", "272", "34", "250", "257", "258", "260", "264", "273", "262", "31"];
for (const id of more) await emit(`${src}/objects/${id}.jpg`, `obj-${id}`, [240, 480], null, 3 / 4);
// Larger frames: Hodosivka section (276) and video section (299, 16:9).
await emit(`${src}/objects/276.webp`, "hodos", [560, 800], null, 3 / 4);
await emit(`${src}/objects/299.webp`, "video", [560, 800], { left: 0, top: 60, width: 800, height: 450 }, 9 / 16);

// Logo (light and dark variants from the current header), transparent.
for (const v of ["light", "dark"]) {
  await sharp(`${src}/logo-${v}.png`).resize({ height: 112 }).webp({ quality: 90 }).toFile(`${out}/logo-${v}.webp`);
}
console.log("images ready in", out);

// Favicon: the house mark from the light logo.
await sharp(`${src}/logo-light.png`).extract({ left: 0, top: 0, width: 190, height: 214 }).resize(64, 64, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toFile(`${out}/favicon.png`);
