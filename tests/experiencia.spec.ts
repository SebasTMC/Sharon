import { test, expect, type Page } from '@playwright/test';
import { regalo } from '../src/config/personalizacion';

function vigilar(page: Page, base: string) {
  const errores: string[] = [];
  page.on('pageerror', (e) => errores.push(e.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errores.push(msg.text());
  });
  page.on('request', (r) => {
    const url = new URL(r.url());
    if (
      url.protocol.startsWith('http') &&
      (url.hostname !== '127.0.0.1' || !url.pathname.startsWith(base))
    )
      errores.push(r.url());
  });
  page.on('response', (r) => {
    if (r.status() >= 400) errores.push(r.status() + ' ' + r.url());
  });
  return errores;
}
async function sinDesborde(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
}

test('Recorrido, botones, teclado, secretos y álbum sin fotos', async ({ page }) => {
  const errores = vigilar(page, '/vacio/');
  await page.goto('/vacio/');
  await page.evaluate(() => document.fonts.ready);
  const el = (s: string) => page.locator(s);
  await sinDesborde(page);
  await expect(el('#historia')).toBeHidden();
  await expect(el('#musica')).toHaveCount(0);
  await expect(el('#abrir')).toBeInViewport();
  await el('#portada .adorno').click();
  await expect(el('#mensaje p')).toHaveText(regalo.secretos.portada);
  await page.keyboard.press('Escape');
  await el('#abrir').press('Enter');
  await expect(el('#historia')).toBeVisible();
  await expect(el('#bienvenida h2')).toHaveText(regalo.titulos.bienvenida);
  await el('#soplar').click();
  await expect(el('#deseo-cumplido')).toHaveText(regalo.velas);
  await expect(el('.velas b').first()).toHaveCSS('opacity', '0');
  await expect(el('.postales')).toBeVisible();
  await el('#indice').click();
  await el('a[href="#carta"]').click();
  await el('#leer').click();
  await expect(el('#papel')).toBeVisible();
  expect((await el('#papel p, #papel .firma').allTextContents()).join('\n\n')).toBe(regalo.carta);
  await el('#guardar').click();
  await expect(el('#papel')).toBeHidden();
  for (const i of [0, 1, 2, 3, 4, 5, 0]) {
    await el('.mini').nth(i).click();
    await expect(el('#mensaje p')).toHaveText(regalo.sobres[i].texto);
    await expect(el('#mensaje')).toBeVisible();
    await el('#mensaje .cerrar').click();
    await expect(el('#mensaje')).toBeHidden();
  }
  for (const [i, texto] of regalo.deseos.entries()) {
    await el('.flor .petalos').nth(i).click();
    await expect(el('#flor-texto')).toHaveText(texto);
  }
  for (const [i, texto] of regalo.estrellas.entries()) {
    await el('.estrella').nth(i).click();
    await expect(el('#estrella-texto')).toHaveText(texto);
  }
  await el('#firmamento').scrollIntoViewIfNeeded();
  await expect
    .poll(() =>
      el('#firmamento').evaluate((c: HTMLCanvasElement) =>
        c
          .getContext('2d')!
          .getImageData(0, 0, c.width, c.height)
          .data.some((v) => v > 0),
      ),
    )
    .toBe(true);
  for (const s of ['#bienvenida .adorno', '#album .adorno', '.oculta', '#final .firma']) {
    await el(s).click();
    await expect(el('#mensaje p')).toHaveText((await el(s).getAttribute('data-secreto'))!);
    await page.keyboard.press('Escape');
  }
  await sinDesborde(page);
  await el('#releer').click();
  await expect(el('#papel')).toBeInViewport();
  await el('#repetir').click();
  await expect(el('#abrir')).toBeVisible();
  await el('#abrir').click();
  await expect(el('#soplar')).toBeVisible();
  await expect(el('#papel')).toBeHidden();
  await expect(el('#flor-texto')).toBeEmpty();
  expect(errores).toEqual([]);
});

test('Copias publicables, carrusel, zoom y audio', async ({ page, request }) => {
  const errores = vigilar(page, '/medios/');
  const el = (s: string) => page.locator(s);
  await page.goto('/medios/');
  expect(await el('audio').evaluate((a: HTMLAudioElement) => a.paused)).toBe(true);
  await el('#abrir').click();
  await el('#mezclador').click();
  await expect
    .poll(() => el('audio').evaluate((a: HTMLAudioElement) => a.currentTime))
    .toBeGreaterThan(0.05);
  await el('#tocar').click();
  await expect.poll(() => el('audio').evaluate((a: HTMLAudioElement) => a.paused)).toBe(true);
  await el('input[type=range]').press('ArrowRight');
  await expect(el('input[type=range]')).toHaveValue('36');
  await el('#tocar').click();
  await el('#siguiente').click();
  await expect(el('#reproductor p')).toHaveText('Pista 2 de 4');
  await expect
    .poll(() => el('audio').evaluate((a: HTMLAudioElement) => a.currentTime))
    .toBeGreaterThan(0.05);
  await el('audio').evaluate((a: HTMLAudioElement) => (a.currentTime = a.duration - 0.15));
  await expect(el('#reproductor p')).toHaveText('Pista 3 de 4');
  await el('#mezclador').click();
  await expect(el('.polaroid')).toHaveCount(6);
  await el('#album .flechas').first().getByLabel('Foto siguiente').click();
  await expect(el('#cuenta')).toHaveText('2 / 6');
  await el('[data-lado="0"]').click();
  await expect(el('#visor')).toBeVisible();
  await page.keyboard.press('ArrowRight');
  await expect(el('#visor img')).toHaveAttribute('alt', 'Recuerdo 3');
  await el('#visor [data-paso="-1"]').click();
  await expect(el('#visor img')).toHaveAttribute('alt', 'Recuerdo 2');
  await el('#visor .cerrar').click();
  await el('.pila').evaluate((target) => {
    for (const [tipo, x] of [
      ['touchstart', 245],
      ['touchend', 80],
    ] as const) {
      const ev = new Event(tipo, { bubbles: true });
      Object.defineProperty(ev, tipo === 'touchstart' ? 'touches' : 'changedTouches', {
        value: [{ clientX: x, clientY: 20 }],
      });
      target.dispatchEvent(ev);
    }
  });
  await expect(el('#cuenta')).toHaveText('3 / 6');
  const m = await (await request.get('/medios/medios/manifiesto.json')).json();
  for (const url of [
    ...m.fotos.flatMap((f: { src: string; mini: string }) => [f.src, f.mini]),
    ...m.musica,
  ])
    expect((await request.get('/medios/medios/' + url)).ok()).toBe(true);
  expect((await request.get('/medios/fotos/extra.txt')).status()).toBe(404);
  await sinDesborde(page);
  await el('#repetir').click();
  expect(await el('audio').evaluate((a: HTMLAudioElement) => a.paused)).toBe(true);
  expect(errores).toEqual([]);
});

test('Animación completa de apertura, velas y carta', async ({ page }) => {
  const errores = vigilar(page, '/vacio/');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/vacio/');
  await page.click('#abrir');
  await expect(page.locator('#portada')).toBeHidden();
  await page.click('#soplar');
  await expect(page.locator('#deseo-cumplido')).toBeVisible();
  await page.click('#leer');
  await expect(page.locator('#papel')).toBeVisible();
  expect(errores).toEqual([]);
});
