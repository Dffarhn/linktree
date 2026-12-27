// Satu simpul 3D yang berputar pelan di hero. Model: model/kusut.sculta.
// Setelah mengubah berkas ini jalankan: npm run hero
import {
  ACESFilmicToneMapping, Box3, DirectionalLight, Group, MeshPhysicalMaterial, PerspectiveCamera, PMREMGenerator,
  Scene, Vector3, WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

export async function mount(stage) {
  if (stage.dataset.mounted) return;
  stage.dataset.mounted = "1";

  const { scene: model } = await new GLTFLoader().loadAsync("/model/kusut.glb");
  const renderer = new WebGLRenderer({ alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = ACESFilmicToneMapping;

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  const sun = new DirectionalLight(0xffffff, 1.2);
  sun.position.set(2, 3, 4);
  scene.add(sun);

  const material = new MeshPhysicalMaterial({ color: 0x4b68ee, metalness: 0.55, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.15 });
  model.traverse((child) => {
    if (child.isMesh) child.material = material;
  });
  const box = new Box3().setFromObject(model);
  const size = box.getSize(new Vector3());
  model.position.sub(box.getCenter(new Vector3()));
  const knot = new Group().add(model);
  const holder = new Group().add(knot);
  holder.scale.setScalar(2.5 / Math.max(size.x, size.y, size.z));
  scene.add(holder);

  const camera = new PerspectiveCamera(30, 2, 0.1, 30);
  camera.position.set(0, 0, 5.6);

  const canvas = renderer.domElement;
  stage.appendChild(canvas);
  stage.classList.add("is-ready");

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const pause = document.getElementById("pause-background");
  const still = () => reduced.matches || pause?.checked;
  let visible = true;
  let frame = 0;
  let last = 0;
  let time = 0;

  function draw(now) {
    frame = 0;
    if (last && !still()) time += Math.min((now - last) / 1000, 0.05);
    last = now;
    knot.rotation.set(Math.sin(time * 0.25) * 0.35, time * 0.35, 0);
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
}
