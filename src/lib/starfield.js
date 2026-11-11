export function createStarfield(canvas) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const nebula = document.createElement('canvas');
  const clouds = nebula.getContext('2d');
  let width = 0;
  let height = 0;
  let stars = [];
  let frame;
  let lastDraw = 0;
  let elapsed = 0;
  let active = true;
  let targetX = 0;
  let targetY = 0;
  let offsetX = 0;
  let offsetY = 0;

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    // Cache the soft nebula; only its position changes during animation.
    nebula.width = Math.ceil(width / 2);
    nebula.height = Math.ceil(height / 2);
    let seed = 64281;
    const random = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    for (let i = 0; i < 20; i++) {
      const left = i % 2 === 0;
      const x = nebula.width * (left ? -0.04 + random() * 0.16 : 0.88 + random() * 0.16);
      const y = nebula.height * random();
      const radius = Math.max(nebula.width, nebula.height) * (0.13 + random() * 0.13);
      const color = left ? '95, 104, 191' : '98, 70, 153';
      const glow = clouds.createRadialGradient(x, y, 0, x, y, radius);
      glow.addColorStop(0, `rgba(${color}, 0.055)`);
      glow.addColorStop(0.5, `rgba(${color}, 0.025)`);
      glow.addColorStop(1, `rgba(${color}, 0)`);
      clouds.fillStyle = glow;
      clouds.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    }
    const count = Math.min(115, Math.max(32, Math.round(width * height / 15000)));
    stars = Array.from({ length: count }, () => ({
      x: random() * width,
      y: random() * height,
      radius: 0.4 + random() * 0.65,
      opacity: 0.16 + random() * 0.25,
      depth: 0.3 + random() * 0.7,
      phase: random() * Math.PI * 2,
      speed: 0.15 + random() * 0.25,
      color: random() > 0.3 ? '177, 212, 237' : '206, 189, 239',
    }));
    draw();
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);
    const still = reducedMotion.matches;
    const xOffset = still ? 0 : offsetX;
    const yOffset = still ? 0 : offsetY;
    const drift = still ? 0 : Math.sin(elapsed * 0.035) * 6;
    ctx.drawImage(nebula, -16 + xOffset * 0.3 + drift, -16 + yOffset * 0.3, width + 32, height + 32);
    for (const star of stars) {
      const shimmer = still ? 1 : 0.85 + Math.sin(elapsed * star.speed + star.phase) * 0.15;
      // Keep the center, where most text lives, quieter than the page edges.
      const edgeWeight = 0.6 + Math.abs(star.x / width - 0.5) * 0.8;
      ctx.fillStyle = `rgba(${star.color}, ${star.opacity * shimmer * edgeWeight})`;
      ctx.beginPath();
      ctx.arc(star.x + xOffset * star.depth,
        star.y + yOffset * star.depth + (still ? 0 : Math.sin(elapsed * 0.06 + star.phase) * 2),
        star.radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function loop(stamp) {
    if (!active) return;
    frame = requestAnimationFrame(loop);
    if (lastDraw && stamp - lastDraw < 1000 / 30) return;
    const delta = lastDraw ? Math.min((stamp - lastDraw) / 1000, 0.1) : 0;
    lastDraw = stamp;
    elapsed += delta;
    const smoothing = 1 - Math.exp(-2.5 * delta);
    offsetX += (targetX - offsetX) * smoothing;
    offsetY += (targetY - offsetY) * smoothing;
    draw();
  }

  function syncMotion() {
    cancelAnimationFrame(frame);
    lastDraw = 0;
    if (!active) return;
    draw();
    if (!document.hidden && !reducedMotion.matches) frame = requestAnimationFrame(loop);
  }

  function move(event) {
    if (event.pointerType === 'touch' || reducedMotion.matches) return;
    targetX = (event.clientX / width - 0.5) * 10;
    targetY = (event.clientY / height - 0.5) * 8;
  }
  function resetPointer() { targetX = 0; targetY = 0; }
  function leave(event) { if (!event.relatedTarget) resetPointer(); }

  resize();
  syncMotion();
  window.addEventListener('resize', resize);
  window.addEventListener('pointermove', move, { passive: true });
  window.addEventListener('pointerout', leave);
  window.addEventListener('blur', resetPointer);
  document.addEventListener('visibilitychange', syncMotion);
  reducedMotion.addEventListener('change', syncMotion);
  return () => {
    active = false;
    cancelAnimationFrame(frame);
    window.removeEventListener('resize', resize);
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerout', leave);
    window.removeEventListener('blur', resetPointer);
    document.removeEventListener('visibilitychange', syncMotion);
    reducedMotion.removeEventListener('change', syncMotion);
  };
}
