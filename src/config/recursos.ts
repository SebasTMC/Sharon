import { readFileSync } from 'node:fs';

export const recurso = (file: string) => import.meta.env.BASE_URL.replace(/\/?$/, '/') + file;
export type Foto = { src: string; mini: string; ancho: number; alto: number };
export const medios: { fotos: Foto[]; musica: string[] } = JSON.parse(
  readFileSync('public/assets/medios/manifiesto.json', 'utf8'),
);
