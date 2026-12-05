// Renders the PWA and Android icons from the seal artwork. Run after changing the logo:
//   node scripts/build-icons.mjs   (sharp comes with wrangler; the PNGs are committed)
// favicon.svg is written too, so the browser tab, the PWA and the Play Store app share one mark.
import sharp from 'sharp';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const out = fileURLToPath(new URL('../public/', import.meta.url));
const android = fileURLToPath(new URL('../../android/', import.meta.url));
const seal = '#d2452b';
const paper = '#ffffff';

// 日 drawn as strokes (no font needed), inside a thin inner ring like a hanko seal.
// Scaled around the center so maskable icons stay inside the safe zone.
const glyph = (scale = 1, ring = true) => `
  <g transform="translate(32 32) scale(${scale}) translate(-32 -32)">${
    ring
      ? `
    <rect x="7" y="7" width="50" height="50" rx="9" fill="none" stroke="${paper}" stroke-opacity="0.85" stroke-width="1.6" />`
      : ''
  }
    <rect x="21.5" y="15" width="21" height="34" rx="1.5" fill="none" stroke="${paper}" stroke-width="5" />
    <path d="M21.5 32h21" stroke="${paper}" stroke-width="4.5" />
  </g>`;
const svg = ({ rounded = true, scale = 1, ring = true }) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="${rounded ? 14 : 0}" fill="${seal}" />${glyph(scale, ring)}
</svg>
`;

// The ring is too fine to read at tab size, so the favicon carries the glyph alone.
writeFileSync(out + 'favicon.svg', svg({ ring: false }));
console.log('wrote favicon.svg');

const render = async (spec, size, file) => {
  await sharp(Buffer.from(svg(spec)), { density: (72 * size) / 64 })
    .resize(size, size)
    .png({ compressionLevel: 9 })
    .toFile(file);
  console.log('wrote', file.replace(/\\/g, '/').split('/').slice(-3).join('/'));
};

const any = { rounded: true, scale: 1 };
// Full-bleed: the platform applies its own mask.
const maskable = { rounded: false, scale: 0.8 };

await render(any, 192, out + 'icon-192.png');
await render(any, 512, out + 'icon-512.png');
await render(maskable, 512, out + 'icon-maskable-512.png');
await render({ rounded: false, scale: 0.9 }, 180, out + 'apple-touch-icon.png');

// Android (Bubblewrap TWA) resources: same sizes Bubblewrap generates from the web icons.
const res = android + 'app/src/main/res/';
const densities = { mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 };
for (const [name, k] of Object.entries(densities)) {
  await render(any, 48 * k, `${res}mipmap-${name}/ic_launcher.png`);
  await render(maskable, Math.round(82 * k), `${res}mipmap-${name}/ic_maskable.png`);
  await render(any, 300 * k, `${res}drawable-${name}/splash.png`);
  for (const shortcut of [0, 1, 2]) await render(any, 48 * k, `${res}drawable-${name}/shortcut_${shortcut}.png`);
}
// Play Store listing icon: square, Google Play rounds the corners itself.
await render({ rounded: false, scale: 0.9 }, 512, android + 'store_icon.png');
