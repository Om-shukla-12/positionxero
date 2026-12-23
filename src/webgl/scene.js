import * as THREE from 'three';
import {
  createXeroWordmarkTexture,
  createWorksAtlasTexture,
  createServicesBgTexture,
  createFlowNoiseTexture,
  createStudioEnvMap,
  createWorkCardTexture,
  WORK_CARD_CONFIGS,
  SERVICE_CARD_CONFIGS,
} from './textures.js';

// Exact 16-point notched X dimensions from reverse-engineered site
const X_W = 0.4333;
const X_H = 0.3764;
const X_DEPTH = 0.106;

function getXPolygonPoints(w = X_W, h = X_H) {
  const hw = w / 2;
  const hh = h / 2;
  const i = 0.34 * w;
  const s = 0.34 * h;
  const o = (hw - i) / (2 * hw - i);
  const a = hh - o * (2 * hh - s);
  const l = (hh - s) / (2 * hh - s);
  const c = hw - l * (2 * hw - i);
  return [
    [-hw, hh],
    [-hw + i, hh],
    [0, a],
    [hw - i, hh],
    [hw, hh],
    [hw, hh - s],
    [c, 0],
    [hw, -hh + s],
    [hw, -hh],
    [hw - i, -hh],
    [0, -a],
    [-hw + i, -hh],
    [-hw, -hh],
    [-hw, -hh + s],
    [-c, 0],
    [-hw, hh - s],
  ];
}

function createExtrudedPrismHalf(isUpper) {
  const pts = getXPolygonPoints();
  const shape = new THREE.Shape();
  // Build full 16-point silhouette clipped either above or below y=0.002 for clean split
  const halfPts = isUpper
    ? [
        pts[0],
        pts[1],
        pts[2],
        pts[3],
        pts[4],
        pts[5],
        pts[6],
        [pts[6][0], 0.002],
        [pts[14][0], 0.002],
        pts[14],
        pts[15],
      ]
    : [
        [pts[14][0], -0.002],
        [pts[6][0], -0.002],
        pts[6],
        pts[7],
        pts[8],
        pts[9],
        pts[10],
        pts[11],
        pts[12],
        pts[13],
        pts[14],
      ];

  shape.moveTo(halfPts[0][0], halfPts[0][1]);
  for (let i = 1; i < halfPts.length; i++) {
    shape.lineTo(halfPts[i][0], halfPts[i][1]);
  }
  shape.closePath();

  const bevel = 0.019 * X_W;
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: X_DEPTH - bevel * 2,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 3,
  });
  geo.translate(0, 0, -(X_DEPTH - bevel * 2) / 2);
  return geo;
}

function createFullXGeo() {
  const pts = getXPolygonPoints();
  const shape = new THREE.Shape();
  shape.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) shape.lineTo(pts[i][0], pts[i][1]);
  shape.closePath();
  const bevel = 0.019 * X_W;
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: X_DEPTH - bevel * 2,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -(X_DEPTH - bevel * 2) / 2);
  return geo;
}

function createCurvedPlaneGeometry(width, height, radius, segW = 32, segH = 12) {
  const geo = new THREE.PlaneGeometry(width, height, segW, segH);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const angle = x / radius;
    pos.setX(i, Math.sin(angle) * radius);
    pos.setZ(i, Math.cos(angle) * radius - radius);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Curved cylindrical or planar grid shader with crisp + / - crosshair ticks at intersections.
 */
function createCoordinateGrid({ dark = true, cylinder = true }) {
  const group = new THREE.Group();
  const color = dark ? new THREE.Color('#F2F5F7') : new THREE.Color('#10161C');
  const uniforms = {
    uScale: { value: new THREE.Vector3(14.8, 14.8, 1) },
    uCylinder: { value: cylinder ? 1.0 : 0.0 },
    uGrid: { value: new THREE.Vector2(dark ? 48 : 34, dark ? 48 : 34) },
    uScroll: { value: 0 },
    uColor: { value: color },
    uAlpha: { value: dark ? 0.085 : 0.09 },
  };

  const vert = `
    uniform vec3 uScale;
    uniform float uCylinder;
    varying vec2 vUv;
    void main() {
      vUv = uv;
      vec3 p = position * uScale;
      if (uCylinder > 0.5) {
        float theta = position.x * 2.1;
        p.x = sin(theta) * uScale.x * 0.45;
        p.z = -cos(theta) * uScale.x * 0.45 + 1.8;
      } else {
        p.z = -3.0;
      }
      gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
    }
  `;

  const gridFrag = `
    uniform vec2 uGrid;
    uniform float uScroll;
    uniform vec3 uColor;
    uniform float uAlpha;
    varying vec2 vUv;
    void main() {
      vec2 g = fract(vec2(vUv.x, vUv.y + uScroll * 0.15) * uGrid);
      vec2 edge = min(g, 1.0 - g);
      float lineX = smoothstep(0.03, 0.0, edge.x);
      float lineY = smoothstep(0.03, 0.0, edge.y);
      float line = max(lineX, lineY);
      gl_FragColor = vec4(uColor, line * uAlpha);
    }
  `;

  const crossFrag = `
    uniform vec2 uGrid;
    uniform float uScroll;
    uniform vec3 uColor;
    uniform float uAlpha;
    varying vec2 vUv;
    void main() {
      vec2 cell = fract(vec2(vUv.x, vUv.y + uScroll * 0.15) * (uGrid * 0.25)) - 0.5;
      float armH = smoothstep(0.008, 0.002, abs(cell.y)) * step(abs(cell.x), 0.042);
      float armV = smoothstep(0.008, 0.002, abs(cell.x)) * step(abs(cell.y), 0.042);
      float tick = max(armH, armV);
      gl_FragColor = vec4(uColor, tick * (uAlpha * 1.65));
    }
  `;

  const gridMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1, 64, 32),
    new THREE.ShaderMaterial({
      vertexShader: vert,
      fragmentShader: gridFrag,
      uniforms,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  gridMesh.renderOrder = -999;
  group.add(gridMesh);

  const crossMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1, 64, 32),
    new THREE.ShaderMaterial({
      vertexShader: vert,
      fragmentShader: crossFrag,
      uniforms,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  crossMesh.renderOrder = -998;
  group.add(crossMesh);

  return { group, uniforms };
}

export function createWebGLScene() {
  const canvas = document.getElementById('gl-canvas');
  if (!canvas) return null;

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight, false);

  let width = window.innerWidth;
  let height = window.innerHeight;
  let dpr = renderer.getPixelRatio();

  const makeRT = (w, h, opts = {}) =>
    new THREE.WebGLRenderTarget(Math.max(1, Math.floor(w)), Math.max(1, Math.floor(h)), {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      ...opts,
    });

  let rtMain = makeRT(width * dpr, height * dpr);
  let rtMission = makeRT(width * dpr, height * dpr);
  let rtService = makeRT(width * dpr, height * dpr);
  let rtThumbs = makeRT(width * dpr, height * dpr);
  let rtBack = makeRT(width * dpr, height * dpr);
  let rtBloomA = makeRT((width * dpr) / 4, (height * dpr) / 4);
  let rtBloomB = makeRT((width * dpr) / 4, (height * dpr) / 4);

  // Shared noise & studio environment map
  const noiseTex = createFlowNoiseTexture();
  const envMap = createStudioEnvMap();
  const xeroTex = createXeroWordmarkTexture();
  const worksAtlasTex = createWorksAtlasTexture();

  // Cameras
  const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
  camera.position.set(0, 0, 4.9);

  const aspect = width / height;
  const orthoSize = 3.2;
  const missionCamera = new THREE.OrthographicCamera(
    -orthoSize * aspect,
    orthoSize * aspect,
    orthoSize,
    -orthoSize,
    0.1,
    100
  );
  missionCamera.position.set(0, 0, 5);

  const serviceCamera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
  serviceCamera.position.set(0, 0, 5.2);

  // ===========================
  // 1. MAIN DARK SCENE
  // ===========================
  const mainScene = new THREE.Scene();
  mainScene.background = new THREE.Color('#05070A');

  const gridDark = createCoordinateGrid({ dark: true, cylinder: true });
  mainScene.add(gridDark.group);

  // Curved Mosaic "Video-like Clip" Wall behind XERO & Glass Prism
  // Reproduces vT/xT/ST animated shaders + panel seams + tiled XERO + WORKS atlas sweep
  const wallGeo = createCurvedPlaneGeometry(9.6, 5.6, 6.2, 48, 20);
  const wallMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uNoiseTex: { value: noiseTex },
      uLogoTex: { value: xeroTex },
      uWorksAtlasTex: { value: worksAtlasTex },
      uTime: { value: 0 },
      uWorksBand: { value: 0 }, // 0 in KV (cyan mosaic clip), 1 in hero/stakes (WORKS wall)
      uPointer: { value: new THREE.Vector2(0.5, 0.5) },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D uNoiseTex;
      uniform sampler2D uLogoTex;
      uniform sampler2D uWorksAtlasTex;
      uniform float uTime;
      uniform float uWorksBand;
      uniform vec2 uPointer;
      varying vec2 vUv;

      float hash21(vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }

      void main() {
        // Curved mosaic tile grid (12 x 6 panels with crisp dark seams)
        vec2 gridDims = vec2(10.0, 5.0);
        vec2 tileId = floor(vUv * gridDims);
        vec2 tileUv = fract(vUv * gridDims);
        vec2 seamMask = smoothstep(0.0, 0.025, tileUv) * smoothstep(0.0, 0.025, 1.0 - tileUv);
        float seam = seamMask.x * seamMask.y;

        // Per-tile animated glitch UV offset & subtle panel flicker
        float tick = floor(uTime * 0.45);
        float tileHash = hash21(tileId + tick * 0.17);
        vec2 shift = (vec2(hash21(tileId + 3.1), hash21(tileId + 7.4)) - 0.5) * 0.14 * step(0.82, tileHash);

        // Sample animated flow noise for the video-like cyan/ink/amber shader patterns (vT + xT + ST)
        vec2 nUv1 = vUv * 1.45 + vec2(uTime * 0.032, -uTime * 0.024) + shift;
        vec2 nUv2 = vUv * 2.1 + vec2(-uTime * 0.025, uTime * 0.036);
        vec4 n = texture2D(uNoiseTex, nUv1);
        vec4 n2 = texture2D(uNoiseTex, nUv2 + (n.xy - 0.5) * 0.45);

        // Pattern vT: glowing cyan organic fluid
        vec3 patCyan = vec3(
          smoothstep(0.45, 0.95, n.x),
          smoothstep(0.18, 0.92, n2.y),
          smoothstep(0.02, 0.88, n.z)
        ) * vec3(0.10, 0.66, 0.90);

        // Pattern ST: deep ink + bright signal cyan + sparse amber accents
        vec3 patSignal = vec3(0.020, 0.027, 0.039);
        patSignal = mix(patSignal, vec3(0.180, 0.902, 1.000), smoothstep(0.48, 0.88, n2.w));
        patSignal = mix(patSignal, vec3(1.000, 0.416, 0.122), smoothstep(0.84, 0.98, n.y));

        // Pattern xT: crisp architectural horizontal scan bands inside select panels
        float bands = step(0.5, fract(n2.w * 7.0 + uTime * 0.08));
        vec3 patBands = vec3(bands * 0.24, bands * 0.34, bands * 0.40);

        float blendPhase = 0.5 + 0.5 * sin(uTime * 0.22 + tileId.x * 0.35);
        vec3 mosaic = mix(patCyan, patSignal, blendPhase);
        mosaic = mix(mosaic, patBands, step(0.76, hash21(tileId + floor(uTime * 0.2) * 0.11)) * 0.48);

        // Burn faint scrolling XERO wordmarks into the background panels
        vec2 logoUv = vUv * vec2(2.0, 4.0);
        logoUv.x += uTime * 0.045 * (mod(floor(logoUv.y), 2.0) * 2.0 - 1.0);
        float logoAlpha = texture2D(uLogoTex, fract(logoUv)).a;
        mosaic += vec3(0.24, 0.38, 0.46) * logoAlpha * 0.38 * (1.0 - uWorksBand);

        // Occasional blackout panels for authentic technical HUD mosaic feel
        float panelDim = mix(0.22, 1.0, step(0.24, hash21(tileId * 1.3 + floor(uTime * 0.35) * 0.23)));
        mosaic *= panelDim * seam;

        // Soft vignette fade around edges of curved wall
        vec2 edgeD = abs(vUv - 0.5) * 2.0;
        float wallFade = smoothstep(1.02, 0.28, edgeD.x) * smoothstep(1.05, 0.18, edgeD.y);

        // WORKS 4x4 typography wall (sweeps in during hero / stakes)
        vec2 wUv = vUv * vec2(1.8, 2.2) + vec2(uTime * 0.02, 0.0);
        float worksAlpha = texture2D(uWorksAtlasTex, wUv).a;
        vec3 worksCol = vec3(0.92, 0.96, 1.0) * worksAlpha * 0.65;

        // Base subtle cyan brightness behind KV hero so prism refracts vivid cyan/white
        vec3 kvCol = mosaic * (0.68 + 0.32 * (1.0 - uWorksBand));
        vec3 finalCol = mix(kvCol, mosaic * 0.22 + worksCol, uWorksBand);

        // Subtle interactive pointer highlight on the glass wall
        float ptrDist = length(vUv - uPointer);
        finalCol += vec3(0.18, 0.90, 1.0) * exp(-ptrDist * 8.0) * 0.16;

        gl_FragColor = vec4(finalCol, wallFade * 0.95);
      }
    `,
  });
  const wallMesh = new THREE.Mesh(wallGeo, wallMat);
  wallMesh.position.set(0, 0, -2.15);
  mainScene.add(wallMesh);

  // Blooming Blocky XERO Hero Wordmark (custom HDR shader for glowing edge + bloom!)
  const xeroMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uLogoTex: { value: xeroTex },
      uNoiseTex: { value: noiseTex },
      uTime: { value: 0 },
      uOpacity: { value: 1 },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D uLogoTex;
      uniform sampler2D uNoiseTex;
      uniform float uTime;
      uniform float uOpacity;
      varying vec2 vUv;

      void main() {
        // Subtle animated digital-noise erosion along letter edges (like live site XERO wordmark)
        vec4 n = texture2D(uNoiseTex, vUv * vec2(7.0, 2.2) + vec2(uTime * 0.18, -uTime * 0.12));
        vec2 warp = (n.xy - 0.5) * 0.011;
        float core = texture2D(uLogoTex, vUv + warp).a;
        float soft = texture2D(uLogoTex, vUv).a;
        float mask = clamp(max(core, soft * 0.92), 0.0, 1.0);

        // HDR brightness > 1.0 triggers the quarter-res Gaussian Bloom pass!
        vec3 col = mix(vec3(0.75, 0.95, 1.0), vec3(1.38, 1.40, 1.42), mask);
        float alpha = smoothstep(0.28, 0.56, mask) * uOpacity;
        if (alpha < 0.01) discard;
        gl_FragColor = vec4(col, alpha);
      }
    `,
  });
  const xeroMesh = new THREE.Mesh(new THREE.PlaneGeometry(5.15, 1.08), xeroMat);
  xeroMesh.position.set(0, 0.04, -1.05);
  mainScene.add(xeroMesh);

  // Split-Half 16-Point Notched Chromatic Glass X Prism (exact DT 8-tap frosted dispersion shader!)
  const prismGroup = new THREE.Group();
  const prismScale = 4.65; // sized cleanly between nav bar & bottom rail
  prismGroup.scale.setScalar(prismScale);
  prismGroup.position.z = 0.3;
  mainScene.add(prismGroup);

  const glassMat = new THREE.ShaderMaterial({
    transparent: false,
    uniforms: {
      uBackTex: { value: rtBack.texture },
      uBackRes: { value: new THREE.Vector2(width * dpr, height * dpr) },
      uNoiseTex: { value: noiseTex },
      uEnvMap: { value: envMap },
      uRoughness: { value: 0.1 },
      uNoiseScale: { value: 9.0 },
      uMaterialColor: { value: new THREE.Vector3(242, 248, 255) },
      uTime: { value: 0 },
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        vUv = uv;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vViewPos = -mv.xyz;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      #define PI 3.14159265359
      #define TAPS 8

      uniform sampler2D uBackTex;
      uniform vec2 uBackRes;
      uniform sampler2D uNoiseTex;
      uniform samplerCube uEnvMap;
      uniform float uRoughness;
      uniform float uNoiseScale;
      uniform vec3 uMaterialColor;
      uniform float uTime;
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewPos;

      float hash21(vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }

      float ggxSpec(float dNH, float rough) {
        float a2 = rough * rough;
        a2 *= a2;
        float d2 = dNH * dNH;
        if (d2 <= 0.0) return 0.0;
        float denom = d2 * (a2 - 1.0) + 1.0;
        return a2 / (PI * denom * denom);
      }

      float fresnelSchlick(float d) {
        const float f0 = 0.1;
        return f0 + (1.0 - f0) * pow(max(0.0, 1.0 - d), 5.0);
      }

      void main() {
        vec2 screenUv = gl_FragCoord.xy / uBackRes;

        // Patchy frosted glass noise
        vec2 fUv = vUv * uNoiseScale + vec2(uTime * 0.015, -uTime * 0.01);
        vec4 n1 = texture2D(uNoiseTex, fUv);
        vec4 n2 = texture2D(uNoiseTex, vUv * 2.0 + (n1.xy - 0.5) * 1.8);
        float rough = smoothstep(0.28, 0.82, n2.y) * uRoughness;

        // Fluted horizontal micro-rib normal perturbation for optical glass lines
        vec3 N = normalize(vNormal);
        float rib = cos(gl_FragCoord.y * 0.34) * 0.045;
        N = normalize(N + vec3(0.0, rib, 0.0));
        vec2 bend = N.xy * (1.0 - N.z * 0.7);

        // 8-tap chromatic dispersion refraction
        vec3 refracted = vec3(0.0);
        for (int i = 0; i < TAPS; i++) {
          float fi = float(i);
          float slide = 0.012 + hash21(screenUv + fi * 0.2) * 0.018;
          vec2 scatter = (vec2(
            hash21(screenUv + fi * 0.1),
            hash21(screenUv + fi * 0.2)
          ) - 0.5) * rough * 0.28;
          vec2 uvR = clamp(scatter + screenUv - bend * (0.08 + slide), 0.005, 0.995);
          vec2 uvG = clamp(scatter + screenUv - bend * (0.08 + slide * 2.2), 0.005, 0.995);
          vec2 uvB = clamp(scatter + screenUv - bend * (0.08 + slide * 4.4), 0.005, 0.995);
          refracted += vec3(
            texture2D(uBackTex, uvR).r,
            texture2D(uBackTex, uvG).g,
            texture2D(uBackTex, uvB).b
          ) * 0.96;
        }
        refracted /= float(TAPS);

        // Dual-key GGX Specular highlights so both halves of the X prism shimmer crisply
        vec3 V = normalize(vViewPos);
        vec3 L1 = normalize(vec3(-1.0, 0.85, 0.85));
        vec3 L2 = normalize(vec3(1.1, 0.35, 0.9));
        vec3 H1 = normalize(V + L1);
        vec3 H2 = normalize(V + L2);
        float spec = ggxSpec(max(dot(N, H1), 0.0), 0.015 + rough * 0.35) * 0.65
                   + ggxSpec(max(dot(N, H2), 0.0), 0.04 + rough * 0.4) * 0.38;
        vec3 col = refracted + vec3(spec);

        // Fresnel + studio CubeMap reflection
        float F = fresnelSchlick(max(dot(V, N), 0.0));
        vec3 env = textureCube(uEnvMap, reflect(-V, N)).rgb;
        col += mix(col * 0.38, env * 1.55, F * 0.94) * (1.0 - F * 0.35);
        col += env * 0.14; // balanced ambient optical sparkle on both prism arms

        col *= 1.24;
        col *= uMaterialColor / 255.0;
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });

  const upperHalfGeo = createExtrudedPrismHalf(true);
  const lowerHalfGeo = createExtrudedPrismHalf(false);
  const upperHalf = new THREE.Mesh(upperHalfGeo, glassMat);
  const lowerHalf = new THREE.Mesh(lowerHalfGeo, glassMat);
  prismGroup.add(upperHalf, lowerHalf);

  // Subtle sharp cyan-white bevel edges along the split X prism
  const edgeMat = new THREE.LineBasicMaterial({
    color: 0xb8f3ff,
    transparent: true,
    opacity: 0.42,
  });
  upperHalf.add(new THREE.LineSegments(new THREE.EdgesGeometry(upperHalfGeo, 28), edgeMat));
  lowerHalf.add(new THREE.LineSegments(new THREE.EdgesGeometry(lowerHalfGeo, 28), edgeMat));

  // ===========================
  // 2. SEPARATE WORKS CAROUSEL SCENE (rtThumbs)
  // ===========================
  const thumbsScene = new THREE.Scene();
  const workCardGeo = createCurvedPlaneGeometry(2.85, 1.6, 4.4, 28, 8);
  const workMeshes = WORK_CARD_CONFIGS.map((cfg, idx) => {
    const tex = createWorkCardTexture(cfg);
    const mat = new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      opacity: 0,
    });
    const mesh = new THREE.Mesh(workCardGeo, mat);
    mesh.userData.index = idx;
    thumbsScene.add(mesh);
    return mesh;
  });

  // ===========================
  // 3. MISSION LIGHT BLUEPRINT SCENE (#EAF2F5)
  // ===========================
  const missionScene = new THREE.Scene();
  missionScene.background = new THREE.Color('#EAF2F5');

  const gridLight = createCoordinateGrid({ dark: false, cylinder: false });
  missionScene.add(gridLight.group);

  const missionXGeo = createFullXGeo();
  const missionXMat = new THREE.LineBasicMaterial({
    color: 0x1a2129,
    transparent: true,
    opacity: 0.14,
  });
  const missionXOutline = new THREE.LineSegments(new THREE.EdgesGeometry(missionXGeo, 22), missionXMat);
  missionXOutline.scale.setScalar(5.0);
  missionXOutline.position.set(2.1, 0, -0.8);
  missionScene.add(missionXOutline);

  // ===========================
  // 4. SERVICES DARK SCENE
  // ===========================
  const serviceScene = new THREE.Scene();
  serviceScene.background = new THREE.Color('#05070A');

  const gridService = createCoordinateGrid({ dark: true, cylinder: true });
  serviceScene.add(gridService.group);

  const servicesBgMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(6.8, 1.25),
    new THREE.MeshBasicMaterial({
      map: createServicesBgTexture(),
      transparent: true,
      opacity: 0.08,
    })
  );
  servicesBgMesh.position.set(0, 0, -2.0);
  serviceScene.add(servicesBgMesh);

  const serviceMeshes = SERVICE_CARD_CONFIGS.map((cfg, idx) => {
    const tex = createWorkCardTexture(cfg);
    const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 1 });
    const mesh = new THREE.Mesh(createCurvedPlaneGeometry(2.75, 1.55, 4.9, 28, 8), mat);
    mesh.position.set(1.85, 0, 0.75 - idx * 3.0);
    serviceScene.add(mesh);
    return mesh;
  });

  // ===========================
  // 5. MULTI-PASS MIX + QUARTER-RES BLOOM + COMPOSITE
  // ===========================
  const quadGeo = new THREE.PlaneGeometry(2, 2);
  const orthoCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const baseVert = `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = vec4(position.xy, 0.0, 1.0);
    }
  `;

  // Mix Pass
  const rtMixed = makeRT(width * dpr, height * dpr);
  const mixScene = new THREE.Scene();
  const mixMat = new THREE.ShaderMaterial({
    uniforms: {
      uMainTex: { value: rtMain.texture },
      uMissionTex: { value: rtMission.texture },
      uServiceTex: { value: rtService.texture },
      uMissionMix: { value: 0 },
      uServiceMix: { value: 0 },
      uPointer: { value: new THREE.Vector2(0.5, 0.5) },
      uPointerVel: { value: 0 },
    },
    vertexShader: baseVert,
    fragmentShader: `
      uniform sampler2D uMainTex;
      uniform sampler2D uMissionTex;
      uniform sampler2D uServiceTex;
      uniform float uMissionMix;
      uniform float uServiceMix;
      uniform vec2 uPointer;
      uniform float uPointerVel;
      varying vec2 vUv;
      void main() {
        vec2 toPtr = vUv - uPointer;
        float dist = length(toPtr);
        float wake = exp(-dist * 10.0) * uPointerVel * 0.012;
        vec2 uv = clamp(vUv + normalize(toPtr + 0.0001) * wake, 0.001, 0.999);

        vec4 mainCol = texture2D(uMainTex, uv);
        vec4 missionCol = texture2D(uMissionTex, uv);
        vec4 serviceCol = texture2D(uServiceTex, uv);

        // Soft white-cyan radial outer blueprint glow in light mode
        float lightVig = smoothstep(0.32, 0.96, length(vUv - 0.5));
        missionCol.rgb = mix(vec3(1.0, 1.0, 1.0), vec3(0.84, 0.94, 0.97), lightVig * 0.85) * 0.14 + missionCol.rgb * 0.88;

        // Diagonal bottom-left -> top-right wipe
        float diag = uv.y * 0.78 + uv.x * 0.22;
        float edge = smoothstep(uMissionMix - 0.06, uMissionMix + 0.06, diag);
        vec4 blended = mix(missionCol, mainCol, edge);

        // Crossfade into Services
        blended = mix(blended, serviceCol, uServiceMix);
        gl_FragColor = vec4(blended.rgb, 1.0);
      }
    `,
  });
  mixScene.add(new THREE.Mesh(quadGeo, mixMat));

  // Threshold Pass (XT)
  const thresholdScene = new THREE.Scene();
  const thresholdMat = new THREE.ShaderMaterial({
    uniforms: { uTex: { value: rtMixed.texture } },
    vertexShader: baseVert,
    fragmentShader: `
      uniform sampler2D uTex;
      varying vec2 vUv;
      void main() {
        vec3 c = texture2D(uTex, vUv).rgb;
        float l = max(c.r, max(c.g, c.b));
        gl_FragColor = vec4(c * smoothstep(0.95, 1.2, l), 1.0);
      }
    `,
  });
  thresholdScene.add(new THREE.Mesh(quadGeo, thresholdMat));

  // Separable 5-tap Gaussian Blur Pass (Rd)
  const blurScene = new THREE.Scene();
  const blurMat = new THREE.ShaderMaterial({
    uniforms: {
      uTex: { value: rtBloomA.texture },
      uDir: { value: new THREE.Vector2(1 / 320, 0) },
    },
    vertexShader: baseVert,
    fragmentShader: `
      uniform sampler2D uTex;
      uniform vec2 uDir;
      varying vec2 vUv;
      void main() {
        vec3 acc = vec3(0.0);
        float ws[5];
        ws[0] = 0.227; ws[1] = 0.194; ws[2] = 0.121; ws[3] = 0.054; ws[4] = 0.016;
        acc += texture2D(uTex, vUv).rgb * ws[0];
        for (int i = 1; i < 5; i++) {
          vec2 off = uDir * float(i);
          acc += texture2D(uTex, vUv + off).rgb * ws[i];
          acc += texture2D(uTex, vUv - off).rgb * ws[i];
        }
        gl_FragColor = vec4(acc, 1.0);
      }
    `,
  });
  blurScene.add(new THREE.Mesh(quadGeo, blurMat));

  // Final Composite Pass (qT)
  const finalScene = new THREE.Scene();
  const finalMat = new THREE.ShaderMaterial({
    uniforms: {
      uSceneTex: { value: rtMixed.texture },
      uBloomTex: { value: rtBloomB.texture },
      uThumbsTex: { value: rtThumbs.texture },
      uLoaded: { value: 0 },
    },
    vertexShader: baseVert,
    fragmentShader: `
      uniform sampler2D uSceneTex;
      uniform sampler2D uBloomTex;
      uniform sampler2D uThumbsTex;
      uniform float uLoaded;
      varying vec2 vUv;
      void main() {
        vec3 scene = texture2D(uSceneTex, vUv).rgb + texture2D(uBloomTex, vUv).rgb * 0.28;
        vec4 thumbs = texture2D(uThumbsTex, vUv);
        vec3 col = mix(scene, thumbs.rgb, thumbs.a);

        // Preloader radial ripple reveal
        float revealDist = length(vUv - 0.5);
        float revealMask = smoothstep(uLoaded * 1.15, uLoaded * 1.15 - 0.12, revealDist);
        col = mix(vec3(0.02, 0.027, 0.039), col, revealMask);

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  finalScene.add(new THREE.Mesh(quadGeo, finalMat));

  // Shared Scroll/Pointer State
  const state = {
    loaded: 0,
    kvProgress: 0, // 0 = KV hero, 1 = zoomed out into hero/stakes
    worksProgress: -1, // 0..6 active index
    worksOpacity: 0,
    missionMix: 0, // 0 = dark, 1 = light blueprint
    hideMissionOutline: 0, // 1 during calculator so sliders stay crystal clean
    serviceMix: 0, // 0 = main/mission, 1 = services
    serviceIndex: 0, // 0..1
    prismSplit: 0, // 0 closed, 1 parted open
    pointerX: 0,
    pointerY: 0,
    targetPointerX: 0,
    targetPointerY: 0,
    pointerVel: 0,
  };

  window.addEventListener(
    'pointermove',
    (e) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -(e.clientY / window.innerHeight) * 2 + 1;
      const dx = nx - state.targetPointerX;
      const dy = ny - state.targetPointerY;
      state.pointerVel = Math.min(state.pointerVel + Math.hypot(dx, dy) * 1.6, 1);
      state.targetPointerX = nx;
      state.targetPointerY = ny;
      const uvx = e.clientX / window.innerWidth;
      const uvy = 1 - e.clientY / window.innerHeight;
      mixMat.uniforms.uPointer.value.set(uvx, uvy);
      wallMat.uniforms.uPointer.value.set(uvx, uvy);
    },
    { passive: true }
  );

  function onResize() {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height, false);

    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    serviceCamera.aspect = width / height;
    serviceCamera.updateProjectionMatrix();

    const a = width / height;
    missionCamera.left = -orthoSize * a;
    missionCamera.right = orthoSize * a;
    missionCamera.updateProjectionMatrix();

    const rw = width * dpr;
    const rh = height * dpr;
    rtMain.setSize(rw, rh);
    rtMission.setSize(rw, rh);
    rtService.setSize(rw, rh);
    rtThumbs.setSize(rw, rh);
    rtMixed.setSize(rw, rh);
    rtBloomA.setSize(Math.max(1, rw / 4), Math.max(1, rh / 4));
    rtBloomB.setSize(Math.max(1, rw / 4), Math.max(1, rh / 4));
    rtBack.setSize(rw, rh);
    glassMat.uniforms.uBackRes.value.set(rw, rh);
  }

  window.addEventListener('resize', onResize, { passive: true });

  const clock = new THREE.Clock();

  function render() {
    const t = clock.getElapsedTime();

    state.pointerX += (state.targetPointerX - state.pointerX) * 0.08;
    state.pointerY += (state.targetPointerY - state.pointerY) * 0.08;
    state.pointerVel *= 0.92;

    // Prism breathing, rotation & subtle split
    const rotY = -0.48 * state.kvProgress + state.pointerX * 0.22 + Math.sin(t * 0.45) * 0.05;
    const rotX = state.pointerY * 0.14 + Math.cos(t * 0.38) * 0.035;
    prismGroup.rotation.set(rotX, rotY, 0);
    prismGroup.position.x = THREE.MathUtils.lerp(0, 0.55, state.kvProgress);
    const splitGap = 0.002 + state.prismSplit * 0.08;
    upperHalf.position.y = splitGap;
    lowerHalf.position.y = -splitGap;

    // XERO wordmark fades cleanly as user scrolls into Hero/Stakes
    xeroMat.uniforms.uTime.value = t;
    xeroMat.uniforms.uOpacity.value = Math.max(0, 1 - state.kvProgress * 1.45);
    wallMat.uniforms.uTime.value = t;
    wallMat.uniforms.uWorksBand.value = Math.min(1, Math.max(0, (state.kvProgress - 0.18) * 1.4));

    // Camera subtle parallax + scroll pull-back
    camera.position.z = THREE.MathUtils.lerp(4.75, 5.25, state.kvProgress);
    camera.position.x = state.pointerX * 0.14;
    camera.position.y = state.pointerY * 0.08;

    gridDark.uniforms.uScroll.value = state.kvProgress;
    gridLight.uniforms.uScroll.value = state.missionMix * 0.5;
    gridService.uniforms.uScroll.value = state.serviceIndex * 0.6;

    // Hide wireframe X during calculator so sliders stay crystal clean
    missionXOutline.visible = state.hideMissionOutline < 0.5;
    missionXOutline.rotation.set(rotX * 0.4, rotY * 0.5, 0);

    // 1. Render backdrop (wall + grid + XERO) WITHOUT prism into rtBack for crisp refraction
    prismGroup.visible = false;
    renderer.setRenderTarget(rtBack);
    renderer.render(mainScene, camera);

    // 2. Render full mainScene WITH glass X prism into rtMain
    prismGroup.visible = true;
    glassMat.uniforms.uTime.value = t;
    renderer.setRenderTarget(rtMain);
    renderer.render(mainScene, camera);

    // 3. Render Works curved 3D cards into separate rtThumbs (never blocks/ghosts behind left text!)
    workMeshes.forEach((mesh, idx) => {
      const delta = idx - state.worksProgress;
      const absD = Math.abs(delta);
      mesh.material.opacity = state.worksOpacity * Math.max(0, 1 - absD * 1.75);
      mesh.position.x = 1.28 + delta * 3.85;
      mesh.position.z = 1.45 - absD * 1.1;
      mesh.rotation.y = -0.18 - delta * 0.34 + state.pointerX * 0.06;
      mesh.visible = mesh.material.opacity > 0.01;
    });
    renderer.setClearColor(0x000000, 0);
    renderer.setRenderTarget(rtThumbs);
    renderer.clear(true, true, true);
    if (state.worksOpacity > 0.01) {
      renderer.render(thumbsScene, camera);
    }
    renderer.setClearColor(0x05070a, 1);

    // 4. Render Mission Light Blueprint scene
    if (state.missionMix > 0.001 && state.serviceMix < 0.999) {
      renderer.setRenderTarget(rtMission);
      renderer.render(missionScene, missionCamera);
    }

    // 5. Render Services 3D scene
    if (state.serviceMix > 0.001) {
      serviceMeshes.forEach((mesh, idx) => {
        const delta = idx - state.serviceIndex;
        mesh.position.x = 1.82 + delta * 3.9;
        mesh.position.z = 0.75 - Math.abs(delta) * 1.4;
        mesh.rotation.y = -0.22 - delta * 0.25 + state.pointerX * 0.05;
      });
      renderer.setRenderTarget(rtService);
      renderer.render(serviceScene, serviceCamera);
    }

    // 6. Mix pass -> Threshold -> 2-Pass Separable Quarter-Res Gaussian Bloom
    mixMat.uniforms.uMissionMix.value = state.missionMix;
    mixMat.uniforms.uServiceMix.value = state.serviceMix;
    mixMat.uniforms.uPointerVel.value = state.pointerVel;
    renderer.setRenderTarget(rtMixed);
    renderer.render(mixScene, orthoCam);

    renderer.setRenderTarget(rtBloomA);
    renderer.render(thresholdScene, orthoCam);

    blurMat.uniforms.uTex.value = rtBloomA.texture;
    blurMat.uniforms.uDir.value.set(1 / Math.max(1, width / 4), 0);
    renderer.setRenderTarget(rtBloomB);
    renderer.render(blurScene, orthoCam);

    blurMat.uniforms.uTex.value = rtBloomB.texture;
    blurMat.uniforms.uDir.value.set(0, 1 / Math.max(1, height / 4));
    renderer.setRenderTarget(rtBloomA);
    renderer.render(blurScene, orthoCam);

    // 7. Final Composite to Screen
    finalMat.uniforms.uBloomTex.value = rtBloomA.texture;
    finalMat.uniforms.uLoaded.value = state.loaded;
    renderer.setRenderTarget(null);
    renderer.render(finalScene, orthoCam);

    requestAnimationFrame(render);
  }

  requestAnimationFrame(render);

  return {
    state,
    reveal() {
      const start = performance.now();
      const dur = 850;
      const step = (now) => {
        const p = Math.min((now - start) / dur, 1);
        state.loaded = 1 - Math.pow(1 - p, 3);
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    },
  };
}
