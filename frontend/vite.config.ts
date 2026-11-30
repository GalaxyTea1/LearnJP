import { defineConfig, loadEnv, type Plugin } from 'vite';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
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
    generateBundle(_options, bundle) {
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
    plugins: [react(), tailwindcss(), serviceWorker()],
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
