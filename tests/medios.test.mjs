import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, readdir, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import sharp from 'sharp';
import { preparar } from '../scripts/medios.mjs';
import { ejemplos } from './ejemplos.mjs';

test('Medios locales, selección para Pages y privacidad', async (t) => {
  const dir = await mkdtemp(join(tmpdir(), 'prueba-cumple-'));
  t.after(async () => rm(dir, { recursive: true, force: true }));
  const salida = join(dir, 'public/assets/medios');
  assert.deepEqual(await preparar(dir), { fotos: [], musica: [] });
  await ejemplos(dir);
  const origen = join(dir, 'public/fotos/solo para pruebas #1/foto 2 ¡sí! #.JPG');
  const original = await readFile(origen);
  assert.ok((await sharp(original).metadata()).exif);
  const avisos = [];
  const m = await preparar(dir, { exportar: true, aviso: (a) => avisos.push(a) });
  assert.equal(m.fotos.length, 6);
  assert.equal(m.musica.length, 4);
  assert.deepEqual(
    m.fotos.map((f) => f.ancho),
    [600, 2048, 100, 300, 200, 200],
  );
  assert.equal(avisos.length, 3);
  assert.match(avisos.join(' '), /Convierte a JPG o PNG.*convertir.heic/);
  assert.doesNotMatch(JSON.stringify(m), /privado|pruebas|canción|.jpg|.png/i);
  for (const f of m.fotos) {
    for (const url of [f.src, f.mini]) {
      const meta = await sharp(await readFile(join(salida, url))).metadata();
      assert.equal(meta.format, 'webp');
      assert.ok(!meta.exif && !meta.iptc && !meta.xmp);
      if (url === f.mini) assert.ok(meta.width <= 760 && meta.height <= 760);
    }
  }
  for (const archivo of m.musica) {
    const datos = await readFile(join(salida, archivo));
    assert.ok(datos.length > 1024 && !datos.includes('Privado'));
  }
  assert.deepEqual(await readFile(origen), original);
  assert.deepEqual(await preparar(dir, { publicados: true }), m);
  assert.deepEqual(await preparar(dir, { aviso: () => {} }), m);
  // La eliminación solo afecta a las muestras de este directorio temporal.
  await rm(join(dir, 'public/fotos'), { recursive: true });
  await rm(join(dir, 'public/musica'), { recursive: true });
  assert.deepEqual(await preparar(dir), { fotos: [], musica: [] });
  assert.deepEqual(await readdir(salida), ['manifiesto.json']);
});
