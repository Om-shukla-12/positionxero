import * as THREE from 'three';

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return { canvas: c, ctx: c.getContext('2d') };
}

/**
 * Exact geometric blocky "X" glyph from reverse-engineered site (16-point notched polygon).
 */
function drawBlockyX(ctx, x, y, w, h) {
  const s = 0.34 * w;
  const o = 0.34 * h;
  const a = (w / 2 - s) / (w - s);
  const l = h / 2 - a * (h - o);
  const c = (h / 2 - o) / (h - o);
  const u = w / 2 - c * (w - s);
  const cx = x + w / 2;
  const cy = y + h / 2;

  const pts = [
    [-w / 2, -h / 2],
    [-w / 2 + s, -h / 2],
    [0, -l],
    [w / 2 - s, -h / 2],
    [w / 2, -h / 2],
    [w / 2, -h / 2 + o],
    [u, 0],
    [w / 2, h / 2 - o],
    [w / 2, h / 2],
    [w / 2 - s, h / 2],
    [0, l],
    [-w / 2 + s, h / 2],
    [-w / 2, h / 2],
    [-w / 2, h / 2 - o],
    [-u, 0],
    [-w / 2, -h / 2 + o],
  ];

  ctx.beginPath();
  ctx.moveTo(cx + pts[0][0], cy + pts[0][1]);
  for (let i = 1; i < pts.length; i++) {
    ctx.lineTo(cx + pts[i][0], cy + pts[i][1]);
  }
  ctx.closePath();
  ctx.fill();
}

/**
 * Exact geometric blocky letterforms (E, R, O, S, V, I, C, W, K, etc.)
 * matching the target site's custom display renderer.
 */
function drawBlockyChar(ctx, ch, x, y, w, h, stroke) {
  const a = stroke;
  const rect = (rx, ry, rw, rh) => ctx.fillRect(x + rx, y + ry, rw, rh);

  switch (ch) {
    case 'X':
      drawBlockyX(ctx, x, y, w, h);
      break;
    case 'E':
      rect(0, 0, a, h);
      rect(0, 0, w, a);
      rect(0, (h - a) / 2, w * 0.82, a);
      rect(0, h - a, w, a);
      break;
    case 'O':
      rect(0, 0, w, a);
      rect(0, h - a, w, a);
      rect(0, 0, a, h);
      rect(w - a, 0, a, h);
      break;
    case 'R':
      rect(0, 0, a, h);
      rect(0, 0, w, a);
      rect(w - a, 0, a, h * 0.5);
      rect(0, h * 0.5 - a / 2, w, a);
      ctx.beginPath();
      ctx.moveTo(x + w * 0.45, y + h * 0.5);
      ctx.lineTo(x + w * 0.45 + a, y + h * 0.5);
      ctx.lineTo(x + w, y + h);
      ctx.lineTo(x + w - a, y + h);
      ctx.closePath();
      ctx.fill();
      break;
    case 'S':
      rect(0, 0, w, a);
      rect(0, 0, a, h * 0.5);
      rect(0, (h - a) / 2, w, a);
      rect(w - a, h * 0.5, a, h * 0.5);
      rect(0, h - a, w, a);
      break;
    case 'V':
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + a, y);
      ctx.lineTo(x + w * 0.5 + a * 0.45, y + h);
      ctx.lineTo(x + w * 0.5 - a * 0.45, y + h);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(x + w - a, y);
      ctx.lineTo(x + w, y);
      ctx.lineTo(x + w * 0.5 + a * 0.45, y + h);
      ctx.lineTo(x + w * 0.5 - a * 0.45, y + h);
      ctx.closePath();
      ctx.fill();
      break;
    case 'I':
      rect((w - a) / 2, 0, a, h);
      break;
    case 'C':
      rect(0, 0, w, a);
      rect(0, 0, a, h);
      rect(0, h - a, w, a);
      break;
    case 'K':
      rect(0, 0, a, h);
      ctx.beginPath();
      ctx.moveTo(x + a, y + h * 0.5);
      ctx.lineTo(x + w - a, y);
      ctx.lineTo(x + w, y);
      ctx.lineTo(x + a * 1.6, y + h * 0.55);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(x + a, y + h * 0.5);
      ctx.lineTo(x + a * 1.6, y + h * 0.45);
      ctx.lineTo(x + w, y + h);
      ctx.lineTo(x + w - a, y + h);
      ctx.closePath();
      ctx.fill();
      break;
    case 'W': {
      const c = a * 0.9;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + c, y);
      ctx.lineTo(x + w * 0.3, y + h);
      ctx.lineTo(x + w * 0.3 - c, y + h);
      ctx.closePath();
      ctx.moveTo(x + w * 0.3 - c, y + h);
      ctx.lineTo(x + w * 0.3, y + h);
      ctx.lineTo(x + w * 0.5 + c / 2, y + h * 0.25);
      ctx.lineTo(x + w * 0.5 - c / 2, y + h * 0.25);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(x + w - c, y);
      ctx.lineTo(x + w, y);
      ctx.lineTo(x + w * 0.7, y + h);
      ctx.lineTo(x + w * 0.7 - c, y + h);
      ctx.closePath();
      ctx.moveTo(x + w * 0.7 - c, y + h);
      ctx.lineTo(x + w * 0.7, y + h);
      ctx.lineTo(x + w * 0.5 + c / 2, y + h * 0.25);
      ctx.lineTo(x + w * 0.5 - c / 2, y + h * 0.25);
      ctx.closePath();
      ctx.fill();
      break;
    }
    default:
      rect(0, 0, w, a);
      rect(0, h - a, w, a);
      rect(0, 0, a, h);
      break;
  }
}

export function renderBlockyWordCanvas(word, canvasW, canvasH, glyphH, opts = {}) {
  const { canvas, ctx } = makeCanvas(canvasW, canvasH);
  ctx.fillStyle = '#FFFFFF';
  const stroke = glyphH * (opts.stroke ?? 0.22);
  const gap = glyphH * (opts.gap ?? 0.16);
  const widths = {
    A: 1.15,
    W: 1.35,
    M: 1.3,
    I: 0.34,
    L: 0.82,
    C: 0.92,
    H: 1,
    E: 0.9,
    O: 1,
    R: 0.95,
    K: 1,
    S: 0.92,
    V: 1.1,
    X: 1.1,
  };

  let totalW = 0;
  for (const ch of word) totalW += glyphH * (widths[ch] ?? 1) + gap;
  totalW -= gap;

  let curX = (canvasW - totalW) / 2;
  const startY = (canvasH - glyphH) / 2;
  for (const ch of word) {
    const gw = glyphH * (widths[ch] ?? 1);
    drawBlockyChar(ctx, ch, curX, startY, gw, glyphH, stroke);
    curX += gw + gap;
  }
  return canvas;
}

export function createXeroWordmarkTexture() {
  const canvas = renderBlockyWordCanvas('XERO', 1204, 250, 190, {
    stroke: 0.22,
    gap: 0.2,
  });
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

export function createServicesBgTexture() {
  const canvas = renderBlockyWordCanvas('SERVICES', 1074, 192, 148, {
    stroke: 0.24,
    gap: 0.12,
  });
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * 4x4 "WORKS" typography atlas matching the target site's mixed font/blocky grid.
 */
export function createWorksAtlasTexture() {
  const cellW = 512;
  const cellH = 176;
  const cols = 4;
  const rows = 4;
  const { canvas, ctx } = makeCanvas(cellW * cols, cellH * rows);
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const styles = [
    { font: '700 94px "Archivo", sans-serif', alpha: 1.0 },
    { font: '400 76px "IBM Plex Mono", monospace', alpha: 0.72 },
    { blocky: true, alpha: 0.92 },
    { font: '200 84px "Inter", sans-serif', alpha: 0.58 },
    { font: '600 92px "Archivo", sans-serif', alpha: 0.66, outline: true },
    { font: '500 78px "Inter", sans-serif', alpha: 0.8 },
    { font: '300 72px "IBM Plex Mono", monospace', alpha: 0.52, outline: true },
    { font: '700 100px "Archivo", sans-serif', alpha: 0.88, scaleX: 0.65 },
    { font: '400 80px "IBM Plex Mono", monospace', alpha: 0.95 },
    { blocky: true, alpha: 0.6 },
    { font: '600 88px "Inter", sans-serif', alpha: 0.74, outline: true },
    { font: '700 88px "Archivo", sans-serif', alpha: 0.62, scaleX: 1.15 },
    { font: '300 72px "Inter", sans-serif', alpha: 0.55 },
    { font: '700 94px "Archivo", sans-serif', alpha: 0.7, outline: true },
    { font: '400 76px "IBM Plex Mono", monospace', alpha: 0.85, scaleX: 0.78 },
    { blocky: true, alpha: 0.78 },
  ];

  styles.forEach((st, idx) => {
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    const ox = col * cellW;
    const oy = row * cellH;
    ctx.save();
    ctx.translate(ox, oy);
    ctx.globalAlpha = st.alpha;
    if (st.blocky) {
      const bc = renderBlockyWordCanvas('WORKS', cellW, cellH, cellH * 0.52, {
        stroke: 0.2,
        gap: 0.16,
      });
      ctx.drawImage(bc, 0, 0);
    } else {
      ctx.font = st.font;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.translate(cellW / 2, cellH / 2 + 4);
      if (st.scaleX) ctx.scale(st.scaleX, 1);
      if (st.outline) {
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2.5;
        ctx.strokeText('WORKS', 0, 0);
      } else {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText('WORKS', 0, 0);
      }
    }
    ctx.restore();
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2.2, 2.2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Tileable 4-channel smooth value noise texture for frosted glass prism & animated mosaic wall.
 */
export function createFlowNoiseTexture() {
  const size = 256;
  const data = new Uint8Array(size * size * 4);

  function hash2(ix, iy, seed) {
    const n = Math.sin(ix * 127.1 + iy * 311.7 + seed * 74.7) * 43758.5453123;
    return n - Math.floor(n);
  }

  function smoothNoise(x, y, freq, seed) {
    const gx = x * freq;
    const gy = y * freq;
    const ix = Math.floor(gx);
    const iy = Math.floor(gy);
    const fx = gx - ix;
    const fy = gy - iy;
    const u = fx * fx * (3 - 2 * fx);
    const v = fy * fy * (3 - 2 * fy);
    const m = (val) => ((val % freq) + freq) % freq;
    const a = hash2(m(ix), m(iy), seed);
    const b = hash2(m(ix + 1), m(iy), seed);
    const c = hash2(m(ix), m(iy + 1), seed);
    const d = hash2(m(ix + 1), m(iy + 1), seed);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  function fbm(x, y, seed) {
    let val = 0;
    let amp = 0.52;
    let freq = 4;
    for (let i = 0; i < 4; i++) {
      val += smoothNoise(x, y, freq, seed + i * 19.3) * amp;
      freq *= 2;
      amp *= 0.48;
    }
    return Math.min(1, Math.max(0, val));
  }

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const v = y / size;
      const i = (y * size + x) * 4;
      data[i + 0] = Math.floor(fbm(u, v, 1.1) * 255);
      data[i + 1] = Math.floor(fbm(u, v, 17.7) * 255);
      data[i + 2] = Math.floor(fbm(u, v, 43.3) * 255);
      data[i + 3] = Math.floor(fbm(u, v, 91.9) * 255);
    }
  }

  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Procedural 6-face studio reflection CubeTexture so the glass X prism has vivid specular highlights.
 */
export function createStudioEnvMap() {
  const size = 128;
  const faces = [];

  for (let f = 0; f < 6; f++) {
    const { canvas, ctx } = makeCanvas(size, size);
    const bg = ctx.createLinearGradient(0, 0, size, size);
    bg.addColorStop(0, '#070B12');
    bg.addColorStop(0.5, '#0D2636');
    bg.addColorStop(1, '#05070A');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, size, size);

    // Bright cyan/white softbox strip reflections
    ctx.fillStyle = f % 2 === 0 ? 'rgba(46, 230, 255, 0.72)' : 'rgba(242, 245, 247, 0.85)';
    ctx.fillRect(size * 0.12, size * 0.18, size * 0.76, size * 0.14);

    if (f === 1 || f === 4) {
      ctx.fillStyle = 'rgba(255, 106, 31, 0.45)';
      ctx.fillRect(size * 0.18, size * 0.7, size * 0.64, size * 0.1);
    } else {
      ctx.fillStyle = 'rgba(180, 240, 255, 0.55)';
      ctx.fillRect(size * 0.08, size * 0.62, size * 0.4, size * 0.18);
    }

    faces.push(canvas);
  }

  const cube = new THREE.CubeTexture(faces);
  cube.needsUpdate = true;
  return cube;
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function paintWorkCardContent(ctx, config, bgImg) {
  const W = 1280;
  const H = 720;

  if (bgImg) {
    // Full-bleed cover crop
    const imgRatio = bgImg.width / bgImg.height;
    const targetRatio = W / H;
    let sw = bgImg.width;
    let sh = bgImg.height;
    let sx = 0;
    let sy = 0;
    if (imgRatio > targetRatio) {
      sw = sh * targetRatio;
      sx = (bgImg.width - sw) / 2;
    } else {
      sh = sw / targetRatio;
      sy = (bgImg.height - sh) / 2;
    }
    ctx.drawImage(bgImg, sx, sy, sw, sh, 0, 0, W, H);

    // Subtle left scrim for crisp headline readability
    const scrim = ctx.createLinearGradient(0, 0, W * 0.72, 0);
    scrim.addColorStop(0, config.scrimLeft ?? 'rgba(5, 7, 10, 0.88)');
    scrim.addColorStop(0.55, config.scrimMid ?? 'rgba(5, 7, 10, 0.45)');
    scrim.addColorStop(1, 'rgba(5, 7, 10, 0.08)');
    ctx.fillStyle = scrim;
    ctx.fillRect(0, 0, W, H);
  } else {
    const grad = ctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, config.bgTop);
    grad.addColorStop(1, config.bgBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    const glow = ctx.createRadialGradient(900, 320, 40, 900, 320, 560);
    glow.addColorStop(0, config.glowColor);
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    // Decorative glowing node/bar grid for non-photo cards
    ctx.save();
    for (let i = 0; i < 48; i++) {
      const px = 660 + ((i * 127) % 560);
      const py = 120 + ((i * 93) % 500);
      ctx.fillStyle = config.glowColor;
      ctx.globalAlpha = 0.28 + ((i * 19) % 50) / 100;
      ctx.beginPath();
      ctx.arc(px, py, 2 + (i % 4), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Minimal browser chrome
  ctx.fillStyle = 'rgba(5, 7, 10, 0.42)';
  ctx.fillRect(0, 0, W, 48);
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  [28, 48, 68].forEach((cx) => {
    ctx.beginPath();
    ctx.arc(cx, 24, 4.5, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.fillStyle = 'rgba(255,255,255,0.62)';
  ctx.font = '400 15px "IBM Plex Mono", monospace';
  ctx.fillText(config.url, 104, 29);

  if (config.hideOverlayCard) {
    // Bold editorial hero overlay (e.g., Vital Socks "VITAL" style)
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    ctx.font = '700 190px "Archivo", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(config.heroWord || '', W / 2, H * 0.42);
    ctx.textAlign = 'left';

    ctx.fillStyle = config.accent;
    ctx.font = '500 16px "IBM Plex Mono", monospace';
    ctx.fillText(config.eyebrow, 82, H - 150);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 42px "Archivo", sans-serif';
    ctx.fillText(config.headlineLines[0] || '', 82, H - 96);
    return;
  }

  // Eyebrow
  ctx.fillStyle = config.accent;
  ctx.font = '500 15px "IBM Plex Mono", monospace';
  ctx.fillText(config.eyebrow, 82, 165);

  // Headline
  ctx.fillStyle = config.titleColor;
  ctx.font = '700 66px "Archivo", sans-serif';
  config.headlineLines.forEach((line, i) => {
    ctx.fillText(line, 82, 245 + i * 74);
  });

  // Subcopy
  ctx.fillStyle = config.subColor;
  ctx.font = '400 22px "Inter", sans-serif';
  config.subLines.forEach((line, i) => {
    ctx.fillText(line, 82, 430 + i * 34);
  });

  // CTA Pill
  drawRoundedRect(ctx, 82, 526, 232, 54, 27);
  ctx.fillStyle = config.accent;
  ctx.fill();
  ctx.fillStyle = config.ctaText;
  ctx.font = '600 18px "Inter", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(config.ctaLabel, 198, 560);
  ctx.textAlign = 'left';

  if (!bgImg) {
    // Right UI card mockup
    drawRoundedRect(ctx, 790, 140, 405, 450, 16);
    ctx.fillStyle = config.cardBg;
    ctx.fill();
    ctx.strokeStyle = config.cardBorder;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = config.accent;
    ctx.font = '500 14px "IBM Plex Mono", monospace';
    ctx.fillText(config.cardBadge, 826, 192);

    ctx.fillStyle = config.titleColor;
    ctx.font = '700 32px "Archivo", sans-serif';
    ctx.fillText(config.cardMetric, 826, 248);

    for (let i = 0; i < 6; i++) {
      const bh = 48 + ((i * 39) % 140);
      ctx.fillStyle = i === 5 ? config.accent : 'rgba(255,255,255,0.14)';
      drawRoundedRect(ctx, 826 + i * 55, 535 - bh, 36, bh, 6);
      ctx.fill();
    }
  }
}

export function createWorkCardTexture(config) {
  const { canvas, ctx } = makeCanvas(1280, 720);
  paintWorkCardContent(ctx, config, null);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;

  // Upgrade seamlessly once Nano Banana image loads
  if (config.bgImage) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      paintWorkCardContent(ctx, config, img);
      tex.needsUpdate = true;
    };
    img.src = config.bgImage;
  }

  return tex;
}

export const WORK_CARD_CONFIGS = [
  {
    url: 'cognexa.co.za',
    bgTop: '#04060E',
    bgBottom: '#0A1328',
    glowColor: 'rgba(59, 130, 246, 0.36)',
    accent: '#3B82F6',
    titleColor: '#F2F5F7',
    subColor: '#A3AEB8',
    ctaText: '#FFFFFF',
    ctaLabel: 'Start your build',
    eyebrow: 'AI BUSINESS SOLUTIONS',
    headlineLines: ['AI business', 'automation for South', 'African companies'],
    subLines: ['AI receptionists, WhatsApp chatbots & custom', 'retrieval pipelines built to run 24/7.'],
    cardBg: 'rgba(10, 18, 36, 0.88)',
    cardBorder: 'rgba(59, 130, 246, 0.42)',
    cardBadge: 'AI SEARCH + AUTOMATION',
    cardMetric: '24/7 Lead Triage',
  },
  {
    url: 'tinyhomessa.co.za',
    bgImage: '/img/works/tinyhomes.jpg',
    scrimLeft: 'rgba(8, 12, 10, 0.88)',
    scrimMid: 'rgba(8, 12, 10, 0.35)',
    bgTop: '#121816',
    bgBottom: '#1C2621',
    glowColor: 'rgba(255, 106, 31, 0.28)',
    accent: '#FF6A1F',
    titleColor: '#F2F5F7',
    subColor: '#D4DDD7',
    ctaText: '#05070A',
    ctaLabel: 'Configure Model',
    eyebrow: 'MODULAR LIVING · SA',
    headlineLines: ['Prefabricated homes,', 'priced online.'],
    subLines: ['Spec your floorplan, finishes & delivery', 'radius for an instant quote.'],
    cardBg: 'rgba(20, 28, 24, 0.9)',
    cardBorder: 'rgba(255, 106, 31, 0.4)',
    cardBadge: 'CONFIGURATOR',
    cardMetric: 'R485,000 Base',
  },
  {
    url: 'otakukulture.co.za',
    bgImage: '/img/works/otaku.jpg',
    scrimLeft: 'rgba(16, 6, 16, 0.86)',
    scrimMid: 'rgba(16, 6, 16, 0.35)',
    bgTop: '#140914',
    bgBottom: '#230D24',
    glowColor: 'rgba(236, 72, 153, 0.35)',
    accent: '#F43F5E',
    titleColor: '#F2F5F7',
    subColor: '#EAD0E0',
    ctaText: '#FFFFFF',
    ctaLabel: 'Shop Drops',
    eyebrow: 'ANIME × STREETWEAR',
    headlineLines: ['Built for the', 'midnight drop.'],
    subLines: ['High-speed mobile storefront tuned for', 'social traffic and instant checkout.'],
    cardBg: 'rgba(30, 12, 32, 0.88)',
    cardBorder: 'rgba(244, 63, 94, 0.4)',
    cardBadge: 'E-COMMERCE',
    cardMetric: '3.8% Conv. Rate',
  },
  {
    url: 'cajeebotes.co.za',
    bgTop: '#131624',
    bgBottom: '#1F243A',
    glowColor: 'rgba(167, 139, 250, 0.35)',
    accent: '#A78BFA',
    titleColor: '#F8FAFC',
    subColor: '#CBD5E1',
    ctaText: '#0F172A',
    ctaLabel: 'Book on WhatsApp',
    eyebrow: 'CLINICAL ORTHOTICS',
    headlineLines: ['Care that starts', 'with a message.'],
    subLines: ['Local search visibility across Gauteng with', 'direct WhatsApp patient assessments.'],
    cardBg: 'rgba(24, 29, 46, 0.9)',
    cardBorder: 'rgba(167, 139, 250, 0.42)',
    cardBadge: 'LOCAL SEO',
    cardMetric: '#1 Map Pack',
  },
  {
    url: 'vitalsocks.co.za',
    bgImage: '/img/works/vital.jpg',
    hideOverlayCard: true,
    heroWord: 'VITAL',
    scrimLeft: 'rgba(4, 38, 92, 0.35)',
    scrimMid: 'rgba(4, 38, 92, 0.08)',
    bgTop: '#042F5C',
    bgBottom: '#084B8A',
    glowColor: 'rgba(46, 230, 255, 0.38)',
    accent: '#2EE6FF',
    titleColor: '#FFFFFF',
    subColor: '#D6ECFF',
    ctaText: '#05070A',
    ctaLabel: 'Find Your Fit',
    eyebrow: 'CUSTOM SHOPIFY · FIT FINDER',
    headlineLines: ['Compression that fits.'],
    subLines: [],
  },
  {
    url: 'austekengineering.co.za',
    bgImage: '/img/works/austek.jpg',
    scrimLeft: 'rgba(5, 8, 14, 0.88)',
    scrimMid: 'rgba(5, 8, 14, 0.35)',
    bgTop: '#060A12',
    bgBottom: '#0E1726',
    glowColor: 'rgba(59, 130, 246, 0.38)',
    accent: '#2563EB',
    titleColor: '#F2F5F7',
    subColor: '#C2CEDB',
    ctaText: '#FFFFFF',
    ctaLabel: 'Request Quote',
    eyebrow: 'INDUSTRIAL FABRICATION',
    headlineLines: ['Welds that', 'hold.'],
    subLines: ['Coded welding and stainless fabrication for', 'Gauteng plants — RFQs in one click.'],
    cardBg: 'rgba(12, 20, 34, 0.92)',
    cardBorder: 'rgba(37, 99, 235, 0.45)',
    cardBadge: 'B2B LEAD GEN',
    cardMetric: 'Direct RFQs',
  },
  {
    url: 'peakleads.co.za',
    bgTop: '#070A10',
    bgBottom: '#101824',
    glowColor: 'rgba(46, 230, 255, 0.34)',
    accent: '#2EE6FF',
    titleColor: '#F2F5F7',
    subColor: '#A3AEB8',
    ctaText: '#05070A',
    ctaLabel: 'Book Strategy Call',
    eyebrow: 'TRADES LEAD ENGINE',
    headlineLines: ['SEO and AI SEO', 'that get you found.'],
    subLines: ['Scroll-driven 3D experience with dedicated', 'service pages and call booking.'],
    cardBg: 'rgba(14, 19, 27, 0.9)',
    cardBorder: 'rgba(46, 230, 255, 0.44)',
    cardBadge: 'POSITION ZERO',
    cardMetric: 'Booked Calls',
  },
];

export const SERVICE_CARD_CONFIGS = [
  {
    url: 'hand-built.code',
    bgImage: '/img/works/austek.jpg',
    scrimLeft: 'rgba(5, 7, 10, 0.9)',
    scrimMid: 'rgba(5, 7, 10, 0.55)',
    bgTop: '#07090D',
    bgBottom: '#0D131D',
    glowColor: 'rgba(255, 106, 31, 0.25)',
    accent: '#FF6A1F',
    titleColor: '#F2F5F7',
    subColor: '#A3AEB8',
    ctaText: '#05070A',
    ctaLabel: '99/100 Speed',
    eyebrow: 'HAND-BUILT · NO WORDPRESS',
    headlineLines: ['Welds that', 'hold.'],
    subLines: ['Custom-coded landing pages with every', 'phone click & form fill tracked.'],
  },
  {
    url: 'position-zero.ai',
    bgTop: '#05090F',
    bgBottom: '#091824',
    glowColor: 'rgba(46, 230, 255, 0.35)',
    accent: '#2EE6FF',
    titleColor: '#F2F5F7',
    subColor: '#A3AEB8',
    ctaText: '#05070A',
    ctaLabel: 'Named Source',
    eyebrow: 'POSITION ZERO · AI ANSWERS',
    headlineLines: ['Cited by', 'Google & AI.'],
    subLines: ['Technical SEO, schema & entity authority', 'for Google AI Overviews and ChatGPT.'],
    cardBg: 'rgba(10, 20, 30, 0.92)',
    cardBorder: 'rgba(46, 230, 255, 0.48)',
    cardBadge: 'AI VISIBILITY',
    cardMetric: 'Snippet #0',
  },
];
