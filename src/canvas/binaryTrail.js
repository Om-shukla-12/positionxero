const GLYPHS = ['0', '1', '0', '1', 'X', '0', '1', '/', '+', '0', '1'];

export function initBinaryTrail() {
  const canvas = document.getElementById('binary-trail');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let width = 0;
  let height = 0;
  let dpr = 1;
  const particles = [];
  let lastSpawn = 0;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  resize();
  window.addEventListener('resize', resize, { passive: true });

  window.addEventListener(
    'pointermove',
    (e) => {
      const now = performance.now();
      if (now - lastSpawn < 24) return;
      lastSpawn = now;

      particles.push({
        x: e.clientX + (Math.random() - 0.5) * 14,
        y: e.clientY + (Math.random() - 0.5) * 14,
        vy: -0.35 - Math.random() * 0.55,
        char: GLYPHS[Math.floor(Math.random() * GLYPHS.length)],
        life: 1,
        decay: 0.022 + Math.random() * 0.015,
      });

      if (particles.length > 70) {
        particles.shift();
      }
    },
    { passive: true }
  );

  function tick() {
    ctx.clearRect(0, 0, width, height);
    const isLight = document.body.getAttribute('data-light') === 'true';

    ctx.font = '400 11px "IBM Plex Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.y += p.vy;
      p.life -= p.decay;
      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }

      ctx.fillStyle = isLight
        ? `rgba(5, 7, 10, ${p.life * 0.45})`
        : `rgba(46, 230, 255, ${p.life * 0.6})`;
      ctx.fillText(p.char, p.x, p.y);
    }

    requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);
}
