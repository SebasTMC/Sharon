// Muestreamos el texto para que también se forme el nombre al cambiar la configuración.
export function firmamento(lienzo: HTMLCanvasElement, animar: boolean, velocidad: number) {
  const ctx = lienzo.getContext('2d');
  if (!ctx) return;
  const { width, height } = lienzo;
  const nombre = lienzo.getAttribute('aria-label') || '';
  ctx.font = 'bold 200px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(nombre, width / 2, 185, width - 48);
  const datos = ctx.getImageData(0, 0, width, height).data;
  const puntos: { x: number; y: number; dx: number; dy: number; r: number }[] = [];
  for (let x = 0; x < width; x += 6) {
    for (let y = 0; y < height; y += 6) {
      if (datos[(y * width + x) * 4 + 3] > 100) {
        puntos.push({
          x: x + Math.random() * 4,
          y: y + Math.random() * 4,
          dx: (Math.random() - 0.5) * width,
          dy: (Math.random() - 0.5) * height,
          r: Math.random() * 2 + 0.9,
        });
      }
    }
  }
  const inicio = performance.now();
  function dibujar(t: number) {
    const avance = animar ? Math.min(1, ((t - inicio) * velocidad) / 1800) : 1;
    const factor = (1 - avance) ** 3;
    ctx!.clearRect(0, 0, width, height);
    ctx!.fillStyle = '#fff6d3';
    ctx!.globalAlpha = Math.min(1, avance * 2);
    for (const p of puntos) {
      ctx!.beginPath();
      ctx!.arc(p.x + factor * p.dx, p.y + factor * p.dy, p.r, 0, Math.PI * 2);
      ctx!.fill();
    }
    if (avance < 1) requestAnimationFrame(dibujar);
  }
  dibujar(inicio);
}
