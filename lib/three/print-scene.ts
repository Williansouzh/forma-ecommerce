/*
 * Um vaso que se faz conforme a página rola: modelo, fatias, impressão,
 * acabamento e conferência. `set(p)` recebe o avanço de 0 a 1.
 */
import * as THREE from "three";
import { printable, vaseGeometry } from "./hero-scene";

export function mountPrintScene(canvas: HTMLCanvasElement) {
  const host = canvas.parentElement!;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
  camera.position.set(0, 1.6, 8);
  camera.lookAt(0, 0, 0);

  scene.add(new THREE.HemisphereLight("#ffffff", "#2a2420", 1.4));
  const key = new THREE.DirectionalLight("#fff2e6", 2.4);
  key.position.set(-4, 5, 6);
  const rim = new THREE.DirectionalLight("#ff6a2b", 2.2);
  rim.position.set(5, 1, -4);
  scene.add(key, rim);

  const vase = new THREE.Group();
  const geometry = vaseGeometry(16, 0.55);
  const solid = printable(geometry, "#C9764F", 0.06);
  const wire = new THREE.LineSegments(
    new THREE.WireframeGeometry(vaseGeometry(16, 0.55)),
    new THREE.LineBasicMaterial({ color: "#8b8e93", transparent: true })
  );

  // As fatias: um anel por nível, no raio que a peça tem naquela altura.
  const rings = new THREE.Group();
  const p = geometry.attributes.position;
  for (let level = 0; level <= 22; level++) {
    const y = -1 + (2.05 * level) / 22;
    let radius = 0;
    for (let i = 0; i < p.count; i++) {
      if (Math.abs(p.getY(i) - y) < 0.05) {
        radius = Math.max(radius, Math.hypot(p.getX(i), p.getZ(i)));
      }
    }
    const points = new THREE.EllipseCurve(0, 0, radius, radius).getPoints(72);
    const ring = new THREE.LineLoop(
      new THREE.BufferGeometry().setFromPoints(points),
      new THREE.LineBasicMaterial({ color: "#ff8a5c", transparent: true })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = y;
    rings.add(ring);
  }

  const metal = new THREE.MeshStandardMaterial({ color: "#c9cbd0", metalness: 0.8, roughness: 0.3 });
  const nozzle = new THREE.Group();
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.24, 24), metal);
  tip.rotation.x = Math.PI;
  tip.position.y = 0.12;
  const block = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.26, 0.4), metal);
  block.position.y = 0.37;
  nozzle.add(tip, block);

  const bed = new THREE.GridHelper(7, 14, "#4a4b52", "#303137");
  bed.position.y = -1.02;
  vase.add(solid.mesh, wire, rings, nozzle);
  scene.add(vase, bed);

  const clamp = THREE.MathUtils.clamp;
  /** 0→1 dentro do trecho [a, b] do avanço total. */
  const span = (value: number, a: number, b: number) => clamp((value - a) / (b - a), 0, 1);

  let progress = 0;
  const draw = () => {
    const slice = span(progress, 0.16, 0.34);
    const print = span(progress, 0.38, 0.68);
    const finish = span(progress, 0.7, 0.86);
    const check = span(progress, 0.86, 1);

    const wireMaterial = wire.material as THREE.LineBasicMaterial;
    wireMaterial.opacity = 0.55 * (1 - span(progress, 0.2, 0.34));
    wire.visible = wireMaterial.opacity > 0.01;

    rings.children.forEach((child, i) => {
      const ring = child as THREE.LineLoop;
      const on = slice * rings.children.length > i;
      ring.visible = on && i / rings.children.length >= print && print < 1;
    });

    solid.mesh.visible = print > 0;
    solid.uniforms.uPrint.value = print;
    nozzle.visible = print > 0 && print < 1;
    nozzle.position.set(
      Math.cos(print * 90) * 0.55,
      -1 + 2.05 * print,
      Math.sin(print * 90) * 0.55
    );

    vase.rotation.y = progress * Math.PI * 3 + finish * Math.PI;
    vase.position.y = Math.sin(check * Math.PI) * 0.35;
    vase.scale.setScalar(1 + finish * 0.08 - check * 0.08);
    renderer.render(scene, camera);
  };

  const resize = () => {
    const { clientWidth: w, clientHeight: h } = host;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.zoom = Math.min(1, camera.aspect * 1.1);
    camera.updateProjectionMatrix();
    draw();
  };
  const resizer = new ResizeObserver(resize);
  resizer.observe(host);
  resize();

  return {
    set: (value: number) => {
      progress = value;
      draw();
    },
    dispose: () => {
      resizer.disconnect();
      scene.traverse((object) => {
        const mesh = object as THREE.Mesh;
        mesh.geometry?.dispose();
        (mesh.material as THREE.Material | undefined)?.dispose();
      });
      renderer.dispose();
    },
  };
}
