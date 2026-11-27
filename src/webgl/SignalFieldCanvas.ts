/**
 * CHAtizi v3 — Bespoke Interactive Precision Signal & Coordinate Field (Canvas2D)
 * Inspired by Dieter Rams / Teenage Engineering / Swiss Architectural Blueprints.
 * Crisp 60fps hairline dot-matrix + reactive vermilion signal waves that respond to
 * pointer position, velocity, and selected brand index (01-06).
 */

export interface SignalFieldHandle {
  setBrandIndex: (idx: number) => void;
  destroy: () => void;
}

export function mountSignalField(container: HTMLElement): SignalFieldHandle {
  const canvas = document.createElement('canvas');
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  canvas.style.display = 'block';
  container.innerHTML = '';
  container.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return { setBrandIndex: () => {}, destroy: () => {} };
  }

  const reduced =
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
    document.documentElement.classList.contains('reduced-motion');

  let width = 0;
  let height = 0;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  let mouseX = -999;
  let mouseY = -999;
  let smoothX = -999;
  let smoothY = -999;
  let brandIdx = 0;
  let targetFreq = 1.0;
  let currentFreq = 1.0;
  let rafId = 0;
  let isVisible = true;
  let time = 0;

  // Brand-specific harmonic frequencies (01-06)
  const FREQS = [1.2, 1.0, 0.72, 0.72, 1.45, 0.85];

  function resize() {
    const rect = container.getBoundingClientRect();
    width = Math.max(rect.width, 1);
    height = Math.max(rect.height, 1);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  const onPointerMove = (e: PointerEvent) => {
    const rect = container.getBoundingClientRect();
    mouseX = e.clientX - rect.left;
    mouseY = e.clientY - rect.top;
  };

  const onPointerLeave = () => {
    mouseX = -999;
    mouseY = -999;
  };

  window.addEventListener('resize', resize, { passive: true });
  container.addEventListener('pointermove', onPointerMove, { passive: true });
  container.addEventListener('pointerleave', onPointerLeave, { passive: true });

  const observer = new IntersectionObserver(
    (entries) => {
      isVisible = entries[0]?.isIntersecting ?? true;
    },
    { threshold: 0.02 }
  );
  observer.observe(container);

  resize();

  function draw() {
    rafId = requestAnimationFrame(draw);
    if (!isVisible) return;

    time += reduced ? 0 : 0.016;
    currentFreq += (targetFreq - currentFreq) * 0.08;

    if (mouseX > -500) {
      if (smoothX < -500) {
        smoothX = mouseX;
        smoothY = mouseY;
      } else {
        smoothX += (mouseX - smoothX) * 0.14;
        smoothY += (mouseY - smoothY) * 0.14;
      }
    }

    ctx!.clearRect(0, 0, width, height);

    // 1. Precision Swiss Coordinate Dot Matrix with Pointer Repulsion
    const gap = width < 640 ? 34 : 28;
    const cols = Math.ceil(width / gap);
    const rows = Math.ceil(height / gap);

    for (let r = 0; r <= rows; r++) {
      for (let c = 0; c <= cols; c++) {
        let px = c * gap;
        let py = r * gap;
        let radius = 1;
        let alpha = 0.16;

        if (mouseX > -500) {
          const dx = px - smoothX;
          const dy = py - smoothY;
          const dist = Math.hypot(dx, dy);
          const maxR = 135;
          if (dist < maxR && dist > 0.1) {
            const force = (1 - dist / maxR) * 14;
            px += (dx / dist) * force;
            py += (dy / dist) * force;
            radius = 1 + (1 - dist / maxR) * 1.4;
            alpha = 0.16 + (1 - dist / maxR) * 0.55;
          }
        }

        ctx!.fillStyle = alpha > 0.4 ? `rgba(228, 54, 35, ${alpha})` : `rgba(32, 32, 30, ${alpha})`;
        ctx!.fillRect(px - radius * 0.5, py - radius * 0.5, radius, radius);
      }
    }

    // 2. Reactive Architectural Signal Waveforms (3 layered hairlines)
    const centerY = height * 0.54;
    const waveCount = 3;
    for (let w = 0; w < waveCount; w++) {
      ctx!.beginPath();
      const amp = (w === 0 ? 34 : w === 1 ? 20 : 11) * currentFreq;
      const speed = (w === 0 ? 1.4 : w === 1 ? -1.0 : 0.7);
      const step = 6;

      for (let x = 0; x <= width; x += step) {
        const normX = x / width;
        let y =
          centerY +
          Math.sin(normX * Math.PI * (3 + w * 1.5) * currentFreq + time * speed + brandIdx) *
            amp *
            Math.sin(normX * Math.PI);

        if (mouseX > -500) {
          const dx = x - smoothX;
          const influence = Math.exp(-(dx * dx) / 18000);
          y += (smoothY - centerY) * influence * (w === 0 ? 0.38 : 0.18);
        }

        if (x === 0) ctx!.moveTo(x, y);
        else ctx!.lineTo(x, y);
      }

      ctx!.strokeStyle =
        w === 0
          ? 'rgba(228, 54, 35, 0.85)'
          : w === 1
          ? 'rgba(32, 32, 30, 0.32)'
          : 'rgba(32, 32, 30, 0.14)';
      ctx!.lineWidth = w === 0 ? 1.8 : 1;
      ctx!.stroke();
    }

    // 3. Live Crosshair Axis Lines on Pointer
    if (mouseX > -500) {
      ctx!.strokeStyle = 'rgba(228, 54, 35, 0.25)';
      ctx!.lineWidth = 1;
      ctx!.beginPath();
      ctx!.moveTo(smoothX, 0);
      ctx!.lineTo(smoothX, height);
      ctx!.moveTo(0, smoothY);
      ctx!.lineTo(width, smoothY);
      ctx!.stroke();
    }
  }

  draw();

  return {
    setBrandIndex(idx: number) {
      brandIdx = idx;
      targetFreq = FREQS[idx] || 1.0;
    },
    destroy() {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('resize', resize);
      container.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerleave', onPointerLeave);
    },
  };
}
