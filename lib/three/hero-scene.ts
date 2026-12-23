/*
 * A cena do hero: o logotipo e algumas peças "impressos" diante de quem chega.
 *
 * Tudo aqui é geometria gerada no navegador — sem modelo baixado, textura ou
 * mapa de ambiente —, então a CSP continua em `default-src 'self'`.
 */
import * as THREE from "three";
import { LOGO_GLYPHS } from "./logo-glyphs";

const PRINT_SECONDS = 3.6;
const ACCENT = new THREE.Color("#FF6A2B");

type Uniforms = {
  uPrint: { value: number };
  uMinY: { value: number };
  uMaxY: { value: number };
};

/**
 * Plástico PLA com as linhas de camada à mostra. A peça é cortada acima de
 * `uPrint` e a camada que está saindo do bico acende em laranja. O corte usa a
 * altura no espaço do objeto: girar a peça não entorta as camadas.
 */
export function layeredMaterial(color: string, uniforms: Uniforms, layer: number) {
  const material = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.48,
    metalness: 0.05,
    side: THREE.DoubleSide,
  });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms, {
      uAccent: { value: ACCENT },
      uLayer: { value: layer },
    });
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying float vH;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvH = position.y;");
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
        varying float vH;
        uniform float uPrint, uMinY, uMaxY, uLayer;
        uniform vec3 uAccent;`
      )
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
        float cut = mix(uMinY, uMaxY, uPrint);
        if (vH > cut) discard;
        float ridge = abs(fract(vH / uLayer) - 0.5) * 2.0;
        diffuseColor.rgb *= 0.80 + 0.20 * smoothstep(0.0, 0.75, 1.0 - ridge);`
      )
      .replace(
        "#include <emissivemap_fragment>",
        `#include <emissivemap_fragment>
        float hot = (1.0 - smoothstep(0.0, (uMaxY - uMinY) * 0.05, cut - vH))
          * step(uPrint, 0.999);
        totalEmissiveRadiance += uAccent * hot * 1.6;`
      );
  };
  material.customProgramCacheKey = () => "camada-layered";
  return material;
}

export function printable(geometry: THREE.BufferGeometry, color: string, layer: number) {
  geometry.computeBoundingBox();
  const box = geometry.boundingBox!;
  const uniforms: Uniforms = {
    uPrint: { value: 0 },
    uMinY: { value: box.min.y },
    uMaxY: { value: box.max.y },
  };
  const mesh = new THREE.Mesh(geometry, layeredMaterial(color, uniforms, layer));
  return { mesh, uniforms };
}

function glyphGeometry(commands: (typeof LOGO_GLYPHS)[number]["commands"]) {
  const path = new THREE.ShapePath();
  for (const [type, ...v] of commands) {
    if (type === "M") path.moveTo(v[0], v[1]);
    else if (type === "L") path.lineTo(v[0], v[1]);
    else if (type === "Q") path.quadraticCurveTo(v[0], v[1], v[2], v[3]);
    else if (type === "C") path.bezierCurveTo(v[0], v[1], v[2], v[3], v[4], v[5]);
  }
  return new THREE.ExtrudeGeometry(path.toShapes(), {
    depth: 20,
    curveSegments: 10,
    bevelEnabled: true,
    bevelThickness: 2.2,
    bevelSize: 1.1,
    bevelSegments: 4,
  });
}

/** Vaso em "vaso mode": perfil torneado, com nervuras e torção opcionais. */
export function vaseGeometry(ribs: number, twist: number) {
  const profile = [
    [0.01, 0], [0.55, 0], [0.8, 0.35], [0.86, 0.8], [0.66, 1.3],
    [0.4, 1.65], [0.42, 1.9], [0.52, 2.05],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  const geometry = new THREE.LatheGeometry(
    new THREE.SplineCurve(profile).getPoints(60),
    144
  );
  const p = geometry.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const angle = Math.atan2(z, x) + y * twist;
    const radius = Math.hypot(x, z) * (1 + 0.07 * Math.cos(Math.atan2(z, x) * ribs));
    p.setXYZ(i, Math.cos(angle) * radius, y - 1, Math.sin(angle) * radius);
  }
  geometry.computeVertexNormals();
  return geometry;
}

export function mountHeroScene(
  canvas: HTMLCanvasElement,
  { still = false }: { still?: boolean } = {}
) {
  const host = canvas.parentElement!;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);

  scene.add(new THREE.HemisphereLight("#ffffff", "#2a2420", 1.5));
  const key = new THREE.DirectionalLight("#fff2e6", 2.2);
  key.position.set(-4, 6, 8);
  const rim = new THREE.DirectionalLight("#ff6a2b", 2.4);
  rim.position.set(6, 1, -3);
  scene.add(key, rim);

  // ── Logotipo ──────────────────────────────────────────────────────────────
  const logo = new THREE.Group();
  const letters = LOGO_GLYPHS.map(({ char, commands }) =>
    ({ char, ...printable(glyphGeometry(commands), char === "." ? "#FF5A1F" : "#F4F1EA", 2.1) })
  );
  const bounds = new THREE.Box3();
  letters.forEach(({ mesh }) => bounds.union(mesh.geometry.boundingBox!));
  const size = bounds.getSize(new THREE.Vector3());
  const center = bounds.getCenter(new THREE.Vector3());
  // Todas as letras sobem na mesma altura de corte, como numa mesa só.
  letters.forEach(({ mesh, uniforms }) => {
    uniforms.uMinY.value = bounds.min.y;
    uniforms.uMaxY.value = bounds.max.y;
    mesh.position.set(0, 0, 0);
    logo.add(mesh);
  });
  const inner = new THREE.Group();
  inner.position.set(-center.x, -center.y, -center.z);
  inner.add(...logo.children);

  // Bico: corre ao longo da camada atual e some quando a impressão termina.
  const nozzle = new THREE.Group();
  const metal = new THREE.MeshStandardMaterial({ color: "#c9cbd0", metalness: 0.8, roughness: 0.3 });
  const tip = new THREE.Mesh(new THREE.ConeGeometry(4, 8, 24), metal);
  tip.rotation.x = Math.PI;
  tip.position.y = 4;
  const block = new THREE.Mesh(new THREE.BoxGeometry(14, 9, 14), metal);
  block.position.y = 12.5;
  nozzle.add(tip, block);
  inner.add(nozzle);
  logo.add(inner);
  scene.add(logo);

  // Mesa de impressão.
  const bed = new THREE.GridHelper(40, 40, "#4a4b52", "#2b2c31");
  (bed.material as THREE.Material).transparent = true;
  (bed.material as THREE.Material).opacity = 0.55;
  scene.add(bed);

  // ── Peças ao redor ────────────────────────────────────────────────────────
  // x/y são frações da área visível, para caberem em qualquer proporção.
  const specs = [
    { geo: vaseGeometry(14, 0), color: "#7E9163", x: -0.86, y: 0.5, z: -0.5, s: 0.62, delay: 0.6 },
    { geo: vaseGeometry(7, 1.4), color: "#C9764F", x: 0.86, y: -0.42, z: 0.4, s: 0.6, delay: 1.0 },
    { geo: new THREE.TorusKnotGeometry(0.7, 0.24, 160, 24), color: "#8E63C7", x: 0.82, y: 0.62, z: -1.2, s: 0.6, delay: 1.4 },
    { geo: new THREE.TorusGeometry(0.72, 0.3, 24, 64), color: "#3E9DC4", x: -0.78, y: -0.55, z: -0.2, s: 0.52, delay: 1.8 },
    { geo: new THREE.IcosahedronGeometry(0.8, 0), color: "#F0C33C", x: -0.3, y: 0.78, z: -3, s: 0.55, delay: 2.2 },
  ];
  const props = specs.map((spec, i) => {
    const piece = printable(spec.geo, spec.color, 0.075);
    piece.mesh.rotation.set(0.25, i, i % 2 ? 0.2 : -0.2);
    scene.add(piece.mesh);
    return { ...spec, ...piece };
  });

  // ── Tamanho ───────────────────────────────────────────────────────────────
  let halfW = 1, halfH = 1, logoScale = 1;
  const resize = () => {
    const { clientWidth: w, clientHeight: h } = host;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.position.set(0, 0, 14);
    camera.updateProjectionMatrix();
    halfH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * 14;
    halfW = halfH * camera.aspect;
    const narrow = camera.aspect < 0.9;
    logoScale = Math.min((halfW * 2 * (narrow ? 0.9 : 0.68)) / size.x, (halfH * 1.1) / size.y);
    logo.scale.setScalar(logoScale);
    bed.position.y = -(size.y * logoScale) / 2 - 0.45;
    props.forEach((p) => p.mesh.scale.setScalar(p.s * (narrow ? 0.55 : 1)));
  };

  // ── Movimento ─────────────────────────────────────────────────────────────
  const pointer = new THREE.Vector2();
  const eased = new THREE.Vector2();
  const onPointer = (event: PointerEvent) => {
    pointer.set(
      (event.clientX / window.innerWidth) * 2 - 1,
      (event.clientY / window.innerHeight) * 2 - 1
    );
  };
  const ease = (t: number) => t * t * (3 - 2 * t);
  const clamp = THREE.MathUtils.clamp;

  let elapsed = 0;
  let last = 0;
  const draw = (t: number) => {
    const progress = still ? 1 : clamp(t / PRINT_SECONDS, 0, 1);
    letters.forEach(({ uniforms }) => (uniforms.uPrint.value = progress));
    nozzle.visible = progress < 1;
    nozzle.position.set(
      center.x + Math.sin(t * 9) * (size.x / 2),
      bounds.min.y + size.y * progress,
      center.z
    );

    eased.lerp(pointer, still ? 0 : 0.05);
    const scroll = still ? 0 : clamp(window.scrollY / (host.clientHeight || 1), 0, 1);
    // Rolar a página tomba o logotipo e mostra a espessura, camada por camada.
    logo.rotation.y = eased.x * 0.32 + (still ? -0.12 : Math.sin(t * 0.45) * 0.07) - scroll * 0.7;
    logo.rotation.x = eased.y * 0.16 - scroll * 0.55;
    logo.position.y = scroll * 0.2;

    props.forEach((p, i) => {
      p.uniforms.uPrint.value = still ? 1 : ease(clamp((t - p.delay) / 2.2, 0, 1));
      const float = still ? 0 : Math.sin(t * 0.8 + i * 1.7) * 0.18;
      p.mesh.position.set(
        p.x * halfW * (1 + scroll * 0.45) - eased.x * (0.25 + i * 0.06),
        p.y * halfH + float + scroll * (i % 2 ? 2.4 : 1.2) + eased.y * 0.2,
        p.z
      );
      if (!still) p.mesh.rotation.y = i + t * (i % 2 ? 0.35 : -0.28);
    });

    renderer.render(scene, camera);
  };

  let frame = 0;
  let onScreen = true;
  const tick = (now: number) => {
    // O relógio só anda com a cena visível: a impressão não "pula" ao voltar.
    if (last) elapsed += Math.min((now - last) / 1000, 0.1);
    last = now;
    draw(elapsed);
    frame = requestAnimationFrame(tick);
  };
  const run = () => {
    cancelAnimationFrame(frame);
    last = 0;
    if (still) draw(0);
    else if (onScreen && !document.hidden) frame = requestAnimationFrame(tick);
  };

  const resizer = new ResizeObserver(() => {
    resize();
    if (still) draw(0);
  });
  resizer.observe(host);
  const watcher = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    run();
  });
  watcher.observe(host);
  document.addEventListener("visibilitychange", run);
  if (!still) window.addEventListener("pointermove", onPointer, { passive: true });

  resize();
  run();

  return {
    /** Imprime o logotipo de novo. */
    replay: () => {
      elapsed = 0;
    },
    dispose: () => {
      cancelAnimationFrame(frame);
      resizer.disconnect();
      watcher.disconnect();
      document.removeEventListener("visibilitychange", run);
      window.removeEventListener("pointermove", onPointer);
      scene.traverse((object) => {
        const mesh = object as THREE.Mesh;
        mesh.geometry?.dispose();
        const material = mesh.material as THREE.Material | undefined;
        material?.dispose();
      });
      renderer.dispose();
    },
  };
}
