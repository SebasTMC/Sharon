import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { execFile } from 'node:child_process';
import sharp from 'sharp';
import ffmpeg from '@ffmpeg-installer/ffmpeg';

export async function ejemplos(dir) {
  const fotos = join(dir, 'public/fotos/solo para pruebas #1');
  const musica = join(dir, 'public/musica');
  await mkdir(fotos, { recursive: true });
  await mkdir(musica, { recursive: true });
  const crear = (width, height, background) =>
    sharp({ create: { width, height, channels: 3, background } });
  await crear(600, 900, '#b25566')
    .withExif({
      IFD0: { Artist: 'Nombre privado' },
      IFD3: { GPSLatitudeRef: 'N', GPSLatitude: '5/1 3/1 1/1' },
    })
    .jpeg()
    .toFile(join(fotos, 'foto 2 ¡sí! #.JPG'));
  await crear(2600, 1300, '#9781d7').png().toFile(join(fotos, 'foto 10.PNG'));
  await crear(100, 250, '#d5982a').webp().toFile(join(fotos, 'foto 20.webp'));
  await crear(300, 400, '#888844').avif().toFile(join(fotos, 'foto 21.avif'));
  await crear(200, 400, '#225588').gif().toFile(join(fotos, 'foto 22.gif'));
  await crear(200, 100, '#124554').jpeg().toFile(join(fotos, 'foto 23.jpeg'));
  await writeFile(join(fotos, 'corrupta.jpg'), 'x');
  await writeFile(join(fotos, 'convertir.heic'), 'x');
  await writeFile(join(fotos, 'extra.txt'), 'x');
  for (const [i, ext] of ['wav', 'ogg', 'mp3', 'm4a'].entries()) {
    await promisify(execFile)(
      ffmpeg.path,
      [
        '-loglevel',
        'error',
        '-nostdin',
        '-y',
        '-f',
        'lavfi',
        '-i',
        'sine=frequency=' + (440 + i * 50) + ':duration=8',
        '-metadata',
        'title=Privado',
        join(musica, 'canción ' + i + '.' + ext),
      ],
      { windowsHide: true },
    );
  }
}
