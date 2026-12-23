export function initOutroCanvas() {
  const glowCanvas = document.getElementById('outro-glow');
  const mainCanvas = document.getElementById('outro-canvas');
  if (!glowCanvas || !mainCanvas) return;

  const gCtx = glowCanvas.getContext('2d');
  const mCtx = mainCanvas.getContext('2d');
  let time = 0;
  let scrollProgress = 0;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    [
      [glowCanvas, gCtx],
      [mainCanvas, mCtx],
    ].forEach(([c, ctx]) => {
      const r = c.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) {
        c.width = r.width * dpr;
        c.height = r.height * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    });
  }

  resize();
  window.addEventListener('resize', resize, { passive: true });

  function draw() {
    time += 0.014;

    // 1. Ambient Cyan + Orange Glow (full-bleed)
    const gw = glowCanvas.clientWidth;
    const gh = glowCanvas.clientHeight;
    if (gw > 0 && gh > 0) {
      gCtx.clearRect(0, 0, gw, gh);

      const cx1 = gw * (0.68 + Math.sin(time * 0.55) * 0.06);
      const cy1 = gh * (0.44 + Math.cos(time * 0.48) * 0.05);
      const gradCyan = gCtx.createRadialGradient(cx1, cy1, 10, cx1, cy1, gw * 0.42);
      gradCyan.addColorStop(0, 'rgba(46, 230, 255, 0.24)');
      gradCyan.addColorStop(0.45, 'rgba(46, 230, 255, 0.07)');
      gradCyan.addColorStop(1, 'rgba(46, 230, 255, 0)');
      gCtx.fillStyle = gradCyan;
      gCtx.fillRect(0, 0, gw, gh);

      const cx2 = gw * (0.58 + Math.cos(time * 0.45) * 0.05);
      const cy2 = gh * (0.66 + Math.sin(time * 0.62) * 0.05);
      const gradOrange = gCtx.createRadialGradient(cx2, cy2, 10, cx2, cy2, gw * 0.36);
      gradOrange.addColorStop(0, 'rgba(255, 106, 31, 0.16)');
      gradOrange.addColorStop(0.5, 'rgba(255, 106, 31, 0.04)');
      gradOrange.addColorStop(1, 'rgba(255, 106, 31, 0)');
      gCtx.fillStyle = gradOrange;
      gCtx.fillRect(0, 0, gw, gh);
    }

    // 2. Full-Bleed Architectural "E R O" Blueprint Construction
    const mw = mainCanvas.clientWidth;
    const mh = mainCanvas.clientHeight;
    if (mw > 0 && mh > 0) {
      mCtx.clearRect(0, 0, mw, mh);

      const p = Math.min(1, Math.max(0.25, scrollProgress * 1.15 + 0.15 * Math.sin(time)));
      const rightX = mw * 0.94;
      const bandTop = mh * 0.28;
      const bandBot = mh * 0.72;
      const cy = mh * 0.5;

      // Subtle architectural horizontal & vertical grid lines
      mCtx.save();
      mCtx.strokeStyle = 'rgba(242, 245, 247, 0.08)';
      mCtx.lineWidth = 1;
      [bandTop, cy, bandBot].forEach((y) => {
        mCtx.beginPath();
        mCtx.moveTo(mw * 0.32, y);
        mCtx.lineTo(rightX, y);
        mCtx.stroke();
      });
      for (let i = 0; i < 6; i++) {
        const x = mw * 0.38 + i * (mw * 0.1);
        mCtx.beginPath();
        mCtx.moveTo(x, mh * 0.16);
        mCtx.lineTo(x, mh * 0.84);
        mCtx.stroke();
      }

      // Dashed compass circle around O
      mCtx.setLineDash([4, 6]);
      mCtx.strokeStyle = 'rgba(46, 230, 255, 0.22)';
      mCtx.beginPath();
      mCtx.arc(mw * 0.84, cy, mh * 0.28, 0, Math.PI * 2 * p);
      mCtx.stroke();
      mCtx.restore();

      // Bold architectural "E R O" right after the SVG "X" so lockup reads "X E R O"
      const fontSize = Math.round(Math.min(mw * 0.145, mh * 0.33));
      mCtx.font = `700 ${fontSize}px "Archivo", sans-serif`;
      mCtx.textBaseline = 'middle';
      mCtx.textAlign = 'center';

      const letters = ['E', 'R', 'O'];
      const startX = mw * 0.58;
      const gap = fontSize * 0.88;
      letters.forEach((ch, idx) => {
        const x = startX + idx * gap;
        const localP = Math.min(1, Math.max(0, (p - idx * 0.14) / 0.6));

        mCtx.save();
        mCtx.strokeStyle = `rgba(242, 245, 247, ${0.35 + localP * 0.4})`;
        mCtx.lineWidth = 1.4;
        mCtx.setLineDash([600]);
        mCtx.lineDashOffset = 600 * (1 - localP);
        mCtx.strokeText(ch, x, cy + 6);

        mCtx.fillStyle = `rgba(242, 245, 247, ${localP * 0.22})`;
        mCtx.fillText(ch, x, cy + 6);
        mCtx.restore();
      });
    }

    requestAnimationFrame(draw);
  }

  requestAnimationFrame(draw);

  return {
    setProgress(p) {
      scrollProgress = p;
    },
  };
}
