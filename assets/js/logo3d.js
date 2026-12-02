/* =========================================================
   Logo 3D — Tabeira de León & Asoc.
   Geometría reconstruida en vector exacto desde el logo
   original (308 × 308 px). Las tres piezas se extruyen sin
   alterar su contorno: vistas de frente, son el logo.
   ========================================================= */
import * as THREE from 'three';
import { RoomEnvironment } from '../vendor/three/RoomEnvironment.js';

const S = window.TDL && window.TDL.logo;
const canvas = document.getElementById('gl');

function fail() {
  document.documentElement.classList.add('no-webgl');
  document.documentElement.classList.remove('has-webgl');
  if (canvas) canvas.style.display = 'none';
}

if (!S || !canvas) {
  fail();
} else {
  try { init(); } catch (e) { console.warn('[logo3d]', e); fail(); }
}

function init() {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 0.95;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;

  const FOV = 24;
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 100);
  const DIST = 12;
  camera.position.set(0, 0, DIST);

  // Luces: principal cálida, relleno frío y contraluz roja
  const key = new THREE.DirectionalLight(0xfff1e6, 1.6); key.position.set(-4, 5, 6); scene.add(key);
  const fill = new THREE.DirectionalLight(0xdfe8ff, 0.35); fill.position.set(5, -2, 4); scene.add(fill);
  const rim = new THREE.PointLight(0xff4d4d, 30, 20, 2); rim.position.set(3, 2, -4); scene.add(rim);

  // ---- Geometría exacta (coordenadas del PNG original, y hacia abajo) ----
  const CX = 153, CY = 153.75, U = 100; // centro del logo y px por unidad
  const polys = [
    [[50.5, 4.5], [302, 4.5], [302, 256], [251, 205], [251, 56], [102, 56]],   // pieza superior derecha
    [[49, 56], [102, 56], [251, 205], [251, 258], [49, 258]],                   // cuadrado interior
    [[4, 56], [45, 56], [45, 262], [251, 262], [251, 303], [4, 303]],           // escuadra inferior izquierda
  ];
  const DEPTH = 0.42;
  const BEVEL = 0.018;

  const material = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#b33131'),
    roughness: 0.38,
    metalness: 0.05,
    clearcoat: 1,
    clearcoatRoughness: 0.12,
  });

  const logo = new THREE.Group();
  const pieces = polys.map((pts) => {
    const shape = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2((x - CX) / U, -(y - CY) / U)));
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: DEPTH, bevelEnabled: true, bevelThickness: BEVEL, bevelSize: BEVEL, bevelOffset: -BEVEL, bevelSegments: 5, curveSegments: 1,
    });
    geo.translate(0, 0, -DEPTH / 2);
    geo.computeVertexNormals();
    // centrar cada pieza en su propio centro para rotarla sobre sí misma
    geo.computeBoundingBox();
    const c = new THREE.Vector3(); geo.boundingBox.getCenter(c); c.z = 0;
    geo.translate(-c.x, -c.y, 0);
    const mesh = new THREE.Mesh(geo, material);
    const holder = new THREE.Group();
    holder.position.copy(c);
    holder.userData.home = c.clone();
    holder.add(mesh);
    logo.add(holder);
    return holder;
  });
  scene.add(logo);
  const LOGO_W = 298 / U;
  const FRONT = DEPTH / 2 + BEVEL;

  // Desplazamientos de cada pieza: explosión (scroll) e intro (ensamblado)
  const EXPLODE = [
    { p: new THREE.Vector3(0.55, 0.55, -1.1), r: new THREE.Euler(0.25, -0.5, 0.08) },
    { p: new THREE.Vector3(0.0, 0.0, 1.15), r: new THREE.Euler(-0.15, 0.25, 0) },
    { p: new THREE.Vector3(-0.55, -0.55, -0.15), r: new THREE.Euler(-0.2, 0.45, -0.08) },
  ];
  const INTRO = [
    { p: new THREE.Vector3(4.5, 3.2, -6), r: new THREE.Euler(1.6, -2.2, 0.8) },
    { p: new THREE.Vector3(-0.6, -0.4, 7), r: new THREE.Euler(-1.2, 1.4, -0.5) },
    { p: new THREE.Vector3(-4.8, -3.4, -3), r: new THREE.Euler(-1.4, 2.4, -0.7) },
  ];

  // ---- Tamaño ----
  let W = 0, H = 0;
  // resolución: arranca alta y baja sola si el equipo no llega a 60 fps
  let dprCap = window.innerWidth < 800 ? 1.5 : 1.75;
  let lastW = 0;
  function resize() {
    W = window.innerWidth; H = window.innerHeight;
    lastW = W;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, dprCap));
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camera.updateProjectionMatrix();
  }
  resize();
  // en celular la barra del navegador cambia la altura al scrollear: solo redimensionar si cambia el ancho
  let rzT;
  window.addEventListener('resize', () => {
    clearTimeout(rzT);
    if (window.innerWidth !== lastW || window.innerWidth >= 800) resize();
    else rzT = setTimeout(resize, 300);
  });

  // ---- Puntero ----
  const ptr = { x: 0, y: 0, sx: 0, sy: 0 };
  window.addEventListener('pointermove', (e) => {
    ptr.x = (e.clientX / W) * 2 - 1;
    ptr.y = (e.clientY / H) * 2 - 1;
  }, { passive: true });

  const slot = document.getElementById('logoSlot');
  const slotSvg = slot ? slot.querySelector('svg') : null;
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (e0, e1, x) => { const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t); };
  const tmpE = new THREE.Euler();
  const tmpQ = new THREE.Quaternion();
  const clock = new THREE.Clock();

  document.documentElement.classList.add('has-webgl');
  window.dispatchEvent(new Event('tdl:gl-ready'));

  // copia suavizada del estado: el logo sigue al scroll con inercia propia, nunca a los saltos
  const KEYS = ['assemble', 'explode', 'rotX', 'rotY', 'rotZ', 'x', 'y', 'size'];
  const V = {}; KEYS.forEach((k) => { V[k] = S[k]; });
  let slow = 0, fast = 0, lastOp = -1, lastHand = -1;

  function frame() {
    const dt = Math.min(clock.getDelta(), 0.1);
    const t = clock.elapsedTime;
    const kS = 1 - Math.exp(-dt * 7);
    KEYS.forEach((k) => { V[k] += (S[k] - V[k]) * kS; });
    // ajuste automático de resolución
    if (dt > 0.024) { slow++; fast = 0; } else { fast++; if (fast > 30) slow = Math.max(0, slow - 1); }
    if (slow > 20 && dprCap > 1) { dprCap = Math.max(1, dprCap - 0.25); slow = 0; resize(); }
    const land = S.land;
    const free = 1 - land;

    // altura visible en el plano z = 0
    const visH = 2 * DIST * Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    const visW = visH * camera.aspect;
    const pxToWorld = visH / H;

    // posición libre (fracciones del viewport)
    const freeScale = (V.size * Math.min(visW, visH)) / LOGO_W;
    let px = V.x * visW, py = -V.y * visH, sc = freeScale;

    // posición del hueco en "Nosotros"
    if (land > 0 && slot) {
      const r = slot.getBoundingClientRect();
      const sx = (r.left + r.width / 2 - W / 2) * pxToWorld;
      const sy = -(r.top + r.height / 2 - H / 2) * pxToWorld;
      const ss = (r.width * pxToWorld) / LOGO_W;
      const k = land;
      px = lerp(px, sx, k); py = lerp(py, sy, k); sc = lerp(sc, ss, k);
    }

    ptr.sx += (ptr.x - ptr.sx) * 0.05;
    ptr.sy += (ptr.y - ptr.sy) * 0.05;
    const idle = free * (1 - V.explode * 0.6);

    // la cara frontal queda en el plano z = 0 para que el tamaño en pantalla sea exacto
    logo.position.set(px, py, -FRONT * sc * land);
    logo.scale.setScalar(sc);
    logo.rotation.set(
      (V.rotX + ptr.sy * 0.22 + Math.sin(t * 0.6) * 0.04 * idle) * free,
      (V.rotY + ptr.sx * 0.32 + Math.sin(t * 0.4) * 0.08 * idle) * free,
      (V.rotZ) * free
    );

    const ex = V.explode * free;
    const intro = 1 - V.assemble;
    pieces.forEach((h, i) => {
      const home = h.userData.home;
      const E = EXPLODE[i], I = INTRO[i];
      const ie = intro * intro * (3 - 2 * intro);
      h.position.set(
        home.x + E.p.x * ex + I.p.x * ie,
        home.y + E.p.y * ex + I.p.y * ie,
        home.z + E.p.z * ex + I.p.z * ie
      );
      tmpE.set(E.r.x * ex + I.r.x * ie, E.r.y * ex + I.r.y * ie, E.r.z * ex + I.r.z * ie);
      h.quaternion.setFromEuler(tmpE);
    });

    // al aterrizar: el SVG exacto toma el relevo (color de marca idéntico)
    const hand = smooth(0.9, 1, land);
    if (slotSvg && hand !== lastHand) { slotSvg.style.opacity = String(hand); lastHand = hand; }
    const op = S.opacity * (1 - hand);
    if (op !== lastOp) { canvas.style.opacity = String(op); lastOp = op; }

    if (op > 0.002) renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
