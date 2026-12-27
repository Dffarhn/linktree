// Adegan 3D di hero: benang kusut -> diketuk -> beres -> roket meluncur.
// Sumber model: model/*.sculta. Setelah mengubah berkas ini jalankan: npm run hero
import {
  Box3, DirectionalLight, Group, HemisphereLight, PerspectiveCamera, Scene, Vector3, WebGLRenderer,
} from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

const DURATION = 2.6; // detik, satu kali "ship"

/** Model dipusatkan dan diskalakan agar sisi terpanjangnya = size. */
async function load(loader, url, size) {
  const { scene } = await loader.loadAsync(url);
  const box = new Box3().setFromObject(scene);
  const dims = box.getSize(new Vector3());
  scene.position.sub(box.getCenter(new Vector3()));
  const inner = new Group().add(scene);
  inner.scale.setScalar(size / Math.max(dims.x, dims.y, dims.z));
  return new Group().add(inner);
}

export async function mount(stage) {
  if (stage.dataset.mounted) return;
  stage.dataset.mounted = "1";

  const renderer = new WebGLRenderer({ alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  const scene = new Scene();
  const camera = new PerspectiveCamera(30, 2, 0.1, 50);
  camera.position.set(0, 0, 7);
  const sun = new DirectionalLight(0xffffff, 2);
  sun.position.set(2, 3, 4);
  scene.add(new HemisphereLight(0xffffff, 0x25307a, 1.6), sun);

  const loader = new GLTFLoader();
  const [knot, rocket] = await Promise.all([
    load(loader, "/model/kusut.glb", 3),
    load(loader, "/model/roket.glb", 2.2),
  ]);
  rocket.visible = false;
  scene.add(knot, rocket);

  const canvas = renderer.domElement;
  canvas.setAttribute("aria-hidden", "true");
  stage.appendChild(canvas);
  stage.classList.add("is-ready");

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const pause = document.getElementById("pause-background");
  let visible = true;
  let frame = 0;
  let last = 0;
  let spin = 0;
  let launch = -1; // -1 = diam, selain itu detik sejak diketuk
  let drag = null;

  const still = () => reduced.matches || pause?.checked;

  function draw(now) {
    frame = 0;
    const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
    last = now;
    if (!still()) spin += dt * 0.5;

    let squeeze = 1;
    if (launch >= 0) {
      launch += dt;
      const t = launch / DURATION;
      // 0-25% kusut mengempis, 20-80% roket terbang, 80-100% kusut kembali
      squeeze = t < 0.25 ? 1 - t / 0.25 : t > 0.8 ? Math.min((t - 0.8) / 0.2, 1) : 0;
      const fly = (t - 0.2) / 0.6;
      rocket.visible = fly > 0 && fly < 1;
      rocket.position.set(-1.2 + fly * 2.8, -2.6 + fly * fly * 5.6, 0);
      rocket.rotation.set(0, fly * 7, -0.45);
      if (t >= 1) {
        launch = -1;
        rocket.visible = false;
        squeeze = 1;
      }
    }
    knot.scale.setScalar(Math.max(squeeze, 0.001));
    knot.rotation.set(Math.sin(spin * 0.7) * 0.5, spin + (1 - squeeze) * 6, spin * 0.3);

    renderer.render(scene, camera);
    if (visible && !document.hidden && (!still() || launch >= 0)) request();
    else last = 0;
  }
  function request() {
    if (!frame) frame = requestAnimationFrame(draw);
  }

  function resize() {
    const { clientWidth: w, clientHeight: h } = stage;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    request();
  }
  new ResizeObserver(resize).observe(stage);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) request();
  }).observe(stage);
  document.addEventListener("visibilitychange", request);
  pause?.addEventListener("change", request);

  // Geser untuk memutar, ketuk/Enter untuk meluncurkan.
  stage.addEventListener("pointerdown", (e) => (drag = { x: e.clientX, moved: 0 }));
  stage.addEventListener("pointermove", (e) => {
    if (!drag || e.buttons === 0) return;
    const dx = e.clientX - drag.x;
    drag.x = e.clientX;
    drag.moved += Math.abs(dx);
    spin += dx * 0.012;
    request();
  });
  stage.addEventListener("click", () => {
    const dragged = drag && drag.moved > 8;
    drag = null;
    if (dragged || launch >= 0 || reduced.matches) return;
    launch = 0;
    request();
  });
}
