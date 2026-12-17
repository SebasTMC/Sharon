import { readFile, readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { setTimeout as esperar } from 'node:timers/promises';
import assert from 'node:assert/strict';

const raiz = fileURLToPath(new URL('../', import.meta.url));
const remoto = process.argv.includes('--remoto');
const sitio = new URL(process.env.PAGES_URL || 'https://sebastmc.github.io/Sharon/');
sitio.pathname = (process.env.BASE_PATH || sitio.pathname).replace(/\/*$/, '/');
const seleccion = join(raiz, 'publicacion');
const esperado = JSON.parse(await readFile(join(seleccion, 'manifiesto.json'), 'utf8'));

async function recurso(ruta) {
  if (!remoto) return readFile(join(raiz, 'dist', ruta || 'index.html'));
  const url = new URL(ruta, sitio);
  if (process.env.GITHUB_SHA) url.searchParams.set('v', process.env.GITHUB_SHA);
  const respuesta = await fetch(url, { signal: AbortSignal.timeout(20000) });
  if (!respuesta.ok) {
    await respuesta.body?.cancel();
    throw Error('HTTP ' + respuesta.status + ' al cargar ' + url.pathname);
  }
  if (ruta.endsWith('.webp') && !respuesta.headers.get('content-type')?.startsWith('image/webp'))
    throw Error('Tipo de imagen incorrecto en ' + url.pathname);
  return Buffer.from(await respuesta.arrayBuffer());
}

async function verificar() {
  const html = (await recurso('')).toString();
  const manifiesto = JSON.parse((await recurso('medios/manifiesto.json')).toString());
  assert.deepEqual(manifiesto, esperado, 'El manifiesto servido difiere del incluido en el commit');
  const base = sitio.pathname + 'medios/';
  const archivos = new Set(['manifiesto.json', ...esperado.musica]);
  const tarjetas = [...html.matchAll(/data-grande="([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(
    tarjetas,
    esperado.fotos.map((f) => base + f.src),
    'Orden o ruta del álbum incorrectos',
  );
  for (const { src, mini } of esperado.fotos) {
    assert.ok(html.includes('src="' + base + mini + '"'), 'Miniatura ausente en el HTML');
    for (const archivo of [src, mini]) {
      assert.match(archivo, /^(foto|mini)-[a-f0-9]{20}\.webp$/);
      archivos.add(archivo);
      const imagen = await recurso('medios/' + archivo);
      assert.ok(imagen.equals(await readFile(join(seleccion, archivo))), 'Copia distinta en ' + archivo);
      if (!remoto) {
        const { default: sharp } = await import('sharp');
        const meta = await sharp(imagen).metadata();
        assert.ok(
          meta.format === 'webp' && !meta.exif && !meta.xmp && !meta.iptc,
          'Formato o metadatos inesperados en ' + archivo,
        );
      }
    }
  }
  if (!remoto) {
    const dir = join(raiz, 'dist');
    assert.deepEqual(
      new Set(await readdir(join(dir, 'medios'))),
      archivos,
      'Medios imprevistos en dist',
    );
    assert.ok(
      !(await readdir(dir)).some((f) => ['fotos', 'musica', 'publicacion'].includes(f)),
      'Revisa la configuración de publicDir',
    );
    for (const [, ruta] of html.matchAll(/(?:src|href)="(\/[^"]+)"/g)) {
      assert.ok(ruta.startsWith(sitio.pathname), 'Ruta fuera de la base de Pages en ' + ruta);
      await recurso(ruta.slice(sitio.pathname.length));
    }
  }
  console.log(
    'Verificado en %s: %d fotografías con sus miniaturas y rutas correctas.',
    remoto ? sitio.href : 'dist' + sitio.pathname,
    esperado.fotos.length,
  );
}

// Pages puede tardar en propagar el artefacto recién desplegado.
const intentos = remoto && process.env.GITHUB_ACTIONS === 'true' ? 6 : 1;
for (let i = 1; i <= intentos; i++) {
  try {
    await verificar();
    break;
  } catch (error) {
    if (i === intentos) {
      console.error('No se pudo verificar ' + (remoto ? sitio.href : 'dist/') + '. ' + error.message);
      process.exitCode = 1;
      break;
    }
    console.warn(error.message);
    await esperar(10000);
  }
}
