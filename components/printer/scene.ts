// An open-frame CoreXY 3D printer in three.js that prints engineering parts
// layer by layer, as a timelapse. The head moves in X/Y at a fixed height while
// the bed drops one layer at a time; the part is a full solid clipped at the
// nozzle plane, so it "grows" exactly where the nozzle draws. Looking into the
// cut shows the part's back faces, drawn bright: the fresh, still-hot layer.
// Loaded on demand by PrinterViewer.tsx.
import {
  AmbientLight,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  CylinderGeometry,
  DirectionalLight,
  ExtrudeGeometry,
  Group,
  HemisphereLight,
  Line,
  LineBasicMaterial,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Path,
  PerspectiveCamera,
  Plane,
  PointLight,
  Scene,
  Shape,
  SRGBColorSpace,
  Vector2,
  Vector3,
  WebGLRenderer,
  BackSide,
  DoubleSide,
  ShapeGeometry,
  FrontSide,
  ACESFilmicToneMapping,
  type Material,
} from "three";

export type PrintTick = { name: string; material: string; layer: number; layers: number; done: boolean };
export type PrinterHandle = { setActive: (on: boolean) => void; setHighlight: (on: boolean) => void; dispose: () => void };

const N = 1.55; // nozzle tip height (world)
const LAYER_MS = 300; // timelapse: one layer
const HOLD_MS = 2600; // finished part on the bed
const SWAP_MS = 1300; // part lifted away, bed back up

type Model = { name: string; material: string; shape: Shape; height: number; layers: number };

// ---------- parts ----------

function circle(r: number, cx = 0, cy = 0) {
  const p = new Path();
  p.absarc(cx, cy, r, 0, Math.PI * 2, true);
  return p;
}

function spurGear(): Model {
  const teeth = 18, rTip = 0.66, rRoot = 0.56;
  const s = new Shape();
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * Math.PI * 2;
    const w = (Math.PI * 2) / teeth;
    const pts: [number, number][] = [
      [rRoot, a],
      [rTip, a + w * 0.18],
      [rTip, a + w * 0.45],
      [rRoot, a + w * 0.63],
    ];
    pts.forEach(([r, t], k) => {
      const x = r * Math.cos(t), y = r * Math.sin(t);
      if (i === 0 && k === 0) s.moveTo(x, y);
      else s.lineTo(x, y);
    });
    // root arc to the next tooth
    const t2 = a + w;
    s.lineTo(rRoot * Math.cos(a + w * 0.82), rRoot * Math.sin(a + w * 0.82));
    s.lineTo(rRoot * Math.cos(t2), rRoot * Math.sin(t2));
  }
  s.holes.push(circle(0.15));
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * Math.PI * 2 + 0.3;
    s.holes.push(circle(0.105, 0.36 * Math.cos(a), 0.36 * Math.sin(a)));
  }
  return { name: "Spur gear", material: "PETG", shape: s, height: 0.42, layers: 42 };
}

function honeycombMount(): Model {
  // rounded plate with a hex lattice and two mounting holes
  const w = 1.3, h = 0.86, r = 0.14;
  const s = new Shape();
  s.moveTo(-w / 2 + r, -h / 2);
  s.lineTo(w / 2 - r, -h / 2);
  s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
  s.lineTo(w / 2, h / 2 - r);
  s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
  s.lineTo(-w / 2 + r, h / 2);
  s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
  s.lineTo(-w / 2, -h / 2 + r);
  s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
  const hex = (cx: number, cy: number, R: number) => {
    const p = new Path();
    for (let k = 0; k <= 6; k++) {
      const a = (k / 6) * Math.PI * 2 + Math.PI / 6;
      const x = cx + R * Math.cos(-a), y = cy + R * Math.sin(-a);
      if (k === 0) p.moveTo(x, y);
      else p.lineTo(x, y);
    }
    return p;
  };
  const R = 0.085, dx = R * Math.sqrt(3) + 0.035, dy = R * 1.5 + 0.03;
  for (let row = -2; row <= 2; row++)
    for (let col = -3; col <= 3; col++) {
      const cx = col * dx + (row % 2 ? dx / 2 : 0), cy = row * dy;
      if (Math.abs(cx) > 0.36 || Math.abs(cy) > 0.33) continue;
      s.holes.push(hex(cx, cy, R));
    }
  s.holes.push(circle(0.065, -0.53, 0));
  s.holes.push(circle(0.065, 0.53, 0));
  return { name: "Honeycomb mount", material: "PLA", shape: s, height: 0.22, layers: 22 };
}

function bearingBlock(): Model {
  // pillow block: rounded base outline with a bore and two slots, printed tall
  const s = new Shape();
  const w = 1.2, h = 0.5;
  s.moveTo(-w / 2, -h / 2);
  s.lineTo(w / 2, -h / 2);
  s.lineTo(w / 2, -0.05);
  s.absarc(0, 0, 0.5, -0.1, Math.PI + 0.1, false);
  s.lineTo(-w / 2, -0.05);
  s.lineTo(-w / 2, -h / 2);
  s.holes.push(circle(0.26, 0, 0.04));
  const slot = (cx: number) => {
    const p = new Path();
    p.absarc(cx - 0.03, -0.12, 0.05, Math.PI / 2, (Math.PI * 3) / 2, false);
    p.absarc(cx + 0.03, -0.12, 0.05, -Math.PI / 2, Math.PI / 2, false);
    return p;
  };
  s.holes.push(slot(-0.46), slot(0.46));
  return { name: "Bearing block", material: "PETG-CF", shape: s, height: 0.5, layers: 46 };
}

// ---------- scene ----------

function plateTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  const g = c.getContext("2d")!;
  g.fillStyle = "#1d1d21";
  g.fillRect(0, 0, 512, 512);
  // PEI speckle
  for (let i = 0; i < 9000; i++) {
    g.fillStyle = `rgba(255,255,255,${Math.random() * 0.05})`;
    g.fillRect(Math.random() * 512, Math.random() * 512, 1.5, 1.5);
  }
  g.strokeStyle = "rgba(255,255,255,0.09)";
  g.lineWidth = 1;
  for (let k = 0; k <= 512; k += 32) {
    g.beginPath(); g.moveTo(k, 0); g.lineTo(k, 512); g.stroke();
    g.beginPath(); g.moveTo(0, k); g.lineTo(512, k); g.stroke();
  }
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

export function createPrinter(
  canvas: HTMLCanvasElement,
  opts: {
    accent: string;
    reduceMotion: boolean;
    onTick?: (t: PrintTick) => void;
    // the part starts in plain filament grey and turns accent when the site's
    // guide dot melts into it (setHighlight); lit: start accent already
    lit?: boolean;
    // where the part is on the canvas each frame (0..1), for the guide dot's landing spot
    onAnchor?: (x: number, y: number) => void;
  },
): PrinterHandle {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.localClippingEnabled = true;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.outputColorSpace = SRGBColorSpace;

  const scene = new Scene();
  const camera = new PerspectiveCamera(30, 1, 0.1, 100);
  const target = new Vector3(0, 1.4, 0);

  scene.add(new HemisphereLight(0xffffff, 0x404048, 1.1));
  scene.add(new AmbientLight(0xffffff, 0.25));
  const sun = new DirectionalLight(0xffffff, 2.2);
  sun.position.set(3, 6, 4);
  scene.add(sun);
  const rim = new DirectionalLight(0xbfd0ff, 0.9);
  rim.position.set(-4, 3, -3);
  scene.add(rim);

  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(x: T) => (disposables.push(x), x);

  // frame: 2020-style extrusions
  const alu = track(new MeshStandardMaterial({ color: 0x9a9aa4, metalness: 0.25, roughness: 0.42 }));
  const dark = track(new MeshStandardMaterial({ color: 0x2a2a30, metalness: 0.15, roughness: 0.6 }));
  const W = 2.9, D = 2.9, H = 3.0, E = 0.09;
  const bar = (sx: number, sy: number, sz: number, x: number, y: number, z: number, m: Material = alu) => {
    const mesh = new Mesh(track(new BoxGeometry(sx, sy, sz)), m);
    mesh.position.set(x, y, z);
    scene.add(mesh);
    return mesh;
  };
  for (const x of [-W / 2, W / 2]) for (const z of [-D / 2, D / 2]) bar(E, H, E, x, H / 2, z);
  for (const y of [E / 2, H - E / 2]) {
    for (const z of [-D / 2, D / 2]) bar(W, E, E, 0, y, z);
    for (const x of [-W / 2, W / 2]) bar(E, E, D, x, y, 0);
  }
  bar(W + 0.2, 0.06, D + 0.2, 0, 0, 0, dark); // feet plate
  // Z lead screws
  for (const x of [-0.95, 0.95]) bar(0.03, H - 0.2, 0.03, x, H / 2, -D / 2 + 0.25);

  // bed: carrier + PEI plate, moves in Z (world y)
  const bed = new Group();
  scene.add(bed);
  const plateTex = track(plateTexture());
  const plate = new Mesh(track(new BoxGeometry(2.2, 0.05, 2.2)), track(new MeshStandardMaterial({ map: plateTex, metalness: 0.3, roughness: 0.55 })));
  plate.position.y = -0.025;
  bed.add(plate);
  const carrier = new Mesh(track(new BoxGeometry(2.3, 0.08, 2.3)), dark);
  carrier.position.y = -0.09;
  bed.add(carrier);
  const arm = new Mesh(track(new BoxGeometry(2.0, 0.08, 0.22)), alu);
  arm.position.set(0, -0.12, -1.2);
  bed.add(arm);

  // gantry: Y rails on top, X beam moving in Y, head moving along X
  const gy = N + 0.42;
  for (const x of [-W / 2 + 0.08, W / 2 - 0.08]) bar(0.08, 0.08, D - 0.1, x, gy, 0);
  const beam = new Group();
  scene.add(beam);
  const beamBar = new Mesh(track(new BoxGeometry(W - 0.2, 0.09, 0.09)), alu);
  beamBar.position.y = gy;
  beam.add(beamBar);
  const head = new Group();
  beam.add(head);
  const toolhead = new Mesh(track(new BoxGeometry(0.34, 0.36, 0.3)), track(new MeshStandardMaterial({ color: 0x27272a, metalness: 0.3, roughness: 0.45 })));
  toolhead.position.y = gy - 0.08;
  head.add(toolhead);
  const fan = new Mesh(track(new CylinderGeometry(0.1, 0.1, 0.02, 24)), alu);
  fan.rotation.x = Math.PI / 2;
  fan.position.set(0, gy - 0.08, 0.16);
  head.add(fan);
  const block = new Mesh(track(new BoxGeometry(0.12, 0.08, 0.12)), track(new MeshStandardMaterial({ color: 0xb8b8c0, metalness: 0.9, roughness: 0.25 })));
  block.position.y = N + 0.13;
  head.add(block);
  const nozzle = new Mesh(track(new CylinderGeometry(0.04, 0.008, 0.08, 16)), track(new MeshStandardMaterial({ color: 0xd4a14a, metalness: 0.9, roughness: 0.25 })));
  nozzle.position.y = N + 0.045;
  head.add(nozzle);
  const glow = new PointLight(0xfff1d6, 0.0, 1.2, 2);
  glow.position.y = N + 0.02;
  head.add(glow);

  // the part: plain filament grey until the guide dot lights it, then accent
  const accent = new Color(opts.accent);
  const plain = new Color(0xb4b6bd);
  const hotOf = (c: Color) => c.clone().lerp(new Color(0xffffff), 0.55);
  const clip = [new Plane(new Vector3(0, -1, 0), N)];
  // flat shading: the extruded walls otherwise get smooth normals across the sharp tooth and
  // hole corners, which shade every flat face from dark to light like stray shadows.
  // Transparent only while the finished part fades out (see "swap"), so the two
  // passes never fight over draw order while it prints.
  const partFront = track(new MeshStandardMaterial({ color: plain.clone(), roughness: 0.6, metalness: 0.05, clippingPlanes: clip, side: FrontSide, flatShading: true }));
  const hot = hotOf(plain);
  const partBack = track(new MeshBasicMaterial({ color: hot.clone(), clippingPlanes: clip, side: BackSide }));
  // the freshly laid layer: a flat lid at the nozzle, so you never look down into the
  // part and see its bottom face (some of its triangles come out flipped and read as
  // dark or off-colour patches on the first layers)
  const capMat = track(new MeshBasicMaterial({ color: hot.clone(), side: DoubleSide }));
  const cap = new Mesh(new BufferGeometry(), capMat);
  cap.position.y = N - 0.0008;
  scene.add(cap);
  let lit = opts.lit ? 1 : 0; // 0 plain .. 1 accent, eased
  let litTo = lit;
  let flash = 0; // a soft glow as the dot arrives, fading out
  const paint = () => {
    partFront.color.copy(plain).lerp(accent, lit);
    partFront.emissive.copy(accent).multiplyScalar(0.45 * flash);
    const h = hotOf(partFront.color);
    partBack.color.copy(h);
    capMat.color.copy(h);
    (trail.material as LineBasicMaterial).color.copy(h);
  };

  // the line the nozzle is laying down on the current layer
  const TRAIL = 400;
  const trailGeo = track(new BufferGeometry());
  trailGeo.setAttribute("position", new BufferAttribute(new Float32Array(TRAIL * 3), 3));
  trailGeo.setDrawRange(0, 0);
  const trail = new Line(trailGeo, track(new LineBasicMaterial({ color: hot.clone() })));
  scene.add(trail);
  paint();
  const anchor = new Vector3();
  let lastTick = performance.now();

  const models = [spurGear(), honeycombMount(), bearingBlock()];
  let mi = 0;
  let part: Group | null = null;
  let path: Vector2[] = [];

  const load = () => {
    if (part) {
      scene.remove(part);
      part.children.forEach((c) => (c as Mesh).geometry.dispose());
    }
    const m = models[mi];
    const geo = new ExtrudeGeometry(m.shape, { depth: m.height, bevelEnabled: false, curveSegments: 20 });
    geo.rotateX(-Math.PI / 2);
    // a hair above the bed: a bottom face exactly on the plate's top fights it in the
    // depth buffer, and the dark plate shows through the first layers as streaks
    geo.translate(0, 0.003, 0);
    part = new Group();
    part.add(new Mesh(geo, partFront), new Mesh(geo, partBack));
    cap.geometry.dispose();
    cap.geometry = new ShapeGeometry(m.shape, 20);
    cap.geometry.rotateX(-Math.PI / 2);
    scene.add(part);
    // perimeter toolpath (shape x, y → world x, -z)
    path = m.shape.getSpacedPoints(TRAIL - 1).map((p) => new Vector2(p.x, -p.y));
  };
  load();

  // ---------- timeline ----------
  let phase: "print" | "hold" | "swap" = "print";
  let t0 = performance.now();
  let lastLayer = -1;
  const park = new Vector2(0.95, -0.95); // back right, out of the way
  const headAt = new Vector2(0, 0);
  const from = new Vector2(0, 0); // where the head was when the print finished

  const setHead = (x: number, z: number) => {
    headAt.set(x, z);
    beam.position.z = z;
    head.position.x = x;
  };

  const tick = (now: number) => {
    const m = models[mi];
    const tPrint = m.layers * LAYER_MS;
    let e = now - t0;
    if (opts.reduceMotion) {
      phase = "hold";
      e = 0;
    }
    let h = 0; // printed height
    if (phase === "print") {
      const lf = e / LAYER_MS;
      const layer = Math.min(m.layers - 1, Math.floor(lf));
      const f = lf - Math.floor(lf);
      h = ((layer + 1) / m.layers) * m.height;
      // perimeter of this layer
      const n = Math.max(2, Math.floor(f * path.length));
      const p = path[Math.min(n, path.length - 1)];
      setHead(p.x, p.y);
      const pos = trailGeo.attributes.position as BufferAttribute;
      for (let k = 0; k < n; k++) pos.setXYZ(k, path[k].x, N + 0.002, path[k].y);
      pos.needsUpdate = true;
      trailGeo.setDrawRange(0, n);
      glow.intensity = 0.3; // a warm hint at the nozzle; brighter it paints a moving hot spot on the part
      if (layer !== lastLayer) {
        lastLayer = layer;
        opts.onTick?.({ name: m.name, material: m.material, layer: layer + 1, layers: m.layers, done: false });
      }
      if (e >= tPrint) {
        phase = "hold";
        t0 = now;
        from.copy(headAt);
        opts.onTick?.({ name: m.name, material: m.material, layer: m.layers, layers: m.layers, done: true });
      }
    } else if (phase === "hold") {
      h = m.height;
      trailGeo.setDrawRange(0, 0);
      glow.intensity = 0;
      const k = Math.min(1, e / 900);
      const kk = k * k * (3 - 2 * k);
      setHead(from.x + (park.x - from.x) * kk, from.y + (park.y - from.y) * kk);
      if (!opts.reduceMotion && e >= HOLD_MS) {
        phase = "swap";
        t0 = now;
      }
    } else {
      // lift the part off and bring the bed back up
      const k = Math.min(1, e / SWAP_MS);
      const kk = k * k * (3 - 2 * k);
      h = m.height * (1 - kk);
      if (part) {
        part.position.y = N - m.height + 0.9 * kk; // rises away from the plate…
        partFront.transparent = partBack.transparent = true;
        partFront.opacity = partBack.opacity = 1 - kk;
      }
      if (k >= 1) {
        mi = (mi + 1) % models.length;
        partFront.opacity = partBack.opacity = 1;
        partFront.transparent = partBack.transparent = false;
        load();
        phase = "print";
        t0 = now;
        lastLayer = -1;
      }
    }
    bed.position.y = N - h;
    if (part && phase !== "swap") part.position.y = N - h;
    // the cut plane follows the nozzle; at rest show the whole part
    clip[0].constant = phase === "print" ? N : 99;
    cap.visible = phase === "print";

    // camera: slow sweep around the front, a touch of pointer parallax
    const a = opts.reduceMotion ? 0.2 : 0.2 + Math.sin(now / 9000) * 0.26 + px * 0.12;
    const r = 10.2;
    camera.position.set(Math.sin(a) * r, 4.2 + py * 0.5, Math.cos(a) * r);
    camera.lookAt(target);

    // the accent soaks in over ~0.9 s, with a glow that peaks and fades
    const dt = Math.min(0.05, (now - lastTick) / 1000);
    lastTick = now;
    if (lit !== litTo || flash > 0.001) {
      lit += (litTo - lit) * Math.min(1, dt * 3.2);
      if (Math.abs(litTo - lit) < 0.002) lit = litTo;
      flash *= Math.exp(-dt * 2.2);
      if (flash < 0.001) flash = 0;
      paint();
    }

    // where the part sits on screen: the middle of what is printed so far
    if (opts.onAnchor) {
      const shown = phase === "swap" ? m.height : Math.max(h, 0.12);
      anchor.set(0, N - shown / 2, 0).project(camera);
      opts.onAnchor((anchor.x + 1) / 2, (1 - anchor.y) / 2);
    }
    renderer.render(scene, camera);
  };

  // pointer parallax
  let px = 0, py = 0;
  const onMove = (ev: PointerEvent) => {
    const b = canvas.getBoundingClientRect();
    px = ((ev.clientX - b.left) / b.width - 0.5) * 2;
    py = ((ev.clientY - b.top) / b.height - 0.5) * 2;
  };
  canvas.addEventListener("pointermove", onMove);

  const resize = () => {
    const w = canvas.clientWidth, hh = canvas.clientHeight;
    if (!w || !hh) return;
    renderer.setSize(w, hh, false);
    camera.aspect = w / hh;
    // keep the whole printer in frame on narrow (tall) canvases
    camera.fov = camera.aspect < 1 ? 30 / Math.max(0.62, camera.aspect) : 30;
    camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();

  let raf = 0;
  let pausedAt = 0;
  const loop = (now: number) => {
    tick(now);
    raf = requestAnimationFrame(loop);
  };
  const setActive = (on: boolean) => {
    if (on && !raf) {
      if (pausedAt) t0 += performance.now() - pausedAt; // resume where it stopped
      pausedAt = 0;
      raf = requestAnimationFrame(loop);
    } else if (!on && raf) {
      cancelAnimationFrame(raf);
      raf = 0;
      pausedAt = performance.now();
    }
  };
  tick(performance.now());

  const setHighlight = (on: boolean) => {
    if (on && litTo === 0) flash = 1;
    litTo = on ? 1 : 0;
    if (!raf) tick(performance.now());
  };

  return {
    setActive,
    setHighlight,
    dispose: () => {
      setActive(false);
      ro.disconnect();
      canvas.removeEventListener("pointermove", onMove);
      if (part) part.children.forEach((c) => (c as Mesh).geometry.dispose());
      cap.geometry.dispose();
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
    },
  };
}
