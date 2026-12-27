// The Flisk MCP mark as a solid object: three services on one connection, set into a stack of glass. Needs three.min.js (0.128, MIT).
// mcpMark(canvas, calm) gives { kick }, or null where the browser has no WebGL.
/* global THREE */
function mcpMark(canvas, calm) { // eslint-disable-line no-unused-vars
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true }); } catch { return null; }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.outputEncoding = THREE.sRGBEncoding;
  const world = new THREE.Scene(), cam = new THREE.PerspectiveCamera(26, 1, 0.1, 60), root = new THREE.Group();
  cam.position.set(0, 0, 10.4);
  world.add(root);

  // Soft studio light, baked once into the reflections.
  const studio = new THREE.Scene();
  studio.background = new THREE.Color(0xaeb9bf);
  const panel = (w, h, x, y, z, v) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(v, v, v), side: THREE.DoubleSide }));
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    studio.add(m);
  };
  panel(9, 7, -2, 9, 3, 3);
  panel(4, 9, -9, 1, 5, 2.4);
  panel(3, 8, 9, 1, 2, 1.3);
  panel(10, 3, 0, -8, 0, 0.6);
  world.environment = new THREE.PMREMGenerator(renderer).fromScene(studio, 0.04).texture;
  const sun = new THREE.DirectionalLight(0xffffff, 0.55);
  sun.position.set(-4, 6, 7);
  world.add(sun);

  const col = (hex) => new THREE.Color(hex).convertSRGBToLinear();
  const mat = (o) => new THREE.MeshPhysicalMaterial({ roughness: 0.24, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.18, envMapIntensity: 0.68, ...o });
  const square = () => {
    const s = new THREE.Shape(), r = 0.86, x = 1.55 - r;
    s.moveTo(-x, -1.55);
    s.absarc(x, -x, r, -Math.PI / 2, 0);
    s.absarc(x, x, r, 0, Math.PI / 2);
    s.absarc(-x, x, r, Math.PI / 2, Math.PI);
    s.absarc(-x, -x, r, Math.PI, Math.PI * 1.5);
    return s;
  };
  const slab = (depth, b) => {
    const g = new THREE.ExtrudeGeometry(square(), { depth, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 5, curveSegments: 28 });
    g.translate(0, 0, -depth / 2);
    return g;
  };
  const add = (geometry, material, order) => { const m = new THREE.Mesh(geometry, material); m.renderOrder = order; root.add(m); return m; };

  const thin = slab(0.05, 0.05);
  const slabs = [...Array(5)].map((_, i) => add(thin, mat({ color: col('#55b9c9'), transparent: true, opacity: 0.34, depthWrite: false }), i));
  const front = add(slab(0.3, 0.09), mat({ color: col('#a9e2ea'), transparent: true, opacity: 0.9 }), 9);

  // The icon: a ball for each service, and an arm from it to the glass ball in the middle.
  const Z = 0.36, middle = new THREE.Vector3(0, 0.05, Z);
  const ends = [['#8f6bff', -0.86, 0.75], ['#2f8dff', 0.86, 0.75], ['#ff8a3d', 0, -0.98]].map(([hex, x, y]) => {
    const at = new THREE.Vector3(x, y, Z), arm = middle.clone().sub(at);
    const bar = add(new THREE.CylinderGeometry(0.1, 0.1, arm.length(), 20), mat({ color: col('#1fb6d6') }), 10);
    bar.position.copy(at).addScaledVector(arm, 0.5);
    bar.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), arm.normalize());
    const ball = add(new THREE.SphereGeometry(0.35, 40, 28), mat({ color: col(hex) }), 11);
    ball.position.copy(at);
    return { ball, at };
  });
  const core = add(new THREE.SphereGeometry(0.24, 32, 24), mat({ color: col('#0b84e8') }), 12);
  const glass = add(new THREE.SphereGeometry(0.62, 48, 32), mat({ color: col('#c9f6ff'), transparent: true, opacity: 0.42, depthWrite: false, roughness: 0.08 }), 13);
  core.position.copy(middle);
  glass.position.copy(middle);

  const dot = document.createElement('canvas');
  dot.width = dot.height = 128;
  const x = dot.getContext('2d'), fade = x.createRadialGradient(64, 64, 4, 64, 64, 62);
  fade.addColorStop(0, 'rgba(8,40,52,.34)');
  fade.addColorStop(1, 'rgba(8,40,52,0)');
  x.fillStyle = fade;
  x.fillRect(0, 0, 128, 128);
  const shade = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 0.85), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(dot), transparent: true, depthWrite: false }));
  shade.position.set(0.1, -2.02, -0.6);
  world.add(shade);

  let kick = 0, tx = 0, ty = 0, cx = 0, cy = 0, raf = 0, visible = true;
  const t0 = performance.now();
  const draw = (now) => {
    const w = canvas.clientWidth, h = canvas.clientHeight, d = renderer.getPixelRatio();
    if (!w || !h) return;
    if (canvas.width !== Math.round(w * d) || canvas.height !== Math.round(h * d)) { renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
    const t = calm.matches ? 0 : (now - t0) / 1000;
    kick = calm.matches ? 0 : Math.max(0, kick - 0.02);
    cx += (tx - cx) * 0.06;
    cy += (ty - cy) * 0.06;
    const open = Math.sin(kick * Math.PI);
    root.rotation.set(0.08 + cy * 0.2 + Math.sin(t * 0.7) * 0.03, 0.42 + cx * 0.34 + Math.sin(t * 0.5) * 0.08, 0);
    root.position.y = Math.sin(t * 0.9) * 0.05;
    slabs.forEach((m, i) => { m.position.z = -0.95 + i * 0.15 - open * (5 - i) * 0.07; });
    front.position.z = 0.02 + open * 0.05;
    // On a new request the balls jump one after the other, and the middle lights up.
    ends.forEach(({ ball, at }, i) => {
      const k = Math.sin(Math.min(1, Math.max(0, (1 - kick) * 1.8 - i * 0.35)) * Math.PI) * (kick > 0 ? 1 : 0);
      ball.position.z = at.z + k * 0.35;
      ball.scale.setScalar(1 + k * 0.12);
    });
    glass.scale.setScalar(1 + open * 0.1);
    renderer.render(world, cam);
  };
  const loop = (now) => { raf = 0; if (!visible) return; draw(now); if (!calm.matches) raf = requestAnimationFrame(loop); };
  const wake = () => { if (!raf && visible) raf = requestAnimationFrame(loop); };
  new IntersectionObserver((all) => { visible = all.at(-1).isIntersecting; wake(); }).observe(canvas);
  new ResizeObserver(wake).observe(canvas);
  calm.addEventListener('change', wake);
  addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { tx = (e.clientX / innerWidth) * 2 - 1; ty = (e.clientY / innerHeight) * 2 - 1; } }, { passive: true });
  return { kick: () => { kick = 1; wake(); } };
}
