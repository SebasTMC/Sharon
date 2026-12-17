export function musica() {
  const panel = document.querySelector<HTMLElement>('#musica');
  if (!panel) return;
  const lista: string[] = JSON.parse(panel.dataset.lista!);
  const prefs = JSON.parse(panel.dataset.prefs!);
  const audio = panel.querySelector('audio')!;
  const rango = panel.querySelector('input')!;
  const tocar = panel.querySelector<HTMLButtonElement>('#tocar')!;
  const abrir = panel.querySelector<HTMLButtonElement>('#mezclador')!;
  const controles = panel.querySelector<HTMLElement>('#reproductor')!;
  const indicador = panel.querySelector('p')!;
  let indice = 0,
    frame = 0,
    operacion = 0;
  let contexto: AudioContext | undefined, ganancia: GainNode | undefined;
  let volumen = rango.valueAsNumber / 100;

  // En iOS el volumen del elemento de audio puede estar fijado por el sistema.
  function prepararSonido() {
    if (!contexto && window.AudioContext) {
      contexto = new AudioContext();
      ganancia = contexto.createGain();
      contexto.createMediaElementSource(audio).connect(ganancia).connect(contexto.destination);
      ganancia.gain.value = 0;
    }
    if (contexto?.state === 'suspended') void contexto.resume();
  }
  function fundir(destino: number, fin?: () => void) {
    cancelAnimationFrame(frame);
    const desde = ganancia?.gain.value ?? audio.volume;
    const inicio = performance.now();
    function paso(t: number) {
      const p = Math.min(1, Math.max(0, (t - inicio) / 250));
      const valor = desde + (destino - desde) * p;
      if (ganancia) ganancia.gain.value = valor;
      else audio.volume = valor;
      if (p < 1) frame = requestAnimationFrame(paso);
      else fin?.();
    }
    frame = requestAnimationFrame(paso);
  }
  function mostrar() {
    panel!.classList.toggle('sonando', !audio.paused);
    tocar.setAttribute('aria-label', audio.paused ? 'Reproducir' : 'Pausar');
    tocar
      .querySelectorAll('svg')
      .forEach((svg, i) => svg.toggleAttribute('hidden', audio.paused ? i === 1 : i === 0));
    indicador.textContent = 'Pista ' + (indice + 1) + ' de ' + lista.length;
  }
  function reproducir() {
    const id = ++operacion;
    prepararSonido();
    if (!audio.getAttribute('src')) audio.src = lista[indice];
    audio
      .play()
      .then(() => {
        if (id === operacion) fundir(volumen);
      })
      .catch(() => {
        if (id !== operacion) return;
        mostrar();
        indicador.textContent = 'Toca reproducir para intentar de nuevo.';
      });
  }
  function siguiente() {
    const cambiar = () => {
      indice = (indice + 1) % lista.length;
      audio.src = lista[indice];
      reproducir();
    };
    if (audio.paused) cambiar();
    else fundir(0, cambiar);
  }
  function expandir(activo: boolean) {
    controles.hidden = !activo;
    abrir.setAttribute('aria-expanded', String(activo));
  }
  abrir.onclick = () => expandir(controles.hidden);
  document.addEventListener('click', (e) => {
    if (!panel.contains(e.target as Node)) expandir(false);
  });
  panel.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      expandir(false);
      abrir.focus();
    }
  });
  tocar.onclick = () => {
    if (audio.paused) reproducir();
    else {
      operacion++;
      fundir(0, () => audio.pause());
    }
  };
  audio.onplay = audio.onpause = mostrar;
  audio.onended = () => {
    if (prefs.repetir || indice < lista.length - 1) siguiente();
    else mostrar();
  };
  rango.oninput = () => {
    volumen = rango.valueAsNumber / 100;
    if (!audio.paused) fundir(volumen);
  };
  panel.querySelector('#siguiente')?.addEventListener('click', siguiente);
  mostrar();
  return {
    iniciar: () => {
      if (prefs.iniciarAlAbrir) reproducir();
    },
    reiniciar() {
      operacion++;
      cancelAnimationFrame(frame);
      audio.pause();
      indice = 0;
      audio.removeAttribute('src');
      audio.load();
      if (ganancia) ganancia.gain.value = 0;
      mostrar();
      expandir(false);
    },
  };
}
