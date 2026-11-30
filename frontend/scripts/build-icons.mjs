// Renders the PWA icons from the favicon artwork. Run after changing the logo:
//   node scripts/build-icons.mjs   (sharp comes with wrangler; the PNGs are committed)
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';

const out = fileURLToPath(new URL('../public/', import.meta.url));
const background = '#1c1712';

// Scaled around the center so maskable icons stay inside the safe zone.
const glyph = (scale = 1) => `
  <g transform="translate(32 32) scale(${scale}) translate(-32 -32)">
    <rect x="20" y="13" width="24" height="38" rx="2" fill="none" stroke="#f5f1e8" stroke-width="5" />
    <path d="M20 32h24" stroke="#c0392b" stroke-width="5" />
  </g>`;
const svg = ({ rounded, scale }) =>
  Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="${rounded ? 14 : 0}" fill="${background}" />${glyph(scale)}
</svg>`);

const icons = [
  { file: 'icon-192.png', size: 192, rounded: true, scale: 1 },
  { file: 'icon-512.png', size: 512, rounded: true, scale: 1 },
  // Full-bleed: the platform applies its own mask.
  { file: 'icon-maskable-512.png', size: 512, rounded: false, scale: 0.8 },
  { file: 'apple-touch-icon.png', size: 180, rounded: false, scale: 0.9 },
];
for (const icon of icons) {
  await sharp(svg(icon), { density: (72 * icon.size) / 64 })
    .resize(icon.size, icon.size)
    .png({ compressionLevel: 9 })
    .toFile(out + icon.file);
  console.log('wrote', icon.file);
}
