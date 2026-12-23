import '@fontsource/archivo/600.css';
import '@fontsource/archivo/700.css';
import '@fontsource/inter/300.css';
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/ibm-plex-mono/300.css';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/500.css';
import './styles/main.css';

import { runPreloader } from './canvas/preloader.js';
import { initBinaryTrail } from './canvas/binaryTrail.js';
import { initOutroCanvas } from './canvas/outroCanvas.js';
import { createWebGLScene } from './webgl/scene.js';
import { initCalculator } from './scripts/calculator.js';
import { initScrollChoreography } from './scripts/scrollChoreography.js';

function boot() {
  const gl = createWebGLScene();
  initBinaryTrail();
  const outroCtrl = initOutroCanvas();
  initCalculator();
  initScrollChoreography(gl, outroCtrl);

  runPreloader(() => {
    gl?.reveal();
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
