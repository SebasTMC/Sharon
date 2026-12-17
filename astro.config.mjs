import { defineConfig } from 'astro/config';

const address = process.env.PAGES_URL ? new URL(process.env.PAGES_URL) : null;
export default defineConfig({
  output: 'static',
  publicDir: './public/assets',
  site: address?.origin,
  base: (address?.pathname ?? process.env.BASE_PATH ?? '/').replace(/\/*$/, '/'),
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
