import { gsap } from 'gsap';
import confetti from 'canvas-confetti';
import { musica } from './musica';
import { album } from './album';
import { firmamento } from './firmamento';

const uno = <T extends HTMLElement = HTMLElement>(selector: string) =>
  document.querySelector<T>(selector);
const todos = (selector: string) => document.querySelectorAll<HTMLElement>(selector);
const opciones = document.documentElement.dataset;
const velocidad = Math.max(0.2, Number(opciones.velocidad) || 1);
const animar = () =>
  opciones.animar !== 'false' && !matchMedia('(prefers-reduced-motion: reduce)').matches;
const duracion = (n: number) => (animar() ? n / velocidad : 0);
const portada = uno('#portada');
const abrir = uno<HTMLButtonElement>('#abrir');
const historia = uno('#historia')!;
const reproductor = musica();
const reiniciarAlbum = album();
const carta = uno('#papel');
const leer = uno<HTMLButtonElement>('#leer');
const pedir = uno('#deseo');
const cumplido = uno('#deseo-cumplido');
const menu = uno<HTMLDialogElement>('#menu')!;
const mensaje = uno<HTMLDialogElement>('#mensaje')!;
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

function ir(el: HTMLElement, foco = true) {
  if (foco) {
    if (!el.hasAttribute('tabindex') && el.tagName !== 'BUTTON') el.tabIndex = -1;
    el.focus({ preventScroll: true });
  }
  el.scrollIntoView({ behavior: animar() ? 'smooth' : 'instant', block: 'start' });
}

const observador = new IntersectionObserver(
  (entradas) => {
    entradas.forEach(({ target, isIntersecting }) => {
      if (!isIntersecting) return;
      observador.unobserve(target);
      if (target instanceof HTMLCanvasElement) return firmamento(target, animar(), velocidad);
      if (!animar()) return;
      if (target.matches('.prado')) {
        gsap.from('.plantita', {
          scaleY: 0,
          opacity: 0,
          ease: 'back.out(1.4)',
          duration: duracion(0.75),
          stagger: duracion(0.1),
          clearProps: 'transform,opacity',
        });
      } else {
        gsap.from(target, {
          opacity: 0,
          y: 28,
          duration: duracion(0.85),
          ease: 'power2.out',
          clearProps: 'transform,opacity',
        });
      }
    });
  },
  { threshold: 0.06 },
);
function iniciarRecorrido() {
  historia.hidden = false;
  window.scrollTo(0, 0);
  historia.focus({ preventScroll: true });
  todos('[data-entrada],.prado,#firmamento').forEach((el) => observador.observe(el));
}
function presentar() {
  if (!portada) return iniciarRecorrido();
  if (animar()) {
    gsap.from('.intro p, #abrir, .presentacion .adorno', {
      opacity: 0,
      y: 10,
      stagger: duracion(0.32),
      duration: duracion(0.68),
      clearProps: 'opacity,transform',
      ease: 'power2.out',
    });
  }
}
function abrirSobre(sobre: HTMLElement, fin: () => void) {
  if (!animar()) return fin();
  const partes = sobre.querySelectorAll('.interior,.solapa,.bolsillo,.sello');
  const solapa = sobre.querySelector('.solapa');
  const papel = sobre.querySelector('.tarjetita');
  const sello = sobre.querySelector('.sello');
  gsap
    .timeline({
      onComplete() {
        fin();
        gsap.set([sobre, ...partes, papel!], { clearProps: 'all' });
      },
    })
    .timeScale(velocidad)
    .to(sobre, { scale: 1.06, duration: 0.25 })
    .set(partes, { opacity: 1 })
    .to(sello, { scale: 1.15, opacity: 0, duration: 0.28 })
    .to(solapa, { rotateX: 178, duration: 0.6, ease: 'power2.inOut' }, 0.43)
    .set(papel, { opacity: 1 }, 0.82)
    .to(papel, { yPercent: -63, duration: 0.58, ease: 'power2.out' }, 0.84)
    .to(sobre, { opacity: 0, y: -18, duration: 0.33 }, 1.54);
}
function comenzar() {
  if (!abrir || abrir.disabled || !portada || portada.hidden) return;
  abrir.disabled = true;
  reproductor?.iniciar();
  if (animar())
    gsap.to('.presentacion h1,.intro,#abrir,.presentacion .adorno', {
      opacity: 0,
      duration: duracion(0.45),
    });
  abrirSobre(uno('.regalito .sobre')!, () => {
    portada.hidden = true;
    iniciarRecorrido();
    abrir.disabled = false;
  });
}
abrir?.addEventListener('click', comenzar);
uno('.regalito')?.addEventListener('click', comenzar);

uno('#soplar')?.addEventListener('click', (e) => {
  const boton = e.currentTarget as HTMLElement;
  uno('.festejo')?.classList.add('apagadas');
  pedir!.hidden = true;
  cumplido!.hidden = false;
  cumplido!.focus({ preventScroll: true });
  if (boton.dataset.confeti === 'true' && animar()) {
    const colores = ['rosa', 'lavanda', 'oro', 'vino'].map((c) =>
      getComputedStyle(document.documentElement)
        .getPropertyValue('--' + c)
        .trim(),
    );
    const rect = uno('.velas')!.getBoundingClientRect();
    void confetti({
      particleCount: 95,
      spread: 95,
      origin: { x: (rect.left + rect.width / 2) / innerWidth, y: rect.top / innerHeight },
      colors: colores,
      disableForReducedMotion: true,
    });
  }
});

function mostrarCarta(activa: boolean) {
  if (!leer || !carta) return;
  leer.hidden = activa;
  leer.setAttribute('aria-expanded', String(activa));
  carta.hidden = !activa;
}
leer?.addEventListener('click', () => {
  leer.disabled = true;
  abrirSobre(leer.querySelector('.sobre')!, () => {
    mostrarCarta(true);
    leer.disabled = false;
    ir(carta!);
  });
});
uno('#guardar')?.addEventListener('click', () => {
  mostrarCarta(false);
  ir(leer!);
});
uno('#releer')?.addEventListener('click', () => {
  mostrarCarta(true);
  ir(carta!);
});
uno('#indice')!.onclick = () => menu.showModal();
menu.querySelectorAll('a').forEach(
  (a) =>
    (a.onclick = (e) => {
      e.preventDefault();
      menu.close();
      ir(uno(a.hash)!);
    }),
);
document.querySelectorAll('dialog').forEach((d) => {
  d.querySelector<HTMLButtonElement>('.cerrar')!.onclick = () => d.close();
  d.addEventListener('click', (e) => {
    if (e.target === d) d.close();
  });
});
todos('[data-secreto]').forEach(
  (el) =>
    (el.onclick = () => {
      mensaje.querySelector('h3')!.textContent = el.dataset.asunto || 'Para ti';
      mensaje.querySelector('p')!.textContent = el.dataset.secreto!;
      mensaje.showModal();
    }),
);
for (const grupo of ['flor', 'estrella']) {
  const botones = todos('.' + grupo);
  botones.forEach(
    (b) =>
      (b.onclick = () => {
        const p = uno('#' + grupo + '-texto')!;
        botones.forEach((otro) => otro.setAttribute('aria-pressed', String(otro === b)));
        p.textContent = b.dataset.texto!;
        if (animar())
          gsap.fromTo(
            p,
            { opacity: 0, y: 8 },
            { opacity: 1, y: 0, duration: duracion(0.4), overwrite: true },
          );
      }),
  );
}

uno('#repetir')?.addEventListener('click', () => {
  observador.disconnect();
  confetti.reset();
  reproductor?.reiniciar();
  reiniciarAlbum?.();
  mostrarCarta(false);
  uno('.festejo')?.classList.remove('apagadas');
  if (pedir && cumplido) {
    pedir.hidden = false;
    cumplido.hidden = true;
  }
  todos('.revelacion').forEach((p) => (p.textContent = ''));
  todos('[data-texto]').forEach((b) => b.setAttribute('aria-pressed', 'false'));
  if (portada) {
    historia.hidden = true;
    portada.hidden = false;
    gsap.set('.presentacion h1,.intro,#abrir,.presentacion .adorno', { clearProps: 'all' });
    window.scrollTo(0, 0);
    abrir?.focus({ preventScroll: true });
  }
  presentar();
});
presentar();
