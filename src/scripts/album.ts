export function album() {
  const raiz = document.querySelector<HTMLElement>('.carrusel');
  if (!raiz) return;
  const fotos = [...raiz.querySelectorAll<HTMLButtonElement>('.polaroid')];
  const visor = raiz.querySelector<HTMLDialogElement>('#visor')!;
  const grande = visor.querySelector('img')!;
  const cuenta = raiz.querySelector('#cuenta');
  const total = fotos.length;
  let indice = 0;
  let deslizando = false;

  function elegir(n: number) {
    indice = (n + total) % total;
    fotos.forEach((foto, i) => {
      const distancia = (i - indice + total) % total;
      const lado = distancia === 0 ? 0 : distancia === 1 ? 1 : distancia === total - 1 ? -1 : null;
      foto.hidden = lado === null;
      foto.tabIndex = lado === 0 ? 0 : -1;
      foto.dataset.lado = String(lado);
    });
    const activa = fotos[indice];
    const pie = activa.dataset.pie!;
    raiz!.querySelector('#pie')!.textContent = pie;
    if (cuenta) cuenta.textContent = indice + 1 + ' / ' + total;
    if (visor.open) {
      grande.src = activa.dataset.grande!;
      grande.alt = 'Recuerdo ' + (indice + 1);
      visor.querySelector('p')!.textContent = pie;
    }
  }
  fotos.forEach(
    (foto, i) =>
      (foto.onclick = () => {
        if (deslizando) return;
        visor.showModal();
        elegir(i);
      }),
  );
  visor.onclose = () => fotos[indice].focus({ preventScroll: true });
  raiz.querySelectorAll<HTMLButtonElement>('[data-paso]').forEach((b) => {
    b.onclick = () => elegir(indice + Number(b.dataset.paso));
  });
  raiz.addEventListener('keydown', (e) => {
    if (['ArrowRight', 'ArrowLeft'].includes(e.key)) {
      e.preventDefault();
      elegir(indice + (e.key === 'ArrowRight' ? 1 : -1));
      if (!visor.open && (e.target as Element).matches('.polaroid'))
        fotos[indice].focus({ preventScroll: true });
    }
  });
  for (const el of [raiz.querySelector<HTMLElement>('.pila')!, grande]) {
    let x = 0,
      y = 0;
    el.addEventListener(
      'touchstart',
      (e: TouchEvent) => {
        deslizando = false;
        x = e.touches.length === 1 ? e.touches[0].clientX : NaN;
        y = e.touches[0].clientY;
      },
      { passive: true },
    );
    el.addEventListener(
      'touchend',
      (e: TouchEvent) => {
        const dx = e.changedTouches[0].clientX - x;
        if (Math.abs(dx) > 35 && Math.abs(dx) > Math.abs(e.changedTouches[0].clientY - y)) {
          deslizando = true;
          elegir(indice + (dx < 0 ? 1 : -1));
          setTimeout(() => {
            deslizando = false;
          }, 300);
        }
      },
      { passive: true },
    );
  }
  elegir(0);
  return () => elegir(0);
}
