// Adegan 3D di hero, berputar otomatis: benang kusut -> meledak jadi percikan -> roket meluncur -> kusut lagi.
// Sumber model: model/*.sculta. Setelah mengubah berkas ini jalankan: npm run hero
import {
  AdditiveBlending, Box3, BufferAttribute, BufferGeometry, CanvasTexture, CatmullRomCurve3, DirectionalLight,
  Group, HemisphereLight, PerspectiveCamera, PointLight, Points, PointsMaterial, Scene, Sprite, SpriteMaterial,
  Vector3, WebGLRenderer,
} from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

const LOOP = 8; // detik satu putaran
const KNOT_END = 3.6; // kusut mengempis selesai
const FLY_START = 3.5;
const FLY_END = 6.6;
const POP_START = 6.6; // kusut muncul lagi

const clamp = (v) => Math.min(Math.max(v, 0), 1);
const smooth = (v) => clamp(v) * clamp(v) * (3 - 2 * clamp(v));
const backOut = (v) => 1 + 2.7 * (clamp(v) - 1) ** 3 + 1.7 * (clamp(v) - 1) ** 2;

/** Model dipusatkan dan diskalakan agar sisi terpanjangnya = size. */
async function load(loader, name, size) {
  const { scene } = await loader.loadAsync(`/model/${name}.glb`);
  const box = new Box3().setFromObject(scene);
  const dims = box.getSize(new Vector3());
  scene.position.sub(box.getCenter(new Vector3()));
  const inner = new Group().add(scene);
  inner.scale.setScalar(size / Math.max(dims.x, dims.y, dims.z));
  return new Group().add(inner);
}

/** Tekstur titik bercahaya, digambar sendiri supaya tidak perlu berkas gambar. */
function dotTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.35, "rgba(255,255,255,.8)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  return new CanvasTexture(canvas);
}

function points(count, map, color, size, place) {
  const data = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) data.set(place(i), i * 3);
  const geometry = new BufferGeometry().setAttribute("position", new BufferAttribute(data, 3));
  return new Points(geometry, new PointsMaterial({ color, size, map, transparent: true, depthWrite: false }));
}

export async function mount(stage) {
  if (stage.dataset.mounted) return;
  stage.dataset.mounted = "1";

  const renderer = new WebGLRenderer({ alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  const scene = new Scene();
  const camera = new PerspectiveCamera(32, 2, 0.1, 60);
  camera.position.set(0, 0, 7.4);
  const sun = new DirectionalLight(0xffffff, 2.2);
  sun.position.set(2, 3, 4);
  const glow = new PointLight(0xdfff4f, 14, 8);
  glow.position.set(0, 0, 1.6);
  scene.add(new HemisphereLight(0xffffff, 0x25307a, 1.5), sun, glow);

  const loader = new GLTFLoader();
  const [knot, rocket, planet, gearA, gearB] = await Promise.all([
    load(loader, "kusut", 2.7),
    load(loader, "roket", 1.9),
    load(loader, "planet", 2.1),
    load(loader, "gir", 0.62),
    load(loader, "gir", 0.4),
  ]);
  planet.position.set(2.5, 0.55, -2.6);

  const dot = dotTexture();
  // Halo lembut di belakang kusut.
  const halo = new Sprite(new SpriteMaterial({ map: dot, color: 0xaab8ff, opacity: 0.45, blending: AdditiveBlending, depthWrite: false }));
  halo.position.z = -1.2;
  // Bintang: sebaran tetap (bukan acak) supaya tampilannya sama setiap kali dibuka.
  const noise = (n) => Math.abs(Math.sin(n * 91.7) * 43758.5453) % 1;
  const stars = points(70, dot, 0xffffff, 0.09, (i) => [noise(i) * 16 - 8, noise(i + 99) * 6 - 3, -2 - noise(i + 7) * 3]);
  // Percikan saat kusut terurai, dan jejak api roket.
  const burst = points(48, dot, 0xdfff4f, 0.27, () => [0, 0, 0]);
  const trail = points(28, dot, 0xffd566, 0.36, () => [0, 0, 0]);
  burst.frustumCulled = trail.frustumCulled = false;
  scene.add(stars, halo, planet, knot, rocket, gearA, gearB, burst, trail);

  const path = new CatmullRomCurve3([
    new Vector3(-0.2, -0.4, 0),
    new Vector3(-1.9, -0.5, 0.3),
    new Vector3(-1.5, 0.9, 0.6),
    new Vector3(0.6, 0.55, 1),
    new Vector3(2.4, 0.9, -0.6),
    new Vector3(5.4, 2.6, -1),
  ]);
  const up = new Vector3(0, 1, 0);

  const canvas = renderer.domElement;
  canvas.setAttribute("aria-hidden", "true");
  stage.appendChild(canvas);
  stage.classList.add("is-ready");

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const pause = document.getElementById("pause-background");
  const still = () => reduced.matches || pause?.checked;
  let visible = true;
  let frame = 0;
  let last = 0;
  let time = 0;
  const pointer = { x: 0, y: 0 };

  function pose(t) {
    const p = t % LOOP;
    // Kusut: berputar, bergetar makin kencang, mengempis, lalu muncul lagi.
    const squeeze = smooth((p - (KNOT_END - 0.7)) / 0.7);
    const pop = p >= POP_START ? backOut((p - POP_START) / 0.9) : p < KNOT_END ? 1 - squeeze : 0;
    const jitter = p < KNOT_END ? smooth((p - 1.6) / 1.4) * 0.05 : 0;
    knot.scale.setScalar(Math.max(pop, 0.001));
    knot.position.set(Math.sin(t * 43) * jitter, Math.sin(t * 1.4) * 0.07 + Math.cos(t * 37) * jitter, 0);
    knot.rotation.set(Math.sin(t * 0.55) * 0.55, t * 0.6 + squeeze * 7, t * 0.22);
    halo.scale.setScalar(4.2 + Math.sin(t * 2) * 0.25 + jitter * 14);
    glow.intensity = 14 + jitter * 500;

    // Percikan.
    const b = (p - (KNOT_END - 0.15)) / 1.3;
    burst.visible = b > 0 && b < 1;
    if (burst.visible) {
      const reach = 3.2 * (1 - (1 - b) ** 3);
      const a = burst.geometry.attributes.position;
      for (let i = 0; i < a.count; i++) {
        const angle = i * 2.39996;
        const r = reach * (0.45 + noise(i) * 0.55);
        a.setXYZ(i, Math.cos(angle) * r, Math.sin(angle) * r * 0.62, noise(i + 3) - 0.5);
      }
      a.needsUpdate = true;
      burst.material.opacity = 1 - b;
    }

    // Roket mengikuti lintasan, hidung searah gerak.
    const f = (p - FLY_START) / (FLY_END - FLY_START);
    rocket.visible = trail.visible = f > 0 && f < 1;
    if (rocket.visible) {
      const u = f * f * (1.6 - 0.6 * f);
      path.getPointAt(clamp(u), rocket.position);
      rocket.quaternion.setFromUnitVectors(up, path.getTangentAt(clamp(u)));
      rocket.rotateY(f * 9);
      rocket.scale.setScalar(backOut(f * 4));
      const a = trail.geometry.attributes.position;
      const tail = new Vector3();
      for (let i = 0; i < a.count; i++) {
        path.getPointAt(clamp(u - 0.045 - i * 0.0085), tail);
        const spread = 0.015 + i * 0.008;
        a.setXYZ(i, tail.x + Math.sin(i * 7 + t * 30) * spread, tail.y + Math.cos(i * 5 + t * 26) * spread, tail.z);
      }
      a.needsUpdate = true;
    }

    planet.rotation.set(0.15, t * 0.25, Math.sin(t * 0.3) * 0.1);
    planet.position.y = 0.55 + Math.sin(t * 0.8) * 0.1;
    gearA.position.set(-2.55, 0.75 + Math.sin(t * 1.1) * 0.14, -0.7);
    gearA.rotation.set(0.35, Math.sin(t * 0.5) * 0.6, t * 0.8);
    gearB.position.set(1.9, -1.05 + Math.sin(t * 1.3 + 2) * 0.12, 0);
    gearB.rotation.set(-0.3, 0.4, -t * 1.2);
    stars.material.opacity = 0.65 + Math.sin(t * 2.3) * 0.2;
  }

  function draw(now) {
    frame = 0;
    const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
    last = now;
    if (still()) pose(0.8); // satu pose diam yang enak dilihat
    else pose((time += dt));
    camera.position.x += (pointer.x * 0.5 - camera.position.x) * 0.05;
    camera.position.y += (-pointer.y * 0.3 - camera.position.y) * 0.05;
    camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);
    if (visible && !document.hidden && !still()) request();
    else last = 0;
  }
  function request() {
    if (!frame) frame = requestAnimationFrame(draw);
  }

  new ResizeObserver(() => {
    const { clientWidth: w, clientHeight: h } = stage;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    request();
  }).observe(stage);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) request();
  }).observe(stage);
  document.addEventListener("visibilitychange", request);
  pause?.addEventListener("change", request);
  reduced.addEventListener("change", request);
  window.addEventListener("pointermove", (e) => {
    pointer.x = e.clientX / window.innerWidth - 0.5;
    pointer.y = e.clientY / window.innerHeight - 0.5;
  }, { passive: true });
}
