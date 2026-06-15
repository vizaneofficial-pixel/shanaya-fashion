/**
 * setup.js — copies generated product images from the Antigravity artifact
 * directory into the project's images/ folder.
 * Run once before deploying: node scripts/setup.js
 */
const fs   = require('fs');
const path = require('path');

const ARTIFACT_DIR = path.join(
  process.env.APPDATA || '',
  '..',
  '.gemini', 'antigravity-ide', 'brain',
  '0f5e2dd4-b8fb-431c-a94d-2178187e4334'
);

const IMAGES_DIR = path.join(__dirname, '..', 'images');

const MAP = {
  'kurti_teal_floral_1781457582361.png':     'kurti1.png',
  'kurti_mint_silk_1781457594869.png':        'kurti2.png',
  'kurti_rust_bandhani_1781457608277.png':   'kurti3.png',
  'kurti_dusty_rose_1781457621472.png':       'kurti4.png',
  'kurti_marigold_anarkali_1781457635636.png':'kurti5.png',
};

if (!fs.existsSync(IMAGES_DIR)) fs.mkdirSync(IMAGES_DIR, { recursive: true });

let copied = 0;
for (const [src, dst] of Object.entries(MAP)) {
  const srcPath = path.join(ARTIFACT_DIR, src);
  const dstPath = path.join(IMAGES_DIR, dst);
  if (fs.existsSync(srcPath)) {
    fs.copyFileSync(srcPath, dstPath);
    console.log(`✓  ${src}  →  images/${dst}`);
    copied++;
  } else {
    console.warn(`⚠  Not found: ${srcPath}`);
    console.warn(`   Please manually copy an image to images/${dst}`);
  }
}

console.log(`\n${copied}/${Object.keys(MAP).length} images copied.`);
if (copied < Object.keys(MAP).length) {
  console.log('\nFallback: The site will still work — missing images show a teal placeholder.');
}
