/**
 * Hiệu ứng 3D của thiệp (chạy trong iframe): cánh hoa và cặp nhẫn cưới.
 * Build: `bun run build:three` → public/three/wedding-scene.js
 */
import {
  ACESFilmicToneMapping,
  AmbientLight,
  BufferAttribute,
  Color,
  DirectionalLight,
  DoubleSide,
  Group,
  InstancedMesh,
  LatheGeometry,
  Mesh,
  MeshLambertMaterial,
  MeshPhysicalMaterial,
  Object3D,
  OctahedronGeometry,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  SRGBColorSpace,
  Vector2,
  WebGLRenderer,
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

function token(name: string): Color {
  return new Color(getComputedStyle(document.documentElement).getPropertyValue(name).trim());
}

/** Trả về null nếu máy không có WebGL để thiệp dùng phương án dự phòng. */
function makeRenderer(canvas: HTMLCanvasElement, maxDpr: number): WebGLRenderer | null {
  try {
    const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
    return renderer;
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------- Cánh hoa
const COVER_COUNT = 18;
const CAMERA_Z = 10;

/** Cánh hoa: gốc nhọn, đầu tròn có khía nhẹ, lòng cánh cong. */
function petalGeometry(): PlaneGeometry {
  const geo = new PlaneGeometry(1, 1, 10, 18);
  const pos = geo.attributes.position as BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const u = pos.getX(i) * 2; // -1..1
    const v = pos.getY(i) + 0.5; // 0 gốc .. 1 đầu
    const half = 0.46 * Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(v, 1.35))), 0.62);
    const notch = -0.07 * Math.exp(-14 * u * u) * Math.pow(v, 6);
    pos.setXYZ(i, u * half, v - 0.5 + notch, 0.2 * u * u * half * 2 + 0.28 * (v - 0.5) * (v - 0.5));
  }
  geo.computeVertexNormals();
  return geo;
}

interface Petal {
  x: number; y: number; z: number;
  vx: number; vy: number; vz: number;
  rx: number; ry: number; rz: number;
  sx: number; sy: number; sz: number;
  scale: number; phase: number; fall: number; delay: number;
}

export interface PetalField {
  burst(): void;
  destroy(): void;
}

export function createPetals(canvas: HTMLCanvasElement): PetalField | null {
  const renderer = motionQuery.matches ? null : makeRenderer(canvas, 1.5);
  if (!renderer) return null;

  const scene = new Scene();
  const camera = new PerspectiveCamera(45, 1, 0.1, 40);
  camera.position.z = CAMERA_Z;
  scene.add(new AmbientLight(0xffffff, 2.5));
  const key = new DirectionalLight(0xffffff, 1.1);
  key.position.set(2, 5, 6);
  scene.add(key);

  const total = window.innerWidth < 640 ? 90 : 150;
  const geometry = petalGeometry();
  const material = new MeshLambertMaterial({ side: DoubleSide });
  const mesh = new InstancedMesh(geometry, material, total);
  mesh.frustumCulled = false;
  scene.add(mesh);

  const wine = token('--color-text-tertiary');
  // Các sắc hồng cùng tông đỏ rượu; pha thẳng với kem sẽ ra màu xám
  const { h } = wine.getHSL({ h: 0, s: 0, l: 0 }, SRGBColorSpace);
  const tones = [[0.56, 0.32], [0.5, 0.44], [0.56, 0.6], [0.62, 0.74]];
  const rnd = (a: number, b: number) => a + Math.random() * (b - a);
  const color = new Color();
  for (let i = 0; i < total; i++) {
    mesh.setColorAt(i, color.setHSL(h, tones[i % 4][0], tones[i % 4][1], SRGBColorSpace));
  }

  let halfH = 4;
  let halfW = 4;
  const halfAt = (half: number, z: number) => (half * (CAMERA_Z - z)) / CAMERA_Z;
  function resize() {
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    renderer!.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    halfH = Math.tan((camera.fov * Math.PI) / 360) * CAMERA_Z;
    halfW = halfH * camera.aspect;
  }
  resize();

  const petals: Petal[] = [];
  for (let i = 0; i < total; i++) {
    const z = rnd(-4, 2.5);
    petals.push({
      x: rnd(-1, 1) * halfAt(halfW, z), y: rnd(-1, 1.2) * halfAt(halfH, z), z,
      vx: 0, vy: 0, vz: 0,
      rx: rnd(0, 6.3), ry: rnd(0, 6.3), rz: rnd(0, 6.3),
      sx: rnd(-0.9, 0.9), sy: rnd(-0.7, 0.7), sz: rnd(-0.5, 0.5),
      scale: rnd(0.24, 0.46), phase: rnd(0, 6.3), fall: rnd(0.3, 0.6), delay: 0,
    });
  }

  let mode: 'cover' | 'burst' = 'cover';
  let frame = 0;
  let last = 0;
  let time = 0;
  let burstTime = 0;
  let burstStart = 0;
  let dead = false;
  const dummy = new Object3D();

  function tick(now: number) {
    if (dead) return;
    frame = requestAnimationFrame(tick);
    const dt = Math.min((now - last) / 1000 || 0, 0.05);
    last = now;
    time += dt;
    if (mode === 'burst') burstTime += dt;
    if (mode === 'burst' && now - burstStart > 9000) return destroy(); // máy yếu: dừng theo giờ thật

    const count = mode === 'cover' ? COVER_COUNT : total;
    let alive = 0;
    for (let i = 0; i < count; i++) {
      const p = petals[i];
      const bottom = -halfAt(halfH, p.z) - 0.6;
      let shown = p.scale;
      if (mode === 'burst') {
        if (burstTime < p.delay) {
          shown = 0;
          alive++;
        } else {
          const drag = Math.exp(-2.1 * dt);
          p.vx *= drag;
          p.vz *= drag;
          p.vy = p.vy * drag - 3.6 * dt; // vận tốc rơi ổn định khoảng 1,7/s
          if (p.y > bottom) alive++;
          shown *= Math.min(1, (burstTime - p.delay) * 5);
        }
      } else {
        p.vy = -p.fall;
        if (p.y < bottom) {
          p.y = halfAt(halfH, p.z) + 0.6;
          p.x = rnd(-1, 1) * halfAt(halfW, p.z);
        }
      }
      if (shown > 0) {
        p.x += (p.vx + Math.sin(time * 0.9 + p.phase) * 0.35) * dt;
        p.y += p.vy * dt;
        p.z += p.vz * dt;
        p.rx += p.sx * dt;
        p.ry += p.sy * dt;
        p.rz += p.sz * dt;
      }
      dummy.position.set(p.x, p.y, p.z);
      dummy.rotation.set(p.rx, p.ry, p.rz);
      dummy.scale.setScalar(Math.max(shown, 0.0001));
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.count = count;
    mesh.instanceMatrix.needsUpdate = true;
    renderer!.render(scene, camera);
    if (mode === 'burst' && (alive === 0)) destroy();
  }

  function destroy() {
    if (dead) return;
    dead = true;
    cancelAnimationFrame(frame);
    window.removeEventListener('resize', resize);
    motionQuery.removeEventListener('change', onMotion);
    canvas.removeEventListener('webglcontextlost', destroy);
    mesh.dispose();
    geometry.dispose();
    material.dispose();
    renderer!.dispose();
    renderer!.forceContextLoss();
    canvas.remove();
  }
  function onMotion() {
    if (motionQuery.matches) destroy();
  }

  window.addEventListener('resize', resize);
  motionQuery.addEventListener('change', onMotion);
  canvas.addEventListener('webglcontextlost', destroy);
  frame = requestAnimationFrame((t) => {
    last = t;
    tick(t);
  });

  return {
    /** Cánh hoa bung ra từ phong bì rồi rơi xuống; tự dọn khi xong. */
    burst() {
      if (dead || mode === 'burst') return;
      canvas.classList.add('is-burst');
      document.body.appendChild(canvas);
      resize();
      mode = 'burst';
      burstStart = performance.now();
      petals.forEach((p, i) => {
        if (i < COVER_COUNT) return; // cánh đang rơi trên bìa rơi tiếp
        const angle = rnd(0, Math.PI * 2);
        const speed = rnd(1.5, 6);
        p.x = rnd(-0.6, 0.6);
        p.y = rnd(-0.4, 0.4);
        p.z = rnd(-1, 1);
        p.vx = Math.cos(angle) * speed * Math.min(1, 0.45 + halfW / 8);
        p.vy = Math.sin(angle) * speed + rnd(3, 8);
        p.vz = rnd(-3, 5);
        p.sx *= 2.4;
        p.sy *= 2.4;
        p.delay = i % 3 === 0 ? rnd(0.2, 0.8) : rnd(0, 0.15);
      });
    },
    destroy,
  };
}

// ---------------------------------------------------------------- Nhẫn cưới
/** Nhẫn mặt ngoài cong nhẹ, lòng phẳng — giống nhẫn thật hơn hình xuyến. */
function bandGeometry(radius: number, width: number, thick: number): LatheGeometry {
  const profile: Vector2[] = [];
  const steps = 48;
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const sq = (n: number) => Math.sign(n) * Math.pow(Math.abs(n), 0.62); // bầu dục bo góc
    profile.push(new Vector2(radius + (sq(Math.cos(a)) * thick) / 2, (sq(Math.sin(a)) * width) / 2));
  }
  return new LatheGeometry(profile, 128);
}

export function mountRings(host: HTMLElement): (() => void) | null {
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  const renderer = makeRenderer(canvas, 2);
  if (!renderer) return null;
  host.appendChild(canvas);
  host.hidden = false;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  const scene = new Scene();
  const camera = new PerspectiveCamera(30, 1, 0.1, 30);
  camera.position.z = 6.4;

  const pmrem = new PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const env = pmrem.fromScene(room, 0.03);
  scene.environment = env.texture;
  room.dispose();
  pmrem.dispose();
  const key = new DirectionalLight(0xfff1dc, 2.2);
  key.position.set(3, 4, 5);
  scene.add(key);

  const gold = new MeshPhysicalMaterial({ color: 0xe5b878, metalness: 1, roughness: 0.16, clearcoat: 0.5, clearcoatRoughness: 0.1 });
  const diamond = new MeshPhysicalMaterial({ color: 0xffffff, metalness: 0.15, roughness: 0.02, clearcoat: 1, flatShading: true, envMapIntensity: 2.2 });
  const bandA = bandGeometry(0.98, 0.26, 0.13);
  const bandB = bandGeometry(0.88, 0.2, 0.12);
  const gemGeo = new OctahedronGeometry(0.19, 1);

  const rings = new Group();
  // Hai nhẫn lồng nhau: tâm cách nhau nhỏ hơn bán kính, mặt phẳng gần vuông góc
  const groom = new Mesh(bandA, gold);
  groom.position.x = -0.5;
  groom.rotation.set(Math.PI / 2 - 0.25, 0, 0.5);
  const bride = new Group();
  bride.add(new Mesh(bandB, gold));
  const gem = new Mesh(gemGeo, diamond);
  gem.position.set(0, 0, -1.08);
  gem.scale.set(1, 1, 0.8);
  bride.add(gem);
  bride.position.x = 0.5;
  bride.rotation.set(Math.PI / 2 + 0.2, 0, -0.75);
  rings.add(groom, bride);
  scene.add(rings);

  let visible = false;
  let frame = 0;
  let last = 0;
  let time = 0;
  let dead = false;
  let spin = 0;
  let tiltX = 0;
  let tiltY = 0;

  function draw() {
    rings.rotation.set(0.12 + tiltY * 0.25, Math.sin(time * 0.45) * 0.55 + spin + tiltX * 0.35, 0);
    rings.position.y = Math.sin(time * 0.9) * 0.05;
    renderer!.render(scene, camera);
  }
  function tick(now: number) {
    const dt = Math.min((now - last) / 1000 || 0, 0.05);
    last = now;
    time += dt;
    // Nhẫn xoay nhẹ theo vị trí cuộn
    const rect = host.getBoundingClientRect();
    const target = ((rect.top + rect.height / 2) / window.innerHeight - 0.5) * -1.1;
    spin += (target - spin) * Math.min(1, dt * 5);
    tiltX += (pointerX - tiltX) * Math.min(1, dt * 4);
    tiltY += (pointerY - tiltY) * Math.min(1, dt * 4);
    draw();
    frame = requestAnimationFrame(tick);
  }
  /** Chỉ chạy khi đang thấy; giảm chuyển động thì giữ một khung tĩnh. */
  function update() {
    cancelAnimationFrame(frame);
    if (dead || !visible) return;
    if (motionQuery.matches) {
      time = spin = tiltX = tiltY = 0;
      draw();
    } else {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }
  let pointerX = 0;
  let pointerY = 0;
  function onPointer(e: PointerEvent) {
    pointerX = (e.clientX / window.innerWidth) * 2 - 1;
    pointerY = (e.clientY / window.innerHeight) * 2 - 1;
  }
  function resize() {
    const w = host.clientWidth;
    const h = host.clientHeight;
    if (!w || !h) return;
    renderer!.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    draw();
  }

  const io = new IntersectionObserver((entries) => {
    visible = entries[entries.length - 1].isIntersecting;
    update();
  }, { rootMargin: '80px' });
  const ro = new ResizeObserver(resize);
  function destroy() {
    if (dead) return;
    dead = true;
    cancelAnimationFrame(frame);
    io.disconnect();
    ro.disconnect();
    motionQuery.removeEventListener('change', update);
    window.removeEventListener('pointermove', onPointer);
    canvas.removeEventListener('webglcontextlost', destroy);
    [bandA, bandB, gemGeo, gold, diamond, env].forEach((item) => item.dispose());
    renderer!.dispose();
    canvas.remove();
    host.hidden = true;
  }
  motionQuery.addEventListener('change', update);
  window.addEventListener('pointermove', onPointer, { passive: true });
  canvas.addEventListener('webglcontextlost', destroy);
  resize();
  io.observe(host);
  ro.observe(host);
  return destroy;
}

export { mountSeal, mountDate, mountLanterns, mountGift, mountSilk, mountAlbum, mountFireworks } from './songHyScenes';
export { mountNear } from './stage';
export { mountCatDoor } from './catScenes';
