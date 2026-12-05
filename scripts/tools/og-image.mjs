// Renders the social share image: node scripts/tools/og-image.mjs → frontend/public/og-image.png (1200×630).
// Kept generic (no levels or lesson counts) so it stays true as the course grows.
import sharp from 'sharp';

// Washi paper, sumi ink, aizome indigo; the seal red marks the logo and the "finished" stamp (済).
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
 <rect width="1200" height="630" fill="#F4F4EF"/>
 <g transform="translate(90 82)">
  <rect width="64" height="64" rx="14" fill="#D2452B"/>
  <rect x="21.5" y="15" width="21" height="34" rx="1.5" fill="none" stroke="#fff" stroke-width="5"/>
  <path d="M21.5 32h21" stroke="#fff" stroke-width="4.5"/>
 </g>
 <g transform="translate(985 300) rotate(-10)" fill="none" stroke="#D2452B">
  <circle r="150" stroke-width="10"/>
  <circle r="132" stroke-width="3" stroke-opacity="0.5"/>
  <text y="72" text-anchor="middle" font-family="Noto Serif JP" font-weight="700" font-size="200" fill="#D2452B" stroke="none">済</text>
 </g>
 <g font-family="Segoe UI">
  <text x="172" y="128" font-size="40" font-weight="700" fill="#1A2230">LearnJP</text>
  <text x="90" y="290" font-size="76" font-weight="700" fill="#1A2230">Học tiếng Nhật</text>
  <text x="90" y="380" font-size="76" font-weight="700" fill="#1A2230">từ chữ cái đầu tiên</text>
  <text x="90" y="460" font-size="32" fill="#5C6472">Lộ trình JLPT: từ vựng, Hán tự, ngữ pháp, nghe, đọc</text>
  <text x="90" y="530" font-size="32" fill="#2B4C7E" font-weight="600">Học xong bài nào, đóng dấu bài đó</text>
 </g>
</svg>`;
await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile('frontend/public/og-image.png');
console.log('frontend/public/og-image.png');
