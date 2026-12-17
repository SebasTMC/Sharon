// Compilar dos sitios aislados. Las pruebas no leen fotos ni música del proyecto.
import { cp, mkdir, readdir, readFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { ejemplos } from './ejemplos.mjs';
import { preparar } from '../scripts/medios.mjs';

const raiz = resolve('.pruebas/sitios');
for (const modo of ['vacio', 'medios']) {
  const dir = join(raiz, modo);
  await mkdir(join(dir, 'public/assets'), { recursive: true });
  for (const path of ['src', 'package.json', 'astro.config.mjs', 'tsconfig.json']) {
    await cp(path, join(dir, path), { recursive: true });
  }
  for (const item of await readdir('public/assets')) {
    if (item.match(/\.(svg|webp)$/)) await cp('public/assets/' + item, join(dir, 'public/assets', item));
  }
  if (modo === 'medios') {
    await ejemplos(dir);
    await preparar(dir, { exportar: true, aviso: () => {} });
    await preparar(dir, { publicados: true });
  } else {
    await preparar(dir);
  }
  execFileSync(process.execPath, [resolve('node_modules/astro/bin/astro.mjs'), 'build'], {
    cwd: dir,
    env: {
      ...process.env,
      ASTRO_TELEMETRY_DISABLED: '1',
      PAGES_URL: 'https://ejemplo.github.io/' + modo + '/',
    },
    windowsHide: true,
    stdio: 'inherit',
  });
}

const tipos = {
  html: 'text/html; charset=utf-8',
  js: 'text/javascript',
  css: 'text/css',
  woff2: 'font/woff2',
  webp: 'image/webp',
  svg: 'image/svg+xml',
  mp3: 'audio/mpeg',
  json: 'application/json',
};
createServer(async (req, res) => {
  try {
    const ruta = new URL(req.url, 'http://localhost').pathname;
    if (ruta === '/') return res.end('Listo');
    const [, modo, archivo] = ruta.match(/^\/(vacio|medios)\/([A-Za-z0-9_.\/-]*)$/);
    if (archivo.includes('..')) throw Error();
    const file = archivo || 'index.html';
    const datos = await readFile(join(raiz, modo, 'dist', file));
    res.setHeader('Content-Type', tipos[file.split('.').at(-1)] || 'application/octet-stream');
    if (req.headers.range) {
      const [desde, hasta] = req.headers.range.slice(6).split('-');
      const fin = hasta ? Number(hasta) : datos.length - 1;
      res.writeHead(206, {
        'Accept-Ranges': 'bytes',
        'Content-Range': 'bytes ' + desde + '-' + fin + '/' + datos.length,
        'Content-Length': fin - Number(desde) + 1,
      });
      res.end(datos.subarray(Number(desde), fin + 1));
    } else res.end(datos);
  } catch {
    res.writeHead(404);
    res.end();
  }
}).listen(4397, '127.0.0.1');
