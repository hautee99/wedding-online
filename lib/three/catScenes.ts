/** Cửa Song Hỷ do hai chú mèo cưới mở. Ảnh là HTML, 3D chỉ vẽ quanh ảnh. */
import {
  BoxGeometry, CanvasTexture, CatmullRomCurve3, ConeGeometry, CylinderGeometry,
  DirectionalLight, DoubleSide, ExtrudeGeometry, Group, HemisphereLight, Mesh, MeshBasicMaterial, MeshStandardMaterial,
  PlaneGeometry, Scene, Shape, SphereGeometry, SRGBColorSpace, TorusGeometry, TubeGeometry, Vector3,
} from 'three';
import type { BufferGeometry, Material } from 'three';
import { createStage } from './stage';
import { SONG_HY_SHIFTS, shiftHex, shiftNum } from '../templates/tone';

const PX = 0.01; // 1 đơn vị 3D = 100px tại mặt phẳng z = 0
const GOLD = 0xe0b066;
const RED = 0xb3262b;
/** Tông màu thiệp (data-tone trên thẻ html): màu đỏ vẽ trong cảnh 3D xoay theo cùng tông với CSS. */
const toneShift = () => SONG_HY_SHIFTS[document.documentElement.dataset.tone || ''];
const tc = (hex: string) => shiftHex(hex, toneShift());
const tn = (n: number) => shiftNum(n, toneShift());
const PINK = 0xf09a94;
const FUR = { bride: 0xfff3e2, groom: 0xf0a864 } as const;
type Role = keyof typeof FUR;

const clay = (color: number | string, rough = 0.8) => new MeshStandardMaterial({ color, roughness: rough });
const ease = (x: number) => x * x * (3 - 2 * x);
const span = (t: number, a: number, b: number) => ease(Math.min(1, Math.max(0, (t - a) / (b - a))));

function put(parent: Group, geo: BufferGeometry, mat: Material, x = 0, y = 0, z = 0, sx = 1, sy = sx, sz = sx) {
  const m = new Mesh(geo, mat);
  m.position.set(x, y, z);
  m.scale.set(sx, sy, sz);
  parent.add(m);
  return m;
}
const ball = new SphereGeometry(1, 32, 24);

function light(scene: Scene) {
  scene.add(new HemisphereLight(0xfffaf0, tn(0xb05a50), 2.1));
  const sun = new DirectionalLight(0xfff2dc, 1.7);
  sun.position.set(-2, 4, 6);
  scene.add(sun);
}

// ------------------------------------------------------------------ Đầu mèo
interface Head { group: Group; ears: Group[]; eyes: Group[] }

/** Đầu mèo bán kính 1. */
function makeHead(role: Role): Head {
  const group = new Group();
  const fur = clay(FUR[role]);
  const dark = clay(0x2a2420, 0.25);
  const pink = clay(PINK);
  put(group, ball, fur, 0, 0, 0, 1.12, 0.92, 0.88);
  const ears = [-1, 1].map((side) => {
    const ear = new Group();
    ear.position.set(side * 0.62, 0.62, 0);
    ear.rotation.z = -side * 0.42;
    put(ear, new ConeGeometry(0.42, 0.72, 24), fur, 0, 0.22, 0, 1, 1, 0.55);
    put(ear, new ConeGeometry(0.25, 0.46, 24), pink, 0, 0.17, 0.14, 1, 1, 0.5);
    group.add(ear);
    return ear;
  });
  const eyes = [-1, 1].map((side) => {
    const eye = new Group();
    eye.position.set(side * 0.42, 0.04, 0.78);
    put(eye, ball, dark, 0, 0, 0, 0.14, 0.175, 0.08);
    put(eye, ball, new MeshBasicMaterial({ color: 0xffffff }), 0.045, 0.065, 0.07, 0.048, 0.055, 0.02);
    group.add(eye);
    put(group, ball, new MeshBasicMaterial({ color: PINK, transparent: true, opacity: 0.75 }), side * 0.68, -0.22, 0.64, 0.17, 0.1, 0.06).rotation.y = side * 0.6;
    // Miệng chữ ω
    const lip = put(group, new TorusGeometry(0.1, 0.026, 8, 16, Math.PI), dark, side * 0.1, -0.22, 0.85);
    lip.rotation.z = Math.PI;
    for (const k of [0, 1]) {
      const w = put(group, new CylinderGeometry(0.014, 0.014, 0.5, 6), dark, side * 0.98, -0.14 - k * 0.16, 0.6);
      w.rotation.z = Math.PI / 2 + side * (k ? 0.2 : -0.06);
    }
    return eye;
  });
  put(group, ball, pink, 0, -0.14, 0.87, 0.085, 0.06, 0.05);
  if (role === 'groom') {
    // Vằn trên trán
    for (const x of [-0.16, 0, 0.16]) put(group, ball, clay(0xc97a3a), x, 0.62 - Math.abs(x) * 0.35, 0.6, 0.045, 0.17, 0.08).rotation.x = -0.75;
  } else {
    // Hoa cài tai
    const flower = new Group();
    flower.position.set(0.6, 0.6, 0.5);
    for (let i = 0; i < 5; i++) put(flower, ball, clay(tn(RED)), Math.cos(i * 1.257) * 0.12, Math.sin(i * 1.257) * 0.12, 0, 0.11, 0.11, 0.07);
    put(flower, ball, clay(GOLD, 0.4), 0, 0, 0.06, 0.075);
    group.add(flower);
  }
  return { group, ears, eyes };
}

function animateHead(head: Head, t: number, seed: number, excite: number) {
  const blink = Math.sin(t * 0.9 + seed * 2.1) > 0.985 || excite > 0.75 ? 0.12 : 1;
  for (const e of head.eyes) e.scale.y += (blink - e.scale.y) * 0.4;
  head.ears.forEach((ear, i) => {
    const side = i ? 1 : -1;
    const idle = Math.max(0, Math.sin(t * 1.1 + seed * 1.7 + i)) ** 30 * Math.sin(t * 30) * 0.12;
    ear.rotation.z = -side * 0.42 + idle + Math.sin(t * 26 + i) * 0.22 * excite;
  });
}

// ------------------------------------------------------------ D1. Mèo mở cửa
interface Cat { group: Group; body: Group; head: Head; arm: Group; tail: Group; side: number }

/** Chú mèo ngồi, cao khoảng 1 đơn vị, chân ở y = 0. */
function makeCat(role: Role, side: number): Cat {
  const group = new Group();
  const body = new Group();
  group.add(body);
  const fur = clay(FUR[role]);
  const cream = clay(0xfff8ec);
  put(body, ball, fur, 0, 0.27, 0, 0.27, 0.29, 0.24);
  put(body, ball, cream, 0, 0.25, 0.09, 0.18, 0.2, 0.17);
  for (const s of [-1, 1]) put(body, ball, role === 'bride' ? fur : cream, s * 0.15, 0.05, 0.18, 0.095, 0.06, 0.12);
  const head = makeHead(role);
  head.group.scale.setScalar(0.34);
  head.group.position.set(0, 0.72, 0.06);
  body.add(head.group);
  const arm = new Group();
  arm.position.set(side * 0.2, 0.4, 0.08);
  put(arm, ball, fur, side * 0.1, 0, 0, 0.14, 0.07, 0.07);
  put(arm, ball, role === 'bride' ? fur : cream, side * 0.2, 0, 0, 0.078);
  body.add(arm);
  put(body, ball, fur, -side * 0.15, 0.24, 0.17, 0.07, 0.14, 0.07).rotation.z = -side * 0.25;
  const tail = new Group();
  tail.position.set(side * 0.16, 0.1, -0.16);
  const curve = new CatmullRomCurve3([
    new Vector3(0, 0, 0), new Vector3(side * 0.18, 0, 0), new Vector3(side * 0.27, 0.16, 0), new Vector3(side * 0.2, 0.34, 0),
  ]);
  put(tail, new TubeGeometry(curve, 24, 0.05, 12), fur);
  put(tail, ball, fur, side * 0.2, 0.34, 0, 0.052);
  body.add(tail);
  if (role === 'groom') {
    const bow = clay(tn(RED));
    for (const s of [-1, 1]) {
      const wing = put(body, new ConeGeometry(0.09, 0.15, 18), bow, s * 0.085, 0.45, 0.25, 1, 1, 0.5);
      wing.rotation.z = (s * Math.PI) / 2;
    }
    put(body, ball, bow, 0, 0.45, 0.27, 0.045);
  } else {
    // Khăn voan phủ sau đầu
    const veil = put(body, new SphereGeometry(1, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.62),
      new MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.5, side: DoubleSide, depthWrite: false, roughness: 1 }),
      0, 0.66, -0.12, 0.46, 0.5, 0.34);
    veil.rotation.x = -0.45;
    for (let i = -2; i <= 2; i++) put(body, ball, clay(i % 2 ? 0xfff8ec : tn(RED)), i * 0.1, 1.02 - Math.abs(i) * 0.035, 0.14, 0.048);
    for (let i = -2; i <= 2; i++) put(body, ball, clay(0xfff1dc, 0.4), i * 0.065, 0.44 - (2 - Math.abs(i)) * 0.018, 0.22, 0.028);
  }
  return { group, body, head, arm, tail, side };
}

export interface CatDoor { wave(): void; destroy(): void }

/** Cửa Song Hỷ 3D: mái ngói, cột, biển 囍, hai cánh cửa tự mở. `cats: false` thì không có hai chú mèo và tim bay. */
export function mountCatDoor(host: HTMLElement, opts: { cats?: boolean } = {}): CatDoor | null {
  const withCats = opts.cats !== false;
  const frame = host.querySelector<HTMLElement>('.doors-frame');
  if (!frame) return null;
  const box = document.createElement('div');
  box.className = 'door3d';
  box.setAttribute('aria-hidden', 'true');
  host.appendChild(box);

  let clock = host.dataset.opened ? 99 : 0;
  let running = clock > 0;
  let stamp = performance.now();
  let excite = 0;
  let scrollOpen = 0;
  let fw = 2.25; // khung ảnh, đơn vị 3D
  let fh = 3;
  const leaves: Group[] = [];
  const cats: Cat[] = [];
  const hearts: { mesh: Mesh; v: Vector3; life: number }[] = [];
  const minis: Group[] = [];
  let built = false;
  const house = new Group();

  function layout(w: number, h: number) {
    const cam = stage!.camera;
    cam.position.z = (h * PX) / 2 / Math.tan(((cam.fov / 2) * Math.PI) / 180);
    cam.updateProjectionMatrix();
    fw = frame!.offsetWidth * PX;
    fh = frame!.offsetHeight * PX;
    house.position.set((frame!.offsetLeft + frame!.offsetWidth / 2 - w / 2) * PX, (h / 2 - frame!.offsetTop - frame!.offsetHeight / 2) * PX, 0);
    if (built) house.scale.set(1, 1, 1);
  }
  const burst = () => {
    if (!cats.length) return;
    excite = 1;
    hearts.forEach((h, i) => {
      const cat = cats[i % 2];
      h.life = -i * 0.07;
      h.mesh.position.set(cat.group.position.x + (Math.random() - 0.5) * 0.4, cat.group.position.y + 0.75, 1.5);
      h.v.set((Math.random() - 0.5) * 0.5, 0.7 + Math.random() * 0.4, 0);
    });
  };
  const stage = createStage(box, {
    fov: 26,
    z: 10,
    maxDpr: 1.75,
    onResize(w, h) {
      if (!built) return;
      const before = fw;
      layout(w, h);
      if (Math.abs(before - fw) > 0.01) build();
    },
    tick(dt, t) {
      // Theo giờ thật, để máy yếu rớt khung thì cửa vẫn mở đúng nhịp
      const now = performance.now();
      const real = Math.min(0.25, (now - stamp) / 1000);
      stamp = now;
      if (running) {
        const was = clock;
        clock += real;
        if (was < 4.7 && clock >= 4.7) burst();
      }
      excite = Math.max(0, excite - dt * 0.55);
      const k = clock;
      let open: number;
      if (withCats) {
        // Hé cửa, ngó một chút, rồi đẩy hẳn ra
        open = 0.5 * span(k, 0.3, 1.3) + 1.45 * span(k, 2.2, 4);
      } else {
        // Không mèo: cửa mở theo cuộn, vừa ló vào màn hình là bắt đầu mở, tới 35% trên là mở hẳn
        const r = frame!.getBoundingClientRect();
        const vh = window.innerHeight || 1;
        const p = Math.min(1, Math.max(0, (vh - r.top) / (vh * 0.65)));
        const want = 1.95 * (p * p * (3 - 2 * p));
        scrollOpen += (want - scrollOpen) * Math.min(1, dt * 7);
        open = scrollOpen;
      }
      leaves.forEach((leaf, i) => {
        const s = i ? 1 : -1;
        leaf.rotation.y = s * open;
        if (withCats && !running) leaf.rotation.y += s * Math.max(0, Math.sin(t * 1.5)) ** 20 * 0.03;
      });
      const ground = -fh / 2;
      const out = span(k, 2.8, 4.2);
      const down = span(k, 3.8, 4.7);
      cats.forEach((cat, i) => {
        const s = cat.side;
        const inside = fw * 0.17;
        const outside = fw * 0.5 + 0.02;
        const hop = Math.sin(Math.PI * down) * 0.3 + Math.abs(Math.sin(k * 7)) * 0.05 * span(k, 2.4, 2.6) * (1 - down);
        cat.group.position.set(s * (inside + (outside - inside) * down), ground + hop - 0.11 * down, -0.55 + 1.55 * out);
        const peek = span(k, 0.9, 1.5) * (1 - span(k, 2, 2.4));
        cat.group.rotation.z = -s * -0.18 * peek;
        cat.body.scale.set(1, 1 + Math.sin(t * 2.2 + i) * 0.012 - Math.sin(Math.PI * span(k, 4.7, 5.1)) * 0.12, 1);
        cat.group.rotation.y = -s * 0.22 * down;
        cat.head.group.rotation.z = Math.sin(t * 1.1 + i * 2) * 0.08 + s * 0.14 * peek;
        cat.head.group.rotation.y = -s * 0.12 * down + Math.sin(t * 0.6 + i) * 0.14;
        cat.tail.rotation.z = Math.sin(t * 2 + i) * 0.15;
        cat.arm.rotation.z = s * (-0.9 * (1 - excite) + excite * (0.85 + Math.sin(t * 13) * 0.4));
        if (k > 2 && k < 4) cat.arm.rotation.z = s * 0.35;
        animateHead(cat.head, t, i * 3 + 1, excite * 0.7);
      });
      minis.forEach((m, i) => (m.rotation.z = Math.sin(t * 1.3 + i * 2) * 0.1));
      for (const h of hearts) {
        h.life += dt;
        const on = h.life > 0 && h.life < 1.8;
        h.mesh.visible = on;
        if (!on) continue;
        h.mesh.position.addScaledVector(h.v, dt);
        h.mesh.rotation.y = Math.sin(h.life * 4) * 0.5;
        h.mesh.scale.setScalar(0.13 * Math.min(1, h.life * 5) * Math.min(1, (1.8 - h.life) * 2.5));
      }
    },
    onDestroy() {
      io.disconnect();
      host.classList.remove('has-door3d');
      box.remove();
    },
  });
  const io = new IntersectionObserver((entries) => {
    if (!entries.some((e) => e.isIntersecting)) return;
    io.disconnect();
    running = true;
    host.dataset.opened = '1';
  }, { threshold: 0.55 });
  if (!stage) {
    box.remove();
    return null;
  }
  light(stage.scene);
  stage.scene.add(house);

  function build() {
    // Đổi cỡ màn hình thì dựng lại theo khung mới
    house.traverse((o) => {
      const m = o as Mesh;
      if (m.geometry && m.geometry !== ball) m.geometry.dispose();
      for (const mat of ([] as (Material & { map?: CanvasTexture | null })[]).concat(m.material ?? [])) {
        mat.map?.dispose();
        mat.dispose();
      }
    });
    house.clear();
    leaves.length = cats.length = hearts.length = minis.length = 0;
    const red = clay(tn(0xa3222a), 0.6);
    const wood = clay(tn(0x7d1822), 0.65);
    const gold = clay(GOLD, 0.35);
    const tile = clay(tn(0x4a2a30), 0.7);
    const half = fw / 2;
    // Cột, xà, bậc thềm
    for (const s of [-1, 1]) {
      put(house, new CylinderGeometry(0.075, 0.075, fh + 0.16, 20), wood, s * (half + 0.06), 0.02, 0);
      put(house, new CylinderGeometry(0.11, 0.12, 0.12, 20), gold, s * (half + 0.06), -fh / 2, 0);
      put(house, new CylinderGeometry(0.1, 0.1, 0.06, 20), gold, s * (half + 0.06), fh / 2 - 0.02, 0);
    }
    put(house, new BoxGeometry(fw + 0.36, 0.2, 0.18), wood, 0, fh / 2 + 0.1, 0);
    put(house, new BoxGeometry(fw + 0.4, 0.035, 0.2), gold, 0, fh / 2 + 0.005, 0);
    put(house, new BoxGeometry(fw + 0.5, 0.1, 0.6), clay(0xd9b596), 0, -fh / 2 - 0.06, 0.1);
    put(house, new BoxGeometry(fw + 0.95, 0.12, 1.3), clay(0xc79d80), 0, -fh / 2 - 0.17, 0.75);
    // Mái ngói cong
    const r = half + 0.38;
    const roof = new Shape();
    roof.moveTo(-r, 0.2);
    roof.quadraticCurveTo(-r * 0.8, 0, -r * 0.45, 0);
    roof.lineTo(r * 0.45, 0);
    roof.quadraticCurveTo(r * 0.8, 0, r, 0.2);
    roof.quadraticCurveTo(r * 0.62, 0.22, r * 0.5, 0.62);
    roof.lineTo(-r * 0.5, 0.62);
    roof.quadraticCurveTo(-r * 0.62, 0.22, -r, 0.2);
    const roofY = fh / 2 + 0.2;
    put(house, new ExtrudeGeometry(roof, { depth: 0.36, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 3, curveSegments: 20 }), tile, 0, roofY, -0.1);
    put(house, new CylinderGeometry(0.06, 0.06, r * 1.04, 16), gold, 0, roofY + 0.65, 0.1).rotation.z = Math.PI / 2;
    for (const s of [-1, 1]) {
      put(house, ball, gold, s * r * 0.54, roofY + 0.68, 0.1, 0.09);
      put(house, ball, gold, s * r, roofY + 0.22, 0.1, 0.06);
    }
    // Đầu ngói tròn chạy theo mép mái, sống ngói chạy lên nóc
    for (let i = -6; i <= 6; i++) {
      const u = i / 6.5;
      const y = Math.max(0, Math.abs(u) - 0.45) ** 2 * 0.62 + 0.03;
      put(house, ball, gold, u * r, roofY + y, 0.3, 0.045, 0.045, 0.03);
      const a = new Vector3(u * r, roofY + y + 0.04, 0.29);
      const b = new Vector3(u * r * 0.5, roofY + 0.6, 0.29);
      const mid = a.clone().add(b).multiplyScalar(0.5);
      mid.y -= Math.abs(u) * 0.07;
      put(house, new TubeGeometry(new CatmullRomCurve3([a, mid, b]), 10, 0.022, 8), clay(tn(0x6b4046), 0.7));
    }
    // Biển 囍
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const x = c.getContext('2d')!;
    x.fillStyle = tc('#8f1c26');
    x.fillRect(0, 0, 128, 128);
    x.fillStyle = '#ffdc96';
    x.font = '700 92px "Be Vietnam Pro", "Songti SC", "Noto Serif CJK SC", serif';
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.fillText('囍', 64, 68);
    const sign = new CanvasTexture(c);
    sign.colorSpace = SRGBColorSpace;
    put(house, new CylinderGeometry(0.31, 0.31, 0.05, 40), gold, 0, roofY + 0.16, 0.34).rotation.x = Math.PI / 2;
    const face = new Mesh(new CylinderGeometry(0.27, 0.27, 0.06, 40), [gold, new MeshBasicMaterial({ map: sign }), gold]);
    face.position.set(0, roofY + 0.16, 0.35);
    face.rotation.set(Math.PI / 2, Math.PI / 2, 0);
    house.add(face);
    // Đèn lồng con ở hai góc mái
    for (const s of [-1, 1]) {
      const m = new Group();
      m.position.set(s * (r - 0.06), roofY + 0.18, 0.15);
      put(m, new CylinderGeometry(0.008, 0.008, 0.26, 6), gold, 0, -0.13, 0);
      put(m, ball, new MeshStandardMaterial({ color: tn(0xd8342f), emissive: tn(0xff5a2a), emissiveIntensity: 0.45 }), 0, -0.38, 0, 0.14, 0.125, 0.13);
      for (const y of [-0.26, -0.5]) put(m, new CylinderGeometry(0.06, 0.06, 0.03, 16), gold, 0, y, 0);
      put(m, new CylinderGeometry(0.012, 0.03, 0.16, 10), gold, 0, -0.6, 0);
      house.add(m);
      minis.push(m);
    }
    // Hai cánh cửa
    for (const s of [-1, 1]) {
      const leaf = new Group();
      leaf.position.set(s * half, 0, 0.1);
      const cx = -s * half * 0.5;
      put(leaf, new BoxGeometry(half, fh, 0.07), red, cx, 0, 0);
      for (const z of [0.036, -0.036]) {
        for (const [px, py, w, h] of [[0, fh * 0.46, half * 0.86, 0.02], [0, -fh * 0.46, half * 0.86, 0.02], [half * 0.42, 0, 0.02, fh * 0.92], [-half * 0.42, 0, 0.02, fh * 0.92]]) {
          put(leaf, new BoxGeometry(w, h, 0.014), gold, cx + px, py, z);
        }
        // Đinh cửa vàng
        for (let row = 0; row < 5; row++) {
          if (row === 2) continue;
          for (let col = -1; col <= 1; col++) put(leaf, ball, gold, cx + col * half * 0.25, (row - 2) * fh * 0.17 + (row > 2 ? fh * 0.05 : -fh * 0.05), z, 0.032, 0.032, 0.026);
        }
      }
      // Vòng nắm cửa
      put(leaf, ball, gold, -s * (half * 0.82), 0, 0.05, 0.055, 0.055, 0.04);
      put(leaf, new TorusGeometry(0.075, 0.014, 10, 28), gold, -s * (half * 0.82), -0.08, 0.07);
      const hc = document.createElement('canvas');
      hc.width = hc.height = 128;
      const hx = hc.getContext('2d')!;
      hx.fillStyle = '#ffdc96';
      hx.font = '700 104px "Be Vietnam Pro", "Songti SC", "Noto Serif CJK SC", serif';
      hx.textAlign = 'center';
      hx.textBaseline = 'middle';
      hx.fillText('喜', 64, 68);
      const ht = new CanvasTexture(hc);
      ht.colorSpace = SRGBColorSpace;
      put(leaf, new PlaneGeometry(half * 0.5, half * 0.5), new MeshBasicMaterial({ map: ht, transparent: true }), cx, 0, 0.045);
      house.add(leaf);
      leaves.push(leaf);
    }
    const scale = Math.min(1, fw / 2.25) * 0.95;
    if (withCats) ([['groom', -1], ['bride', 1]] as const).forEach(([role, s]) => {
      const cat = makeCat(role, s);
      cat.group.scale.setScalar(scale);
      house.add(cat.group);
      cats.push(cat);
    });
    const hs = new Shape();
    hs.moveTo(0, -0.9);
    hs.bezierCurveTo(-1.5, 0.1, -0.9, 1.1, 0, 0.4);
    hs.bezierCurveTo(0.9, 1.1, 1.5, 0.1, 0, -0.9);
    for (let i = 0; i < (withCats ? 10 : 0); i++) {
      const mesh = put(house, new ExtrudeGeometry(hs, { depth: 0.3, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.12, bevelSegments: 4 }), clay(i % 3 ? 0xf2707a : 0xffd9c8, 0.5));
      mesh.visible = false;
      hearts.push({ mesh, v: new Vector3(), life: 99 });
    }
    built = true;
  }
  host.classList.add('has-door3d');
  layout(box.clientWidth, box.clientHeight);
  build();
  if (withCats && !running) io.observe(frame);
  return { wave: () => clock > 4.7 && burst(), destroy: stage.destroy };
}
