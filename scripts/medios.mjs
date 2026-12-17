import { createHash } from 'node:crypto';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { readdir, readFile, writeFile, mkdir, unlink, copyFile, lstat } from 'node:fs/promises';
import { extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const raiz = fileURLToPath(new URL('../', import.meta.url));
const formatos = {
  fotos: /^(jpe?g|png|webp|avif|gif|heic|heif)$/,
  musica: /^(mp3|ogg|m4a|wav)$/,
};
const comparar = new Intl.Collator('es', { numeric: true, sensitivity: 'base' });
const patron = /^(foto|mini|pista)-[a-f0-9]{20}\.(webp|mp3)$/;
const nombre = 'manifiesto.json';

async function explorar(dir, base = '') {
  const lista = [];
  for (const entrada of await readdir(join(dir, base), { withFileTypes: true })) {
    if (entrada.name.startsWith('.') || entrada.isSymbolicLink()) continue;
    const ruta = base ? base + '/' + entrada.name : entrada.name;
    if (entrada.isDirectory()) lista.push(...(await explorar(dir, ruta)));
    else if (entrada.isFile()) lista.push(ruta);
  }
  return lista;
}

async function procesarImagen(datos, ext) {
  const heic = /^hei[cf]$/.test(ext);
  const abrir = sharp(datos, { animated: !heic, failOn: 'warning' });
  async function convertir(imagen) {
    return imagen
      .resize({ width: 2048, height: 2048, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 86, effort: 4 })
      .toBuffer({ resolveWithObject: true });
  }
  let resultado;
  try {
    const meta = await abrir.metadata();
    if (!['jpeg', 'png', 'webp', 'heif', 'gif', 'avif'].includes(meta.format))
      throw Error('formato inválido');
    // La salida de Sharp excluye EXIF, IPTC y XMP salvo que se pidan expresamente.
    resultado = await convertir(meta.pages > 1 ? abrir : abrir.autoOrient());
  } catch (error) {
    if (!heic) throw error;
    const { default: decodificar } = await import('heic-decode');
    const { data, width, height } = await decodificar({ buffer: datos });
    resultado = await convertir(sharp(data, { raw: { width, height, channels: 4 } }));
  }
  const mini = await sharp(resultado.data, { page: 0, pages: 1 })
    .resize(760, 760, { fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 80 })
    .toBuffer();
  return {
    foto: resultado.data,
    mini,
    ancho: resultado.info.width,
    alto: resultado.info.pageHeight ?? resultado.info.height,
  };
}

async function procesarAudio(archivo, salida) {
  const { default: ffmpeg } = await import('@ffmpeg-installer/ffmpeg');
  // Solo audio local. No conservar etiquetas, portadas, capítulos o nombres.
  await promisify(execFile)(
    ffmpeg.path,
    [
      '-hide_banner',
      '-loglevel',
      'error',
      '-nostdin',
      '-y',
      '-protocol_whitelist',
      'file',
      '-format_whitelist',
      'wav,mp3,ogg,mov,mp4,m4a,3gp,3g2,mj2',
      '-i',
      archivo,
      '-map',
      '0:a:0',
      '-map_metadata',
      '-1',
      '-map_chapters',
      '-1',
      '-vn',
      '-ac',
      '2',
      '-ar',
      '44100',
      '-codec:a',
      'libmp3lame',
      '-q:a',
      '2',
      '-id3v2_version',
      '0',
      salida,
    ],
    { windowsHide: true },
  );
}

async function carpeta(dir) {
  await mkdir(dir, { recursive: true });
  if ((await lstat(dir)).isSymbolicLink()) throw Error('No se admiten enlaces en ' + dir);
}

function archivos(manifiesto) {
  return [...new Set([...manifiesto.fotos.flatMap((f) => [f.src, f.mini]), ...manifiesto.musica])];
}

// Solo retirar derivados del generador. Nunca se limpia una carpeta de entrada.
async function guardar(dir, manifiesto) {
  const activos = new Set(archivos(manifiesto));
  for (const file of await readdir(dir)) {
    if (patron.test(file) && !activos.has(file)) await unlink(join(dir, file));
  }
  await writeFile(join(dir, nombre), JSON.stringify(manifiesto, null, 2) + '\n');
}

async function trasladar(origen, destino, manifiesto) {
  await carpeta(destino);
  for (const file of archivos(manifiesto)) {
    if (!patron.test(file) || !(await lstat(join(origen, file))).isFile())
      throw Error('Recurso inválido');
    await copyFile(join(origen, file), join(destino, file));
  }
  await guardar(destino, manifiesto);
}

export async function preparar(
  base,
  { publicados = false, exportar = false, aviso = console.warn } = {},
) {
  const destino = join(base, 'public/assets/medios');
  const seleccion = join(base, 'publicacion');
  const manifiesto = { fotos: [], musica: [] };
  await carpeta(destino);
  if (publicados) {
    // GitHub Actions solo lee el conjunto que se preparó localmente.
    try {
      Object.assign(manifiesto, JSON.parse(await readFile(join(seleccion, nombre), 'utf8')));
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
    await trasladar(seleccion, destino, manifiesto);
    return manifiesto;
  }

  for (const tipo of ['fotos', 'musica']) {
    const dir = join(base, 'public', tipo);
    await carpeta(dir);
    const lista = await explorar(dir);
    lista.sort((a, b) => comparar.compare(a, b) || (a < b ? -1 : a > b ? 1 : 0));
    for (const ruta of lista) {
      const ext = extname(ruta).slice(1).toLowerCase();
      if (!formatos[tipo].test(ext)) {
        aviso('Formato no compatible, se omitió ' + tipo + '/' + ruta);
        continue;
      }
      const archivo = join(dir, ruta);
      try {
        const datos = await readFile(archivo);
        const id = createHash('sha256').update(datos).digest('hex').slice(0, 20);
        if (tipo === 'fotos') {
          const { foto, mini, ancho, alto } = await procesarImagen(datos, ext);
          const src = 'foto-' + id + '.webp';
          const previa = 'mini-' + id + '.webp';
          await writeFile(join(destino, src), foto);
          await writeFile(join(destino, previa), mini);
          manifiesto.fotos.push({ src, mini: previa, ancho, alto });
        } else {
          const src = 'pista-' + id + '.mp3';
          await procesarAudio(archivo, join(destino, src));
          manifiesto.musica.push(src);
        }
      } catch (error) {
        if (['ENOSPC', 'EACCES', 'EPERM'].includes(error.code)) throw error;
        const mensaje = /^hei[cf]$/.test(ext)
          ? 'No se pudo convertir. Convierte a JPG o PNG'
          : 'Archivo dañado o códec no compatible';
        aviso(mensaje + ' — ' + tipo + '/' + ruta + ' (' + error.message.split('\n')[0] + ')');
      }
    }
  }
  await guardar(destino, manifiesto);
  if (exportar) await trasladar(destino, seleccion, manifiesto);
  return manifiesto;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const exportar = process.argv.includes('--preparar');
  const { fotos, musica } = await preparar(raiz, {
    publicados: !exportar && process.env.MEDIOS_PUBLICADOS === '1',
    exportar,
  });
  console.log('Fotos procesadas: ' + fotos.length + '. Pistas: ' + musica.length + '.');
  if (exportar) console.log('Revisa publicacion/ antes de hacer un commit. No se ha subido nada.');
}
