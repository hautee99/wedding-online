import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

/**
 * Cảnh 3D cho "cơn mưa tim": tấm thiệp giấy có độ dày xoay trong không gian, tim bóng như kẹo bay toả ra.
 * Camera đặt sao cho 1 đơn vị thế giới = 1px CSS ở z = 0, nên vị trí lấy thẳng từ getBoundingClientRect.
 */

export type StormState = {
  /** Tâm và kích thước thiệp theo px màn hình */
  x: number;
  y: number;
  w: number;
  h: number;
  ry: number;
  rz: number;
  q: number;
  /** Ảnh mặt trước lúc đầu (màn hình điện thoại) và ảnh bìa mẫu hiện dần lên */
  from: string;
  to: string;
  toOpacity: number;
  /** Ảnh cưới trong thiệp, bay ra như những tấm polaroid kỷ niệm. Không có thì chỉ có tim. */
  photos?: string[];
};

const IMG_ASPECT = 750 / 1624;
const N = 22;
/** Số tấm ảnh polaroid tối đa */
const P = 6;
/** Khung polaroid: rộng 1, cao 1.2; ảnh 0.88 × 0.92 chừa lề dưới dày như ảnh in lấy liền */
const PH_W = 0.88;
const PH_H = 0.92;
/** Một màu hồng đào cho mọi trái tim */
const HEART = '#ff6f8f';

const rand = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

function heartGeometry() {
  const s = new THREE.Shape();
  // Tim tròn trịa kiểu dễ thương: hai thuỳ to, đáy bo tròn thay vì nhọn
  s.moveTo(0, -0.46);
  s.bezierCurveTo(-0.12, -0.36, -0.56, -0.1, -0.56, 0.17);
  s.bezierCurveTo(-0.56, 0.42, -0.38, 0.56, -0.22, 0.56);
  s.bezierCurveTo(-0.1, 0.56, -0.02, 0.49, 0, 0.4);
  s.bezierCurveTo(0.02, 0.49, 0.1, 0.56, 0.22, 0.56);
  s.bezierCurveTo(0.38, 0.56, 0.56, 0.42, 0.56, 0.17);
  s.bezierCurveTo(0.56, -0.1, 0.12, -0.36, 0, -0.46);
  // Mỏng nhưng vát tròn dày để căng phồng như gối bông
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.01, bevelEnabled: true, bevelThickness: 0.13, bevelSize: 0.09, bevelSegments: 14, curveSegments: 40 });
  g.center();
  g.computeVertexNormals();
  return g;
}

function shadowTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const x = c.getContext('2d')!;
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(90,30,45,.5)');
  g.addColorStop(1, 'rgba(90,30,45,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

export function createStorm3D(canvas: HTMLCanvasElement) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  scene.environment = pmrem.fromScene(room, 0.04).texture;
  room.dispose?.();
  scene.add(new THREE.AmbientLight(0xffffff, 0.55));
  const key = new THREE.DirectionalLight(0xffffff, 0.9);
  key.position.set(-0.6, 0.9, 1.4);
  scene.add(key);
  const camera = new THREE.PerspectiveCamera(30, 1, 10, 10000);

  // Tấm thiệp: hộp mỏng, mặt trước ảnh, mặt sau 囍, cạnh màu giấy
  const loader = new THREE.TextureLoader();
  const tex = new Map<string, THREE.Texture>();
  const getTex = (src: string) => {
    const key = src.split('#')[0];
    let t = tex.get(key);
    if (!t) {
      t = loader.load(key);
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 8;
      tex.set(key, t);
    }
    return t;
  };
  const paper = { roughness: 0.8, metalness: 0, clearcoat: 0.12, clearcoatRoughness: 0.5, envMapIntensity: 0.15 };
  const edge = new THREE.MeshPhysicalMaterial({ color: '#efe6da', ...paper });
  const front = new THREE.MeshPhysicalMaterial({ ...paper });
  // Mặt sau luôn là ảnh bìa mẫu
  const back = new THREE.MeshPhysicalMaterial({ ...paper });
  const card = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 0.014), [edge, edge, edge, edge, front, back]);
  // Ảnh bìa mẫu phủ lên mặt trước, hiện dần
  const overMat = new THREE.MeshPhysicalMaterial({ ...paper, transparent: true, opacity: 0, depthWrite: false });
  const over = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), overMat);
  over.position.z = 0.0075;
  card.add(over);
  const group = new THREE.Group();
  group.add(card);
  scene.add(group);

  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.MeshBasicMaterial({ map: shadowTexture(), transparent: true, depthWrite: false }),
  );
  shadow.renderOrder = -1;
  scene.add(shadow);

  // Tim bóng như kẹo và vài chữ 囍
  const hg = heartGeometry();
  const hMat = new THREE.MeshPhysicalMaterial({ color: HEART, roughness: 0.38, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.06, sheen: 0.6, sheenColor: new THREE.Color('#ffd3dd'), envMapIntensity: 0.55, transparent: true });
  const bits = Array.from({ length: N }, (_, i) => {
    const mesh = new THREE.Mesh(hg, hMat.clone());
    scene.add(mesh);
    return {
      mesh,
      a: rand(i + 1) * Math.PI * 2,
      ph: i / N + rand(i + 40) * 0.03,
      spin: (rand(i + 80) < 0.5 ? -1 : 1) * (1.5 + rand(i + 90) * 1.5) * Math.PI,
      tilt: (rand(i + 100) - 0.5) * 1.6,
      size: 0.7 + rand(i + 120) * 0.7,
      dz: (rand(i + 200) - 0.25) * 1.2,
    };
  });

  // Ảnh polaroid: khung giấy ngà hai mặt, ảnh chỉ ở mặt trước nên lúc lật thấy lưng giấy trơn
  const frameG = new THREE.PlaneGeometry(1, 1.2);
  const photoG = new THREE.PlaneGeometry(PH_W, PH_H);
  const shots = Array.from({ length: P }, (_, i) => {
    const frameM = new THREE.MeshStandardMaterial({ color: '#fbf6ec', roughness: 0.85, metalness: 0, side: THREE.DoubleSide, transparent: true, envMapIntensity: 0.3 });
    const photoM = new THREE.MeshBasicMaterial({ transparent: true, toneMapped: false });
    const frame = new THREE.Mesh(frameG, frameM);
    const photo = new THREE.Mesh(photoG, photoM);
    photo.position.set(0, 0.6 - 0.04 - PH_H / 2, 0.002);
    const g = new THREE.Group();
    g.add(frame, photo);
    g.visible = false;
    scene.add(g);
    return {
      g,
      frameM,
      photoM,
      jit: (rand(i + 300) - 0.5) * 0.4,
      tilt: (rand(i + 320) - 0.5) * 0.5,
      size: 0.85 + rand(i + 340) * 0.35,
      dz: 0.25 + rand(i + 360) * 0.6,
      sway: 1.5 + rand(i + 380) * 1.5,
    };
  });
  /** Cắt ảnh polaroid kiểu cover, lệch lên trên để giữ khuôn mặt */
  const fitPhoto = (t: THREE.Texture) => {
    const img = t.image as { width?: number; height?: number } | undefined;
    if (!img?.width || !img.height) return false;
    const ia = img.width / img.height;
    const ba = PH_W / PH_H;
    if (ia < ba) {
      t.repeat.set(1, ia / ba);
      t.offset.set(0, (1 - t.repeat.y) * 0.72);
    } else {
      t.repeat.set(ba / ia, 1);
      t.offset.set((1 - t.repeat.x) / 2, 0);
    }
    return true;
  };

  let vw = 0;
  let vh = 0;
  const resize = () => {
    vw = window.innerWidth;
    vh = window.innerHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, vw < 820 ? 1.75 : 2));
    renderer.setSize(vw, vh);
    const D = clamp(1500 * Math.min(vw / 1440, vh / 900), 1000, 2200);
    camera.position.set(0, 0, D);
    camera.fov = (2 * Math.atan(vh / 2 / D) * 180) / Math.PI;
    camera.aspect = vw / vh;
    camera.far = D * 4;
    camera.updateProjectionMatrix();
  };
  resize();

  /** Cắt ảnh giống object-fit: cover; object-position: top. */
  const fit = (t: THREE.Texture, boxAspect: number) => {
    if (IMG_ASPECT < boxAspect) {
      t.repeat.set(1, IMG_ASPECT / boxAspect);
      t.offset.set(0, 1 - t.repeat.y);
    } else {
      t.repeat.set(boxAspect / IMG_ASPECT, 1);
      t.offset.set((1 - t.repeat.x) / 2, 0);
    }
  };

  const render = (st: StormState) => {
    if (window.innerWidth !== vw || window.innerHeight !== vh) resize();
    canvas.style.visibility = 'visible';
    const fromT = getTex(st.from);
    const toT = getTex(st.to);
    if (front.map !== fromT) {
      front.map = fromT;
      front.needsUpdate = true;
    }
    if (back.map !== toT) {
      back.map = toT;
      back.needsUpdate = true;
    }
    if (overMat.map !== toT) {
      overMat.map = toT;
      overMat.needsUpdate = true;
    }
    const aspect = st.w / st.h;
    fit(fromT, aspect);
    fit(toT, aspect);
    overMat.opacity = st.toOpacity;

    group.position.set(st.x - vw / 2, vh / 2 - st.y, 0);
    card.scale.set(st.w, st.h, st.w);
    group.rotation.set(0, (st.ry * Math.PI) / 180, (-st.rz * Math.PI) / 180, 'ZYX');
    shadow.position.set(st.x - vw / 2 + 6, vh / 2 - st.y - st.h * 0.05, -0.32 * st.h);
    shadow.rotation.z = (-st.rz * Math.PI) / 180;
    shadow.scale.set(st.w * 1.35 * Math.max(0.3, Math.abs(Math.cos((st.ry * Math.PI) / 180))), st.h * 1.08, 1);

    // Tim toả ra một đợt, bay cả về phía người xem
    const R = 0.55 * Math.hypot(vw, vh);
    const unit = 0.09 * Math.min(vw, vh);
    for (const b of bits) {
      const t = clamp((st.q - 0.45 * b.ph) / 0.55);
      const m = b.mesh;
      if (st.q <= 0 || st.q >= 1 || t <= 0 || t >= 1) {
        m.visible = false;
        continue;
      }
      m.visible = true;
      const r = (0.06 + t ** 1.5 * 0.95) * R;
      const sc = (0.25 + 1.5 * t) * b.size * unit;
      m.position.set(st.x - vw / 2 + Math.cos(b.a) * r, vh / 2 - st.y - Math.sin(b.a) * r * 0.8, b.dz * t * unit * 5);
      m.scale.setScalar(sc);
      // Lắc lư quanh trục dọc thay vì lật hẳn, để luôn nhìn ra hình trái tim
      m.rotation.set(b.tilt * 0.2, Math.sin(t * b.spin) * 0.45, b.tilt * 0.4 + Math.sin(t * b.spin * 0.5) * 0.25);
      (m.material as THREE.Material).opacity = Math.sin(Math.PI * t) * clamp(5 * st.q) * clamp(6 * (1 - st.q)) * 1.4;
    }
    // Ảnh kỷ niệm: toả ra chậm hơn tim, lật từ lưng giấy sang mặt ảnh rồi lơ lửng trước khi tan
    const list = st.photos ?? [];
    const n = Math.min(P, list.length);
    shots.forEach((p, i) => {
      const src = list[i] ?? '';
      // Chia đều quanh thiệp theo số ảnh thật, lệch chút cho tự nhiên; mỗi ảnh một lần, không lặp
      const a = ((i + 0.5) / n) * Math.PI * 2 + 0.35 + p.jit;
      const t = clamp((st.q - (0.5 * (i + 0.3)) / Math.max(n, 1)) / 0.62);
      if (!src || i >= n || st.q <= 0 || st.q >= 1 || t <= 0 || t >= 1) {
        p.g.visible = false;
        return;
      }
      const pt = getTex(src);
      if (p.photoM.map !== pt) {
        p.photoM.map = pt;
        p.photoM.needsUpdate = true;
      }
      p.g.visible = fitPhoto(pt);
      const out = 1 - (1 - t) ** 2.4;
      // Bay theo hình elip của màn hình: màn dọc thì toả lên xuống nhiều hơn, không văng ngay ra hai mép
      const r = 0.06 + out * 0.95;
      const w = (0.35 + 0.65 * out) * p.size * clamp(0.32 * Math.min(vw, vh), 110, 190);
      p.g.position.set(st.x - vw / 2 + Math.cos(a) * r * vw * 0.5, vh / 2 - st.y - Math.sin(a) * r * vh * 0.46, p.dz * out * unit * 4);
      p.g.scale.setScalar(w);
      const flip = (1 - clamp(t * 3)) * Math.PI * 0.95;
      p.g.rotation.set(Math.sin(t * p.sway) * 0.12, flip + Math.sin(t * p.sway * 1.3) * 0.18, p.tilt + Math.sin(t * p.sway) * 0.08);
      const o = clamp(t * 8) * clamp((1 - t) * 3.5) * clamp(5 * st.q) * clamp(6 * (1 - st.q));
      p.frameM.opacity = o;
      p.photoM.opacity = o;
    });
    renderer.render(scene, camera);
  };

  const hide = () => {
    canvas.style.visibility = 'hidden';
  };

  const dispose = () => {
    renderer.dispose();
    pmrem.dispose();
    tex.forEach((t) => t.dispose());
    hg.dispose();
    frameG.dispose();
    photoG.dispose();
  };

  return { render, hide, dispose };
}
