/* ==========================================================================
   3D layer — Three.js scenes for the hero and the Expertise section.
   Source file. The site loads the bundled, minified build:
     assets/js/heart3d.min.js
   Rebuild after editing (see README → "3D scenes"):
     npx esbuild src/heart3d.js --bundle --minify --format=esm --target=es2020 --outfile=assets/js/heart3d.min.js

   1. Hero: a glossy anatomical-style heart (implicit heart surface, great
      vessels, glowing coronary arteries) that beats lub-dub, follows the
      mouse and turns with scroll, inside a stream of red blood cells.
   2. Expertise: thousands of particles that assemble into a heart as the
      section scrolls into view.
   Both render only while visible, cap the pixel ratio, use fewer objects on
   small screens and are skipped entirely with prefers-reduced-motion or
   without WebGL (the SVG hearts in the HTML stay as the fallback).
   ========================================================================== */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const html = document.documentElement;
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const small = matchMedia('(max-width: 767px)').matches;
const DPR = Math.min(window.devicePixelRatio || 1, small ? 1.5 : 1.75);

/* ---------- Shared helpers ---------- */
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOutCubic = t => 1 - Math.pow(1 - t, 3);
const easeInOutCubic = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOutBack = t => { const c1 = 1.5, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };

// Heartbeat: "lub" then a softer "dub", ~68 bpm
const BEAT = 0.88;
const pulse = (t, at, w) => Math.exp(-Math.pow((t - at) / w, 2));
function beat(time) {
  const t = time % BEAT;
  return pulse(t, 0.06, 0.045) + 0.6 * pulse(t, 0.26, 0.05);
}

// Pointer in -1..1 (shared by both scenes)
const pointer = { x: 0, y: 0 };
addEventListener('pointermove', e => {
  pointer.x = (e.clientX / innerWidth) * 2 - 1;
  pointer.y = (e.clientY / innerHeight) * 2 - 1;
}, { passive: true });

function webglOK() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch (e) { return false; }
}

function makeRenderer(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !small, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(DPR);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.setClearColor(0x000000, 0);
  return renderer;
}

/* Runs `tick` only while `el` is on screen and the tab is visible */
function runWhileVisible(el, tick) {
  let onScreen = false, raf = 0, last = performance.now();
  const loop = now => {
    raf = 0;
    const dt = Math.min((now - last) / 1000, 1 / 20);
    last = now;
    tick(dt, now / 1000);
    if (onScreen && !document.hidden) raf = requestAnimationFrame(loop);
  };
  const start = () => { if (!raf && onScreen && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(loop); } };
  new IntersectionObserver(([en]) => { onScreen = en.isIntersecting; start(); }, { rootMargin: '120px 0px' }).observe(el);
  document.addEventListener('visibilitychange', start);
}

/* ---------- Heart surface ----------
   Implicit heart (Taubin), y up, z = depth:
     (x² + 9/4 z² + y² − 1)³ − x² y³ − 9/80 z² y³ = 0
   For each direction from the origin we find the radius where the surface is,
   which turns a sphere into a smooth heart.                                 */
const heartF = (x, y, z) => {
  const a = x * x + 2.25 * z * z + y * y - 1;
  return a * a * a - x * x * y * y * y - 0.1125 * z * z * y * y * y;
};
function heartRadius(dx, dy, dz) {
  let lo = 0, hi = 0;
  for (let r = 0.02; r < 2.2; r += 0.02) { if (heartF(dx * r, dy * r, dz * r) > 0) { hi = r; break; } lo = r; }
  if (!hi) return lo;
  for (let i = 0; i < 22; i++) {
    const m = (lo + hi) / 2;
    if (heartF(dx * m, dy * m, dz * m) > 0) hi = m; else lo = m;
  }
  return (lo + hi) / 2;
}
// Raw heart spans roughly y ∈ [-1, 1.13]; normalise to height 2 centred on 0
const HEART_SHIFT = -0.065, HEART_SCALE = 2 / 2.13;
function surfacePoint(dir, out = new THREE.Vector3()) {
  const d = dir.clone().normalize();
  const r = heartRadius(d.x, d.y, d.z);
  return out.set(d.x * r, d.y * r + HEART_SHIFT, d.z * r).multiplyScalar(HEART_SCALE);
}
function heartGeometry(wSeg, hSeg) {
  const g = new THREE.SphereGeometry(1, wSeg, hSeg);
  const p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    surfacePoint(v, v);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}

/* ==========================================================================
   1. HERO — beating heart in a stream of red blood cells
   ========================================================================== */
function lightRig(scene, renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.42;
  scene.add(new THREE.HemisphereLight(0xffd6dc, 0x2a0610, 0.7));
  const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(3, 4, 6); scene.add(key);
  const rim = new THREE.DirectionalLight(0xff4d6a, 3.2); rim.position.set(-5, 1.5, -4); scene.add(rim);
  const fill = new THREE.PointLight(0xff8a9a, 14, 12, 1.6); fill.position.set(0, -1.5, 3.5); scene.add(fill);
  return fill;
}

function initHero() {
  const hero = document.querySelector('.hero');
  const portrait = document.querySelector('.hero__portrait');
  if (!hero || !portrait) return;
  const fogColor = () => new THREE.Color(getComputedStyle(html).getPropertyValue('--navy-900').trim() || '#33081A');

  /* ---------------- A. Background: red blood cells streaming ---------------- */
  const bgCanvas = document.createElement('canvas');
  bgCanvas.className = 'hero__canvas';
  bgCanvas.setAttribute('aria-hidden', 'true');
  hero.insertBefore(bgCanvas, hero.querySelector('.hero__inner'));
  const bgRenderer = makeRenderer(bgCanvas);
  const bg = new THREE.Scene();
  const bgCam = new THREE.PerspectiveCamera(35, 1, 0.1, 60);
  bgCam.position.set(0, 0, 9);
  lightRig(bg, bgRenderer);
  bg.fog = new THREE.Fog(fogColor(), 9, 17);
  new MutationObserver(() => bg.fog.color.copy(fogColor())).observe(html, { attributes: true, attributeFilter: ['data-theme'] });

  // Biconcave disc (Evans–Fung red-blood-cell profile)
  const profile = [];
  const C0 = 0.207, C2 = 2.003, C4 = -1.123;
  const zr = r => 0.5 * Math.sqrt(Math.max(1 - r * r, 0)) * (C0 + C2 * r * r + C4 * r ** 4);
  for (let i = 0; i <= 16; i++) { const r = i / 16; profile.push(new THREE.Vector2(r * 0.999 + 0.001, zr(r))); }
  for (let i = 16; i >= 0; i--) { const r = i / 16; profile.push(new THREE.Vector2(r * 0.999 + 0.001, -zr(r))); }
  const cellGeo = new THREE.LatheGeometry(profile, 28);
  cellGeo.computeVertexNormals();
  const cellMat = new THREE.MeshPhysicalMaterial({ color: 0xb3172f, roughness: 0.4, clearcoat: 0.6, clearcoatRoughness: 0.3, sheen: 0.8, sheenColor: new THREE.Color(0xff8a9a) });
  const COUNT = small ? 40 : 90;
  const cells = new THREE.InstancedMesh(cellGeo, cellMat, COUNT);
  cells.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  const flow = new THREE.Group();
  flow.add(cells); bg.add(flow);

  // Gentle S-shaped "vessels" of flow crossing the hero behind the content
  const streams = [
    [[-9, -2.6, -3], [-4, -1.2, -2], [0, -2.2, -1.5], [4, -0.6, -2.4], [9, -1.8, -3]],
    [[9, 2.8, -4], [4, 1.6, -3], [0, 2.6, -2.6], [-4, 1.2, -3.2], [-9, 2.4, -4]],
    [[-9, 0.6, -5], [-3, 1.4, -4.4], [2, -0.2, -4.6], [9, 0.8, -5.2]]
  ].map((pts, i) => ({ curve: new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), dir: i === 1 ? -1 : 1 }));
  const cellData = Array.from({ length: COUNT }, (_, i) => ({
    s: i % streams.length,
    u: Math.random(),
    speed: 0.018 + Math.random() * 0.02,
    off: new THREE.Vector3((Math.random() - .5) * 0.9, (Math.random() - .5) * 1.1, (Math.random() - .5) * 1.4),
    size: 0.07 + Math.random() * 0.06,
    axis: new THREE.Vector3(Math.random() - .5, Math.random() - .5, Math.random() - .5).normalize(),
    spin: (Math.random() - .5) * 2.4,
    phase: Math.random() * 6
  }));
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), pos = new THREE.Vector3(), scl = new THREE.Vector3();

  const SPARKS = small ? 140 : 360;
  const sparkPos = new Float32Array(SPARKS * 3);
  for (let i = 0; i < SPARKS; i++) {
    sparkPos[i * 3] = (Math.random() - .5) * 18;
    sparkPos[i * 3 + 1] = (Math.random() - .5) * 9;
    sparkPos[i * 3 + 2] = -1 - Math.random() * 5;
  }
  const sparkGeo = new THREE.BufferGeometry();
  sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPos, 3));
  const sparks = new THREE.Points(sparkGeo, new THREE.PointsMaterial({
    size: 0.04, color: 0xff8a9a, transparent: true, opacity: .45, depthWrite: false, blending: THREE.AdditiveBlending
  }));
  bg.add(sparks);

  /* ---------------- B. Foreground: the beating heart ----------------
     Its own small canvas inside the portrait, so it floats in front of the
     photo's corner and shares the portrait's 3D tilt.                    */
  const fgCanvas = document.createElement('canvas');
  fgCanvas.className = 'hero__heart3d';
  fgCanvas.setAttribute('aria-hidden', 'true');
  portrait.appendChild(fgCanvas);
  const fgRenderer = makeRenderer(fgCanvas);
  const fg = new THREE.Scene();
  const fgCam = new THREE.PerspectiveCamera(30, 1, 0.1, 40);
  fgCam.position.set(0, 0.25, 7.6);
  fgCam.lookAt(0, 0.25, 0);
  const fill = lightRig(fg, fgRenderer);

  const heartTurn = new THREE.Group();
  const heartBeat = new THREE.Group();
  heartTurn.add(heartBeat); fg.add(heartTurn);
  heartBeat.rotation.z = -0.32;            // anatomical tilt: apex points down-left

  const muscle = new THREE.MeshPhysicalMaterial({
    color: 0xa1102a, roughness: 0.34, metalness: 0.0,
    clearcoat: 1, clearcoatRoughness: 0.2,
    sheen: 0.6, sheenRoughness: 0.5, sheenColor: new THREE.Color(0xff6f84),
    emissive: 0x3a0510, emissiveIntensity: 0.35
  });
  heartBeat.add(new THREE.Mesh(heartGeometry(small ? 96 : 160, small ? 72 : 120), muscle));

  const tube = (pts, r, mat, seg = 64) => {
    const curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)));
    heartBeat.add(new THREE.Mesh(new THREE.TubeGeometry(curve, seg, r, 20, false), mat));
    const cap = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), mat);
    cap.position.copy(curve.getPoint(1));
    heartBeat.add(cap);
    return curve;
  };
  const artery = new THREE.MeshPhysicalMaterial({ color: 0xb4152d, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.25, sheen: .5, sheenColor: new THREE.Color(0xffa0ad) });
  const vein = new THREE.MeshPhysicalMaterial({ color: 0x3e4f9e, roughness: 0.38, clearcoat: 0.8, clearcoatRoughness: 0.3, sheen: .4, sheenColor: new THREE.Color(0x9fb2ff) });
  const aorta = tube([[0.12, 0.62, -0.05], [0.16, 1.02, 0], [0.04, 1.28, -0.08], [-0.26, 1.28, -0.2], [-0.4, 1.02, -0.34], [-0.38, 0.55, -0.48]], 0.14, artery);
  [0.3, 0.45, 0.6].forEach((u, i) => {
    const p = aorta.getPoint(u);
    tube([[p.x, p.y, p.z], [p.x + 0.04 * (i - 1), p.y + 0.16, p.z], [p.x + 0.07 * (i - 1), p.y + 0.3, p.z - 0.02]], 0.045, artery, 16);
  });
  tube([[-0.2, 0.55, 0.32], [-0.22, 0.9, 0.3], [-0.36, 1.08, 0.18], [-0.6, 1.1, 0.04]], 0.11, vein);
  tube([[0.5, 0.62, -0.05], [0.54, 0.98, -0.08], [0.55, 1.36, -0.1]], 0.09, vein);

  const coronaryMat = new THREE.MeshStandardMaterial({ color: 0xff5a70, emissive: 0xff2a48, emissiveIntensity: 0.6, roughness: 0.4 });
  const surfaceCurve = (from, to, bend) => {
    const pts = [];
    for (let i = 0; i <= 24; i++) {
      const s = i / 24;
      const d = new THREE.Vector3().lerpVectors(from, to, s).add(bend.clone().multiplyScalar(Math.sin(s * Math.PI)));
      pts.push(surfacePoint(d).multiplyScalar(1.012));
    }
    heartBeat.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 80, 0.022, 8, false), coronaryMat));
  };
  surfaceCurve(new THREE.Vector3(-0.05, 0.55, 1), new THREE.Vector3(-0.55, -1, 0.55), new THREE.Vector3(0.25, 0, 0.2));   // LAD
  surfaceCurve(new THREE.Vector3(0.25, 0.5, 0.9), new THREE.Vector3(1, -0.4, -0.3), new THREE.Vector3(0, -0.2, 0.4));     // right coronary
  surfaceCurve(new THREE.Vector3(-0.3, 0.5, 0.8), new THREE.Vector3(-1, -0.1, -0.6), new THREE.Vector3(0, 0.1, 0.3));     // circumflex
  surfaceCurve(new THREE.Vector3(-0.2, 0.2, 1), new THREE.Vector3(0.35, -0.7, 0.9), new THREE.Vector3(-0.1, 0, 0.2));     // diagonal

  /* --- Layout --- */
  let H = 1, heroTop = 0;
  const layout = () => {
    const hr = hero.getBoundingClientRect();
    H = hr.height; heroTop = hr.top + scrollY;
    bgRenderer.setSize(hr.width, hr.height, false);
    bgCam.aspect = hr.width / hr.height;
    bgCam.updateProjectionMatrix();
    const fr = fgCanvas.getBoundingClientRect();
    if (fr.width) {
      fgRenderer.setSize(fr.width, fr.height, false);
      fgCam.aspect = fr.width / fr.height;
      fgCam.updateProjectionMatrix();
    }
  };
  layout();
  new ResizeObserver(layout).observe(hero);
  new ResizeObserver(layout).observe(fgCanvas);
  addEventListener('load', layout);
  html.classList.add('has-3d-hero');

  /* --- Animate --- */
  const born = performance.now() / 1000 + (html.classList.contains('is-loading') ? 1.6 : 0.3);
  const turn = { x: 0, y: 0 };
  runWhileVisible(hero, (dt, time) => {
    const intro = easeOutBack(clamp((time - born) / 1.5));
    const b = beat(time);
    const scrollP = clamp((scrollY - heroTop) / Math.max(H, 1));

    // heart
    heartTurn.scale.setScalar(Math.max(intro, 0.0001));
    heartBeat.scale.setScalar(1 + b * 0.07);
    coronaryMat.emissiveIntensity = 0.45 + b * 2.4;
    muscle.emissiveIntensity = 0.3 + b * 0.5;
    fill.intensity = 12 + b * 16;
    turn.y = lerp(turn.y, pointer.x * 0.6 + Math.sin(time * 0.4) * 0.35 + scrollP * 2.4, 0.06);
    turn.x = lerp(turn.x, pointer.y * 0.3 + scrollP * 0.4, 0.06);
    heartTurn.rotation.set(turn.x, turn.y, 0);
    fgRenderer.render(fg, fgCam);

    // cells
    const rush = 1 + b * 1.8;
    for (let i = 0; i < COUNT; i++) {
      const c = cellData[i], st = streams[c.s];
      c.u = (c.u + dt * c.speed * st.dir * rush + 1) % 1;
      st.curve.getPointAt(c.u, pos).add(c.off);
      q.setFromAxisAngle(c.axis, time * c.spin + c.phase);
      scl.setScalar(c.size * clamp(intro * 1.2));
      m4.compose(pos, q, scl);
      cells.setMatrixAt(i, m4);
    }
    cells.instanceMatrix.needsUpdate = true;
    flow.rotation.y = lerp(flow.rotation.y, pointer.x * 0.1, 0.04);
    flow.rotation.x = lerp(flow.rotation.x, pointer.y * 0.06, 0.04);
    flow.position.y = scrollP * 2;
    sparks.rotation.z = time * 0.01;
    sparks.position.x = -pointer.x * 0.25;
    bgRenderer.render(bg, bgCam);
  });
}

/* ==========================================================================
   2. EXPERTISE — particles assemble into a heart on scroll
   ========================================================================== */
function initParticleHeart() {
  const section = document.querySelector('.expertise');
  if (!section) return;
  const canvas = document.createElement('canvas');
  canvas.className = 'expertise__canvas';
  canvas.setAttribute('aria-hidden', 'true');
  section.insertBefore(canvas, section.firstChild);

  const renderer = makeRenderer(canvas);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 50);
  camera.position.set(0, 0, 7.5);

  // Sample points on (and slightly inside) the heart surface
  const N = small ? 2600 : 6500;
  const target = new Float32Array(N * 3), start = new Float32Array(N * 3), seed = new Float32Array(N);
  const d = new THREE.Vector3(), p = new THREE.Vector3();
  for (let i = 0; i < N; i++) {
    d.set(Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random() * 2 - 1);
    if (d.lengthSq() < 1e-4) d.set(0, 1, 0);
    surfacePoint(d, p).multiplyScalar(Math.random() < 0.85 ? 1 : 0.6 + Math.random() * 0.35);
    target.set([p.x, p.y, p.z], i * 3);
    const r = 4 + Math.random() * 5, a = Math.random() * Math.PI * 2, e = Math.acos(Math.random() * 2 - 1);
    start.set([r * Math.sin(e) * Math.cos(a), r * Math.sin(e) * Math.sin(a) * 0.7, r * Math.cos(e) - 2], i * 3);
    seed[i] = Math.random();
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(target, 3));
  geo.setAttribute('aStart', new THREE.BufferAttribute(start, 3));
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));

  const uniforms = {
    uProgress: { value: 0 }, uTime: { value: 0 }, uBeat: { value: 0 },
    uSize: { value: (small ? 26 : 30) * DPR },
    uColorA: { value: new THREE.Color(0xe0283f) }, uColorB: { value: new THREE.Color(0xffc2cb) }
  };
  const mat = new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */`
      attribute vec3 aStart; attribute float aSeed;
      uniform float uProgress, uTime, uBeat, uSize;
      varying float vSeed; varying float vGlow;
      void main() {
        float t = clamp(uProgress * 1.35 - aSeed * 0.35, 0.0, 1.0);
        t = t * t * (3.0 - 2.0 * t);
        vec3 p = mix(aStart, position * (1.0 + uBeat * 0.07), t);
        p += vec3(sin(uTime * 0.9 + aSeed * 40.0), cos(uTime * 0.7 + aSeed * 30.0), sin(uTime * 0.5 + aSeed * 20.0)) * 0.03 * (1.0 - t * 0.6);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = uSize * (0.35 + aSeed * 0.65) / -mv.z;
        vSeed = aSeed; vGlow = t;
      }`,
    fragmentShader: /* glsl */`
      uniform vec3 uColorA, uColorB; uniform float uBeat;
      varying float vSeed; varying float vGlow;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        if (d > 0.5) discard;
        float a = smoothstep(0.5, 0.0, d);
        vec3 c = mix(uColorA, uColorB, smoothstep(0.75, 1.0, vSeed) + uBeat * 0.25);
        gl_FragColor = vec4(c, a * (0.35 + 0.55 * vGlow));
      }`
  });
  const heart = new THREE.Points(geo, mat);
  const rig = new THREE.Group();
  rig.add(heart); scene.add(rig);
  heart.rotation.z = -0.25;

  let W = 1, H = 1;
  const layout = () => {
    const r = canvas.getBoundingClientRect();
    W = r.width || 1; H = r.height || 1;
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camera.updateProjectionMatrix();
  };
  layout();
  new ResizeObserver(layout).observe(canvas);
  html.classList.add('has-3d-expertise');

  const turn = { x: 0, y: 0 };
  runWhileVisible(section, (dt, time) => {
    const r = section.getBoundingClientRect();
    const vh = innerHeight;
    const prog = clamp((vh - r.top) / (vh * 0.95));
    uniforms.uProgress.value = easeInOutCubic(prog);
    uniforms.uTime.value = time;
    uniforms.uBeat.value = beat(time) * prog;
    turn.y = lerp(turn.y, pointer.x * 0.5 + time * 0.25, 0.05);
    turn.x = lerp(turn.x, pointer.y * 0.2, 0.05);
    rig.rotation.set(turn.x, turn.y, 0);
    const out = clamp(-r.top / Math.max(r.height, 1));     // drift away as the section leaves
    rig.position.y = out * 1.2;
    renderer.render(scene, camera);
  });
}

/* ---------- Boot ---------- */
if (!reduceMotion && webglOK()) {
  const go = () => {
    try { initHero(); } catch (e) { console.warn('3D hero disabled:', e); }
    try { initParticleHeart(); } catch (e) { console.warn('3D particles disabled:', e); }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
}
