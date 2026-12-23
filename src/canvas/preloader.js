const TARGET_TEXT = 'Web development & SEO for service businesses.';
const SCRAMBLE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/+-_#';

export function runPreloader(onRevealStart) {
  const container = document.getElementById('loading');
  const canvas = document.getElementById('loading-canvas');
  const textEl = document.getElementById('loading-text');
  if (!container || !canvas || !textEl) {
    onRevealStart?.();
    return;
  }

  const ctx = canvas.getContext('2d');
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = 360;
  const h = 320;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  ctx.scale(dpr, dpr);

  const cx = w / 2;
  const cy = h / 2;
  const start = performance.now();
  const duration = 1250; // smooth, crisp ~1.25s architectural construction

  function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  function frame(now) {
    const raw = Math.min((now - start) / duration, 1);
    const p = easeOutCubic(raw);

    ctx.clearRect(0, 0, w, h);

    // Architectural dashed construction lines
    ctx.save();
    ctx.strokeStyle = 'rgba(46, 230, 255, 0.25)';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 5]);
    const lineSpread = 120 * Math.min(p * 1.4, 1);
    // Vertical guides
    [-68, 0, 68].forEach((dx) => {
      ctx.beginPath();
      ctx.moveTo(cx + dx, cy - lineSpread);
      ctx.lineTo(cx + dx, cy + lineSpread);
      ctx.stroke();
    });
    // Horizontal guides
    [-62, 0, 62].forEach((dy) => {
      ctx.beginPath();
      ctx.moveTo(cx - lineSpread, cy + dy);
      ctx.lineTo(cx + lineSpread, cy + dy);
      ctx.stroke();
    });
    ctx.restore();

    // Center construction circles
    ctx.save();
    ctx.strokeStyle = 'rgba(242, 245, 247, 0.22)';
    ctx.lineWidth = 1;
    [36, 78].forEach((r, idx) => {
      const arcEnd = Math.PI * 2 * Math.min(Math.max((p - idx * 0.1) * 1.4, 0), 1);
      ctx.beginPath();
      ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + arcEnd);
      ctx.stroke();
    });
    ctx.restore();

    // X polygon points centered at (cx, cy)
    const sx = 0.62;
    const pts = [
      [118.5, -103],
      [45.5, -103],
      [0, -24],
      [-45.5, -103],
      [-118.5, -103],
      [-39, 0],
      [-118.5, 103],
      [-45.5, 103],
      [0, 24],
      [45.5, 103],
      [118.5, 103],
      [39, 0],
    ].map(([x, y]) => [cx + x * sx, cy + y * sx]);

    // Stroke outline trace
    const strokeP = Math.min(p / 0.72, 1);
    ctx.save();
    ctx.strokeStyle = '#F2F5F7';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    pts.forEach(([x, y], i) => {
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.closePath();
    ctx.setLineDash([900]);
    ctx.lineDashOffset = 900 * (1 - strokeP);
    ctx.stroke();

    // Solid fill reveal
    if (p > 0.55) {
      const fillAlpha = Math.min((p - 0.55) / 0.35, 1);
      ctx.fillStyle = `rgba(242, 245, 247, ${fillAlpha})`;
      ctx.fill();
    }
    ctx.restore();

    // Scrambled monospace text reveal
    const revealedCount = Math.floor(p * TARGET_TEXT.length);
    let out = '';
    for (let i = 0; i < TARGET_TEXT.length; i++) {
      if (i < revealedCount) {
        out += TARGET_TEXT[i];
      } else if (TARGET_TEXT[i] === ' ') {
        out += ' ';
      } else {
        out += SCRAMBLE_CHARS[(i * 7 + Math.floor(now / 45)) % SCRAMBLE_CHARS.length];
      }
    }
    textEl.textContent = out;

    if (raw < 1) {
      requestAnimationFrame(frame);
    } else {
      textEl.textContent = TARGET_TEXT;
      onRevealStart?.();
      setTimeout(() => {
        container.classList.add('is-done');
      }, 120);
    }
  }

  requestAnimationFrame(frame);
}
