import { defineConfig, loadEnv, type Plugin } from 'vite';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'path';

// Emits sw/service-worker.js as /sw.js with the build's precache list and version.
function serviceWorker(): Plugin {
  const publicFiles = [
    '/manifest.webmanifest',
    '/favicon.svg',
    '/icon-192.png',
    '/icon-512.png',
    '/icon-maskable-512.png',
    '/apple-touch-icon.png',
  ];
  return {
    name: 'learnjp-service-worker',
    apply: 'build',
    // After Vite has dropped the empty scripts of CSS-only chunks: listing a missing file makes
    // the whole offline install fail.
    generateBundle: {
      order: 'post',
      handler(_options, bundle) {
        const files = [
          ...Object.keys(bundle)
            .filter(name => /^assets\/.+\.(js|css)$/.test(name))
            .map(name => '/' + name)
            .sort(),
          ...publicFiles,
        ];
        const version = createHash('sha256').update(files.join('\n')).digest('hex').slice(0, 12);
        const source = readFileSync(path.resolve(__dirname, 'sw/service-worker.js'), 'utf8')
          .replace('__BUILD_VERSION__', version)
          .replace('__PRECACHE_FILES__', JSON.stringify(files));
        this.emitFile({ type: 'asset', fileName: 'sw.js', source });
      },
    },
  };
}
// Stroke order of every kanji in KanjiVG (CC BY-SA 3.0, credited on the About page), one small file
// per character at /strokes/<5-digit hex code>.json: the stroke paths in order. Loaded on demand by
// the kanji pages, so the app bundle does not carry them.
function kanjiStrokes(): Plugin {
  return {
    name: 'learnjp-kanji-strokes',
    apply: 'build',
    generateBundle() {
      const dir = path.resolve(__dirname, 'node_modules/@madcat/kanjivg/dist/main');
      for (const file of readdirSync(dir)) {
        // CJK Unified Ideographs and Extension A: U+3400–U+9FFF.
        if (!/^0(3[4-9a-f]|[4-9][0-9a-f])[0-9a-f]{2}\.svg$/.test(file)) continue;
        const paths = [...readFileSync(path.join(dir, file), 'utf8').matchAll(/<path[^>]*\sd="([^"]+)"/g)].map(
          m => m[1],
        );
        if (paths.length)
          this.emitFile({
            type: 'asset',
            fileName: `strokes/${file.slice(0, -4)}.json`,
            source: JSON.stringify(paths),
          });
      }
    },
  };
}
// Every supported browser reads woff2, so the woff copies of the fonts are left out of the build.
function woff2Only(): Plugin {
  return {
    name: 'learnjp-woff2-only',
    enforce: 'pre',
    transform(code, id) {
      if (id.includes('@fontsource') && id.endsWith('.css'))
        return { code: code.replace(/, url\([^)]+\.woff\) format\('woff'\)/g, ''), map: null };
    },
  };
}
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  if (command === 'build' && mode === 'cloudflare') {
    if (env.VITE_API_URL !== '/')
      throw new Error('Cloudflare build requires VITE_API_URL=/ for same-origin API routing');
  } else if (command === 'build') {
    if (!env.VITE_API_URL)
      throw new Error('Set VITE_API_URL to the HTTPS backend origin before building for production');
    const api = new URL(env.VITE_API_URL);
    if (api.protocol !== 'https:' || api.origin !== env.VITE_API_URL || /localhost|127\.0\.0\.1/.test(api.hostname)) {
      throw new Error('VITE_API_URL must be a public HTTPS origin without a path or trailing slash');
    }
  }
  return {
    server: {
      port: 5173,
      proxy: {
        '/api/v1': {
          target: 'http://localhost:3001',
          changeOrigin: true,
        },
      },
    },
    plugins: [woff2Only(), react(), tailwindcss(), serviceWorker(), kanjiStrokes()],
    // Fonts stay as files: inlining the small slices would put them all into the CSS.
    build: { assetsInlineLimit: (file: string) => (file.endsWith('.woff2') ? false : undefined) },
    resolve: {
      alias: {
        // Alias @ to the src directory
        '@': path.resolve(__dirname, './src'),
      },
    },

    // File types to support raw imports. Never add .css, .tsx, or .ts files to this.
    assetsInclude: ['**/*.svg', '**/*.csv'],
  };
});
