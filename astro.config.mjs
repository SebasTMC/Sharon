import { defineConfig } from 'astro/config';

// La compilación no necesita consultar la API de GitHub ni tener Pages activado.
const address = new URL(process.env.PAGES_URL || 'https://sebastmc.github.io/Sharon/');
const local = process.env.npm_lifecycle_event === 'dev';
const base = process.env.BASE_PATH || (local ? '/' : address.pathname);
export default defineConfig({
  output: 'static',
  publicDir: './public/assets',
  site: address.origin,
  base: base.replace(/\/*$/, '/'),
  devToolbar: { enabled: false },
  vite: {
    server: {
      watch: { ignored: ['**/.pruebas/**', '**/test-results/**', '**/publicacion/**'] },
      fs: {
        deny: [
          '.env',
          '.env.*',
          '*.{crt,pem}',
          '**/.git/**',
          '**/public/fotos/**',
          '**/public/musica/**',
        ],
      },
    },
  },
});
