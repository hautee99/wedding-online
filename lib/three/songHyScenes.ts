/** Các cảnh 3D theo chất liệu Song Hỷ: sáp 囍, ngày hạt sáng, đèn lồng, hộp quà, ảnh lụa, vòng ảnh, pháo hoa. */
import {
  AdditiveBlending, AmbientLight, BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, Color, CylinderGeometry,
  DirectionalLight, DoubleSide, ExtrudeGeometry, Group, InstancedMesh, LatheGeometry, Mesh, MeshBasicMaterial,
  MeshPhongMaterial, MeshStandardMaterial, Object3D, Path, PerspectiveCamera, PlaneGeometry, Points,
  Scene, ShaderMaterial, Shape, SRGBColorSpace, TextureLoader, TorusGeometry, Vector2, Vector3,
} from 'three';
import { CSS3DObject, CSS3DRenderer } from 'three/examples/jsm/renderers/CSS3DRenderer.js';
import { createStage, cssToken, motionQuery, rnd, samplePixels } from './stage';

const GOLD = 0xe0b066;
const WINE = () => cssToken('--color-text-tertiary');
const CREAM = () => cssToken('--color-surface-strong');

function canvas2d(w: number, h: number) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c.getContext('2d', { willReadFrequently: true })!;
}
function drawHy(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, color: string) {
  ctx.fillStyle = color;
  ctx.font = `700 ${size}px "Be Vietnam Pro", "Songti SC", "Noto Serif CJK SC", serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('囍', x, y);
}
function texture(ctx: CanvasRenderingContext2D) {
  const t = new CanvasTexture(ctx.canvas);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

// ------------------------------------------------------------ 1. Dấu sáp 囍
export interface Seal {
  /** Xoay một vòng, toả sáng rồi tan. `seconds` do GSAP đưa vào để khớp nhịp với phong bì. */
  release(seconds: number): void;
  destroy(): void;
}
export function mountSeal(host: HTMLElement): Seal | null {
  let px = 0;
  let py = 0;
  let released = false;
  let age = 0;
  let spinFrom = 0;
  let tiltFrom = 0;
  const onPointer = (e: PointerEvent) => {
    px = (e.clientX / window.innerWidth) * 2 - 1;
    py = (e.clientY / window.innerHeight) * 2 - 1;
  };
  const stage = createStage(host, {
    z: 7,
    maxDpr: 2,
    tick(dt, t) {
      if (!released) {
        seal.rotation.y += (px * 0.6 + Math.sin(t * 1.1) * 0.28 - seal.rotation.y) * Math.min(1, dt * 5);
        seal.rotation.x += (py * 0.45 + Math.cos(t * 0.9) * 0.14 - seal.rotation.x) * Math.min(1, dt * 5);
        return;
      }
      const k = Math.min(1, age / 0.8);
      const turn = k * k * (3 - 2 * k);
      const out = Math.max(0, Math.min(1, (age - 0.55) / 0.45));
      seal.rotation.x = tiltFrom * (1 - turn);
      seal.rotation.y = spinFrom * (1 - turn) + turn * Math.PI * 2;
      seal.position.y = out * out * 0.5;
      seal.scale.setScalar(1 + Math.sin(Math.min(1, age / 0.55) * Math.PI) * 0.1 + out * 0.12);
      face.opacity = 1 - out;
      face.emissive.setRGB(0.2, 0.02, 0.03).multiplyScalar(Math.sin(k * Math.PI) * 0.5);
      fx.uniforms.uAge.value = age;
      dust.uniforms.uAge.value = age;
      if (age >= 1.2) destroy();
    },
    onDestroy: () => {
      window.removeEventListener('pointermove', onPointer);
      host.classList.remove('is-ready');
    },
  });
  if (!stage) return null;
  const { scene, destroy } = stage;
  scene.add(new AmbientLight(0xffffff, 1.5));
  const key = new DirectionalLight(0xffffff, 2.6);
  key.position.set(-2, 3, 4);
  scene.add(key);

  const R = 0.6;
  const ctx = canvas2d(256, 256);
  ctx.fillStyle = WINE();
  ctx.fillRect(0, 0, 256, 256);
  drawHy(ctx, 128, 134, 118, CREAM());
  const bump = canvas2d(256, 256);
  bump.fillStyle = '#777';
  bump.fillRect(0, 0, 256, 256);
  bump.filter = 'blur(2px)';
  drawHy(bump, 128, 134, 118, '#fff');
  const face = new MeshPhongMaterial({ map: texture(ctx), bumpMap: new CanvasTexture(bump.canvas), bumpScale: 4, specular: 0x8a5a5a, shininess: 46, side: DoubleSide });
  const planarUv = (geo: BufferGeometry) => {
    const pos = geo.attributes.position;
    const uv = new Float32Array(pos.count * 2);
    for (let i = 0; i < pos.count; i++) {
      uv[i * 2] = pos.getX(i) / (R * 2) + 0.5;
      uv[i * 2 + 1] = pos.getY(i) / (R * 2) + 0.5;
    }
    geo.setAttribute('uv', new BufferAttribute(uv, 2));
  };

  // Sáp: lòng phẳng, gờ nổi, mép không đều như sáp chảy
  const edge = (a: number) => 1 + 0.035 * Math.sin(a * 3 + 1) + 0.025 * Math.sin(a * 7) + 0.015 * Math.sin(a * 11 + 2);
  const profile = [[0, 0.06], [0.66, 0.06], [0.71, 0.08], [0.76, 0.13], [0.82, 0.155], [0.89, 0.14], [0.96, 0.08], [1, 0], [0.96, -0.06], [0, -0.06]];
  const blob = new LatheGeometry(profile.map(([x, y]) => new Vector2(x * R, y)), 72);
  blob.rotateX(Math.PI / 2);
  const bp = blob.attributes.position;
  for (let i = 0; i < bp.count; i++) {
    const x = bp.getX(i);
    const y = bp.getY(i);
    const k = 1 + (edge(Math.atan2(y, x)) - 1) * Math.pow(Math.hypot(x, y) / R, 3);
    bp.setXY(i, x * k, y * k);
  }
  blob.computeVertexNormals();
  planarUv(blob);
  const seal = new Mesh(blob, face);
  scene.add(seal);

  // Quầng sáng và vòng sáng lan ra phía sau dấu sáp. Nền thư màu kem nên dùng vàng đậm, không cộng sáng.
  const fx = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uAge: { value: -1 } },
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `
      uniform float uAge; varying vec2 vUv;
      float ring(float d, float start) {
        float t = clamp((uAge - start) / .75, 0., 1.);
        float r = mix(.25, .92, 1. - pow(1. - t, 2.5));
        return step(0., uAge - start) * smoothstep(.035, 0., abs(d - r)) * (1. - t);
      }
      void main() {
        float d = length(vUv);
        float halo = smoothstep(.85, .1, d) * smoothstep(0., .35, uAge) * (1. - smoothstep(.6, 1.2, uAge));
        float a = max(ring(d, .1), ring(d, .32) * .7);
        gl_FragColor = vec4(mix(vec3(.96, .8, .5), vec3(.78, .55, .2), clamp(a, 0., 1.)), clamp(halo * .5 + a, 0., 1.));
      }`,
  });
  const halo = new Mesh(new PlaneGeometry(4.2, 4.2), fx);
  halo.position.z = -0.4;
  halo.renderOrder = -1;
  halo.visible = false;
  scene.add(halo);

  const N = 90;
  const dir = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    const a = rnd(0, 6.28);
    const d = rnd(0.5, 1.45);
    dir.set([Math.cos(a) * d, Math.sin(a) * d, Math.random()], i * 3);
  }
  const dustGeo = new BufferGeometry();
  dustGeo.setAttribute('position', new BufferAttribute(dir, 3));
  const dust = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uAge: { value: -1 }, uDpr: { value: stage.renderer.getPixelRatio() } },
    vertexShader: `
      uniform float uAge, uDpr; varying float vA;
      void main() {
        float t = clamp((uAge - .12 - position.z * .25) / .9, 0., 1.), e = 1. - pow(1. - t, 3.);
        vec3 p = vec3(position.xy * mix(.42, 1.1, e), .2);
        p.y += t * t * .35;
        vA = smoothstep(0., .1, t) * (1. - smoothstep(.5, 1., t)) * (.65 + .35 * sin(uAge * 22. + position.z * 40.));
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.);
        gl_PointSize = (2. + position.z * 4.) * uDpr;
      }`,
    fragmentShader: `
      varying float vA;
      void main() { float d = length(gl_PointCoord - .5); gl_FragColor = vec4(.8, .58, .22, vA * smoothstep(.5, .15, d)); }`,
  });
  const points = new Points(dustGeo, dust);
  points.frustumCulled = false;
  points.visible = false;
  scene.add(points);
  window.addEventListener('pointermove', onPointer, { passive: true });
  host.classList.add('is-ready');
  return {
    release(seconds) {
      age = seconds;
      if (released) return;
      released = true;
      spinFrom = seal.rotation.y;
      tiltFrom = seal.rotation.x;
      face.transparent = true;
      face.needsUpdate = true;
      halo.visible = points.visible = true;
    },
    destroy,
  };
}

// --------------------------------------------- 2. Ngày cưới bằng hạt sáng
/** Hạt bay tụ thành đúng chữ đang hiển thị trong `source`, rồi nhường lại cho chữ thật. Chạy một lần. */
export function mountDate(source: HTMLElement): void {
  if (motionQuery.matches) return;
  source.classList.add('is-forming'); // giấu chữ tới khi hạt tụ xong
  let started = false;
  const io = new IntersectionObserver((entries) => {
    if (started || !entries.some((e) => e.isIntersecting)) return;
    started = true;
    io.disconnect();
    document.fonts.ready.then(run);
  }, { threshold: 0.6 });
  io.observe(source);

  function run() {
    const padX = 60;
    const padY = 70;
    const box = source.getBoundingClientRect();
    const w = Math.round(box.width + padX * 2);
    const h = Math.round(box.height + padY * 2);
    const ctx = canvas2d(w * 2, h * 2);
    ctx.scale(2, 2);
    ctx.fillStyle = '#000';
    ctx.textBaseline = 'middle';
    source.querySelectorAll<HTMLElement>('.giant-day-num, .giant-month-text, .giant-year-text').forEach((el) => {
      const r = el.getBoundingClientRect();
      const s = getComputedStyle(el);
      ctx.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
      (ctx as any).letterSpacing = s.letterSpacing === 'normal' ? '0px' : s.letterSpacing;
      ctx.fillText(el.textContent!.trim(), r.left - box.left + padX, r.top + r.height / 2 - box.top + padY);
    });
    const pts = samplePixels(ctx, 2400);
    if (!pts.length) return source.classList.remove('is-forming');

    const host = document.createElement('div');
    host.className = 'date3d';
    host.style.cssText = `width:${w}px;height:${h}px;left:calc(50% - ${w / 2}px);top:${-padY}px`;
    source.appendChild(host);
    const D = 10;
    const stage = createStage(host, {
      fov: 40,
      z: D,
      maxDpr: 2,
      tick(_dt, t) {
        mat.uniforms.uTime.value = t;
        mat.uniforms.uForm.value = Math.min(1, t / 2.1);
        mat.uniforms.uFade.value = Math.max(0, 1 - Math.max(0, t - 2.5) / 1.1);
        if (t > 2.2) source.classList.remove('is-forming');
        if (t > 3.6) stage!.destroy();
      },
      onDestroy: () => {
        source.classList.remove('is-forming');
        host.remove();
      },
    });
    if (!stage) {
      source.classList.remove('is-forming');
      host.remove();
      return;
    }
    const unit = (2 * D * Math.tan((20 * Math.PI) / 180)) / h;
    const pos = new Float32Array(pts.length * 3);
    const from = new Float32Array(pts.length * 3);
    const seed = new Float32Array(pts.length * 2);
    pts.forEach(([x, y], i) => {
      pos.set([(x / 2 - w / 2) * unit, (h / 2 - y / 2) * unit, 0], i * 3);
      const a = rnd(0, 6.28);
      const r = Math.sqrt(Math.random());
      from.set([Math.cos(a) * r * w * unit * 0.48, Math.sin(a) * r * h * unit * 0.46, rnd(-2, 2)], i * 3);
      seed.set([Math.random(), Math.random()], i * 2);
    });
    const geo = new BufferGeometry();
    geo.setAttribute('position', new BufferAttribute(pos, 3));
    geo.setAttribute('aFrom', new BufferAttribute(from, 3));
    geo.setAttribute('aSeed', new BufferAttribute(seed, 2));
    const mat = new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 }, uForm: { value: 0 }, uFade: { value: 1 },
        uDpr: { value: stage.renderer.getPixelRatio() },
        uWine: { value: new Color().setStyle(WINE(), '') }, uGold: { value: new Color(0.72, 0.48, 0.16) },
      },
      vertexShader: `
        attribute vec3 aFrom; attribute vec2 aSeed;
        uniform float uTime, uForm, uFade, uDpr; varying float vA; varying float vGold;
        void main() {
          float k = clamp((uForm - aSeed.x * .35) / .65, 0., 1.);
          k = k * k * (3. - 2. * k);
          vec3 p = mix(aFrom, position, k);
          float swirl = (1. - k) * 2.2;
          p.xy += vec2(sin(uTime * 2. + aSeed.y * 30.), cos(uTime * 1.7 + aSeed.x * 30.)) * .28 * (1. - k);
          float s = sin(swirl), c = cos(swirl);
          p.xy = mix(p.xy, mat2(c, -s, s, c) * p.xy, 1. - k);
          vA = uFade * smoothstep(0., .25, uForm + .02) * (.75 + .25 * sin(uTime * 6. + aSeed.y * 40.));
          vGold = step(.62, aSeed.y) + (1. - k) * .6;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.);
          gl_PointSize = (1.4 + aSeed.y * 1.5) * uDpr;
        }`,
      fragmentShader: `
        uniform vec3 uWine, uGold; varying float vA; varying float vGold;
        void main() {
          float d = length(gl_PointCoord - .5);
          gl_FragColor = vec4(mix(uWine, uGold, clamp(vGold, 0., 1.)), vA * smoothstep(.5, .25, d));
        }`,
    });
    const points = new Points(geo, mat);
    points.frustumCulled = false;
    stage.scene.add(points);
  }
}

// --------------------------------------------------------- 3. Đèn lồng trời
export interface Lanterns {
  release(clientX?: number, clientY?: number): void;
  destroy(): void;
}
export function mountLanterns(host: HTMLElement): Lanterns | null {
  const MAX = 26;
  const BASE = 13;
  interface L { x: number; y: number; z: number; s: number; v: number; phase: number; extra: boolean }
  const list: L[] = [];
  let halfH = 4;
  let halfW = 3;
  const Z = 12;
  const halfAt = (half: number, z: number) => (half * (Z - z)) / Z;
  // Dồn về hai bên để không che chữ ở giữa
  const side = () => (Math.random() < 0.5 ? -1 : 1) * rnd(0.68, 1);
  const dummy = new Object3D();
  const stage = createStage(host, {
    fov: 40,
    z: Z,
    maxDpr: 1.5,
    onResize(w, h) {
      halfH = Math.tan((20 * Math.PI) / 180) * Z;
      halfW = (halfH * w) / h;
    },
    tick(dt, t) {
      for (let i = list.length - 1; i >= 0; i--) {
        const l = list[i];
        l.y += l.v * dt;
        if (l.y > halfAt(halfH, l.z) + 1.2) {
          if (l.extra) list.splice(i, 1);
          else {
            l.y = -halfAt(halfH, l.z) - 1.2;
            l.x = side() * halfAt(halfW, l.z);
          }
        }
      }
      list.forEach((l, i) => {
        dummy.position.set(l.x + Math.sin(t * 0.5 + l.phase) * 0.25, l.y, l.z);
        dummy.rotation.set(0, Math.sin(t * 0.4 + l.phase) * 0.5, Math.sin(t * 0.8 + l.phase) * 0.07);
        dummy.scale.setScalar(l.s);
        dummy.updateMatrix();
        for (const m of parts) m.setMatrixAt(i, dummy.matrix);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.setScalar(l.s * (3.1 + Math.sin(t * 2 + l.phase) * 0.18));
        dummy.updateMatrix();
        glow.setMatrixAt(i, dummy.matrix);
      });
      for (const m of [...parts, glow]) {
        m.count = list.length;
        m.instanceMatrix.needsUpdate = true;
      }
    },
  });
  if (!stage) return null;

  // Vỏ giấy đỏ sáng từ trong ra, nan dọc, chữ 囍
  const ctx = canvas2d(512, 256);
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, '#7d1420');
  g.addColorStop(0.35, '#cf2f2c');
  g.addColorStop(0.62, '#f2703c');
  g.addColorStop(1, '#a81d24');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 256);
  ctx.fillStyle = 'rgba(80, 8, 16, 0.3)';
  for (let i = 0; i < 16; i++) ctx.fillRect(i * 32, 0, 3, 256);
  for (const x of [64, 192, 320, 448]) drawHy(ctx, x, 130, 84, '#ffd98a');
  const body = new LatheGeometry(
    Array.from({ length: 15 }, (_, i) => {
      const a = -Math.PI / 2 + 0.36 + (i / 14) * (Math.PI - 0.72);
      return new Vector2(Math.cos(a) * 0.52, Math.sin(a) * 0.46);
    }),
    32,
  );
  const capTop = new CylinderGeometry(0.2, 0.2, 0.09, 20).translate(0, 0.46, 0);
  const capBottom = new CylinderGeometry(0.2, 0.2, 0.09, 20).translate(0, -0.46, 0);
  const tassel = new CylinderGeometry(0.05, 0.1, 0.42, 10).translate(0, -0.72, 0);
  const loop = new TorusGeometry(0.1, 0.02, 8, 20).translate(0, 0.6, 0);
  const gold = () => new MeshBasicMaterial({ color: 0xd9a24e });
  const parts = [
    new InstancedMesh(body, new MeshBasicMaterial({ map: texture(ctx) }), MAX),
    new InstancedMesh(capTop, gold(), MAX),
    new InstancedMesh(capBottom, gold(), MAX),
    new InstancedMesh(loop, gold(), MAX),
    new InstancedMesh(tassel, new MeshBasicMaterial({ color: 0xb8252a }), MAX),
  ];
  const gctx = canvas2d(128, 128);
  const rg = gctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  rg.addColorStop(0, 'rgba(255, 150, 70, 0.5)');
  rg.addColorStop(0.4, 'rgba(255, 110, 50, 0.16)');
  rg.addColorStop(1, 'rgba(255, 90, 40, 0)');
  gctx.fillStyle = rg;
  gctx.fillRect(0, 0, 128, 128);
  const glow = new InstancedMesh(
    new PlaneGeometry(1, 1),
    new MeshBasicMaterial({ map: texture(gctx), transparent: true, depthWrite: false, blending: AdditiveBlending }),
    MAX,
  );
  for (const m of [...parts, glow]) {
    m.frustumCulled = false;
    stage.scene.add(m);
  }
  for (let i = 0; i < BASE; i++) {
    const z = rnd(-9, 1);
    list.push({ x: side() * halfAt(halfW, z), y: rnd(-1.1, 1.1) * halfAt(halfH, z), z, s: rnd(0.75, 1.05), v: rnd(0.28, 0.55), phase: rnd(0, 6.3), extra: false });
  }
  return {
    release(clientX, clientY) {
      if (list.length >= MAX) return;
      const r = host.getBoundingClientRect();
      const z = rnd(-1, 1.5);
      const nx = clientX === undefined ? side() : ((clientX - r.left) / r.width) * 2 - 1;
      const ny = clientY === undefined ? -0.75 : 1 - ((clientY - r.top) / r.height) * 2;
      list.push({ x: nx * halfAt(halfW, z), y: ny * halfAt(halfH, z), z, s: rnd(0.8, 1), v: rnd(0.8, 1.15), phase: rnd(0, 6.3), extra: true });
    },
    destroy: stage.destroy,
  };
}

// ------------------------------------------------------------- 4. Hộp quà 3D
export interface GiftBox {
  open(done: () => void): void;
  close(): void;
  destroy(): void;
}
export function mountGift(host: HTMLElement, onDestroy?: () => void): GiftBox | null {
  let target = 0;
  let k = 0;
  let wait = 0;
  let done: (() => void) | null = null;
  interface P { pos: Vector3; v: Vector3; r: Vector3; s: Vector3; life: number }
  const coins: P[] = [];
  const COINS = 26;
  const dummy = new Object3D();
  const finish = () => {
    const cb = done;
    done = null;
    cb?.();
  };
  const stage = createStage(host, {
    fov: 32,
    z: 8.4,
    tick(dt, t) {
      k += (target - k) * Math.min(1, dt * (target ? 7 : 4));
      const shake = target ? 0 : Math.max(0, Math.sin(t * 1.6)) ** 24 * Math.sin(t * 34) * 0.05;
      box.rotation.y = -0.5 + Math.sin(t * 0.6) * 0.16;
      box.rotation.z = shake;
      box.position.y = -0.7 + Math.sin(t * 1.2) * 0.04;
      lid.position.y = 0.72 + k * 1.15;
      lid.rotation.z = -k * 0.5;
      lid.position.x = k * 0.55;
      if (done) {
        wait -= dt;
        if (wait <= 0) finish();
      }
      coins.forEach((c, i) => {
        c.life += dt;
        c.v.y -= 6.5 * dt;
        c.pos.addScaledVector(c.v, dt);
        dummy.position.copy(c.pos);
        dummy.rotation.set(c.r.x + c.s.x * c.life, c.r.y + c.s.y * c.life, c.r.z);
        dummy.scale.setScalar(c.life < 0 || c.life > 1.7 ? 0.001 : Math.min(1, c.life * 6) * Math.min(1, (1.7 - c.life) * 3));
        dummy.updateMatrix();
        coinMesh.setMatrixAt(i, dummy.matrix);
      });
      coinMesh.count = coins.length;
      coinMesh.instanceMatrix.needsUpdate = true;
    },
    onDestroy: () => {
      host.classList.remove('is-ready');
      finish();
      onDestroy?.();
    },
  });
  if (!stage) return null;
  const { scene, camera } = stage;
  camera.position.y = 2.2;
  camera.lookAt(0, 0.1, 0);
  scene.add(new AmbientLight(0xfff1e4, 1.7));
  const key = new DirectionalLight(0xfff3df, 3);
  key.position.set(-3, 5, 6);
  scene.add(key);

  // Đỏ son sáng hơn nền đỏ rượu để hộp tách khỏi nền
  const red = new MeshStandardMaterial({ color: 0xb3262f, roughness: 0.5 });
  const redLid = new MeshStandardMaterial({ color: 0xc23038, roughness: 0.48 });
  const gold = new MeshStandardMaterial({ color: GOLD, roughness: 0.36, metalness: 0.25 });
  const ctx = canvas2d(256, 256);
  ctx.fillStyle = '#b3262f';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = '#e0b066';
  ctx.lineWidth = 5;
  ctx.strokeRect(16, 16, 224, 224);
  ctx.beginPath();
  ctx.arc(128, 128, 80, 0, Math.PI * 2);
  ctx.stroke();
  drawHy(ctx, 128, 134, 108, '#f3d39a');
  const front = new MeshStandardMaterial({ map: texture(ctx), roughness: 0.5 });
  const box = new Group();
  const base = new Mesh(new BoxGeometry(2, 1.4, 2), [front, front, red, red, front, front]);
  const dark = new Mesh(new PlaneGeometry(1.84, 1.84), new MeshBasicMaterial({ color: 0x3d0b12 }));
  dark.rotation.x = -Math.PI / 2;
  dark.position.y = 0.705;
  const lid = new Group();
  lid.add(new Mesh(new BoxGeometry(2.16, 0.42, 2.16), redLid));
  lid.add(new Mesh(new BoxGeometry(0.36, 0.44, 2.18), gold), new Mesh(new BoxGeometry(2.18, 0.44, 0.36), gold));
  // Nơ: hai cánh và nút thắt
  for (const side of [-1, 1]) {
    const bow = new Mesh(new TorusGeometry(0.32, 0.1, 12, 32), gold);
    bow.scale.set(1.15, 0.72, 1.5);
    bow.position.set(side * 0.36, 0.46, 0);
    bow.rotation.z = side * 0.45;
    lid.add(bow);
  }
  const knot = new Mesh(new CylinderGeometry(0.15, 0.17, 0.26, 20), gold);
  knot.position.y = 0.34;
  lid.add(knot);
  box.add(base, dark, lid);
  scene.add(box);

  // Đồng tiền cổ lỗ vuông
  const coin = new Shape().absarc(0, 0, 0.2, 0, Math.PI * 2);
  const hole = new Path();
  hole.moveTo(-0.06, -0.06).lineTo(-0.06, 0.06).lineTo(0.06, 0.06).lineTo(0.06, -0.06).closePath();
  coin.holes.push(hole);
  const coinMesh = new InstancedMesh(
    new ExtrudeGeometry(coin, { depth: 0.03, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 1, curveSegments: 20 }),
    new MeshStandardMaterial({ color: 0xe8bd72, roughness: 0.32, metalness: 0.3 }),
    COINS,
  );
  coinMesh.frustumCulled = false;
  scene.add(coinMesh);
  host.classList.add('is-ready');
  return {
    open(cb) {
      if (done) return;
      done = cb;
      wait = 0.95;
      target = 1;
      coins.length = 0;
      for (let i = 0; i < COINS; i++) {
        const a = rnd(0, 6.28);
        coins.push({
          pos: new Vector3(rnd(-0.4, 0.4), 0, rnd(-0.4, 0.4)),
          v: new Vector3(Math.cos(a) * rnd(0.3, 1.5), rnd(3.6, 5.6), Math.sin(a) * rnd(0.2, 1.1)),
          r: new Vector3(rnd(0, 6), rnd(0, 6), rnd(0, 6)), s: new Vector3(rnd(-7, 7), rnd(-7, 7), 0), life: 0,
        });
      }
    },
    close() {
      target = 0;
    },
    destroy: stage.destroy,
  };
}

// --------------------------------------------------------------- 5. Ảnh lụa
/** Phủ canvas lên ảnh và cho gợn như lụa. Ảnh không cho CORS thì giữ nguyên ảnh thường. */
export function mountSilk(section: HTMLElement, img: HTMLImageElement): { destroy(): void } | null {
  const host = document.createElement('div');
  host.className = 'silk3d';
  let energy = 0;
  let lastY = window.scrollY;
  let alive = true;
  const onTap = (e: PointerEvent) => {
    const r = host.getBoundingClientRect();
    mat.uniforms.uTap.value.set((e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height);
    mat.uniforms.uTapAge.value = 0;
  };
  const mat = new ShaderMaterial({
    depthTest: false,
    uniforms: {
      uMap: { value: null }, uTime: { value: 0 }, uEnergy: { value: 0 }, uScale: { value: new Vector2(1, 1) },
      uTap: { value: new Vector2(0.5, 0.5) }, uTapAge: { value: 99 }, uAspect: { value: 1 },
    },
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy * 2., 0., 1.); }',
    fragmentShader: `
      uniform sampler2D uMap; uniform float uTime, uEnergy, uTapAge, uAspect; uniform vec2 uScale, uTap; varying vec2 vUv;
      float cloth(vec2 p) {
        p.x *= uAspect;
        float n = sin(p.x * 7. + p.y * 3.5 + uTime * .9) * .5 + sin(p.x * 3.2 - p.y * 8. + uTime * .65) * .35
          + sin((p.x + p.y) * 14. - uTime * 1.3) * .12;
        vec2 q = p - vec2(uTap.x * uAspect, uTap.y);
        float d = length(q), w = d - uTapAge * .55;
        return n * (.45 + uEnergy * .9) + sin(w * 46.) * exp(-w * w * 70.) * exp(-uTapAge * 1.5) * 1.1;
      }
      void main() {
        float e = .004, c = cloth(vUv);
        vec2 g = vec2(cloth(vUv + vec2(e, 0.)) - c, cloth(vUv + vec2(0., e)) - c) / e;
        vec2 uv = .5 + (vUv - .5) * uScale * .95 + g * .0016;
        uv.y += (1. - uScale.y) * .2; // giống object-position: center 30%
        float light = clamp(dot(g, vec2(-.7, .7)) * .016, -.16, .2);
        gl_FragColor = vec4(texture2D(uMap, clamp(uv, 0., 1.)).rgb * .92 * (1. + light), 1.);
      }`,
  });
  img.after(host);
  const stage = createStage(host, {
    maxDpr: 1.5,
    onResize: (w, h) => fit(w, h),
    tick(dt, t) {
      energy = Math.max(energy * Math.exp(-2.2 * dt), Math.min(1, Math.abs(window.scrollY - lastY) / 40));
      lastY = window.scrollY;
      mat.uniforms.uTime.value = t;
      mat.uniforms.uEnergy.value += (energy - mat.uniforms.uEnergy.value) * Math.min(1, dt * 5);
      mat.uniforms.uTapAge.value += dt;
    },
    onDestroy: () => {
      alive = false;
      section.removeEventListener('pointerdown', onTap);
      img.style.visibility = '';
      host.remove();
    },
  });
  if (!stage) {
    host.remove();
    return null;
  }
  function fit(w: number, h: number) {
    const tex = mat.uniforms.uMap.value;
    const a = w / h;
    const b = tex ? tex.image.width / tex.image.height : a;
    mat.uniforms.uAspect.value = a;
    mat.uniforms.uScale.value.set(Math.min(1, a / b), Math.min(1, b / a));
  }
  const prefix = 'https://assets.chungdoi.com/photo-library/design/';
  const url = img.src.startsWith(prefix) ? '/photo-library/' + img.src.slice(prefix.length) : img.src;
  new TextureLoader().load(
    url,
    (tex) => {
      if (!alive) return tex.dispose();
      (mat as any).map = tex; // để stage tự dọn
      mat.uniforms.uMap.value = tex;
      const quad = new Mesh(new PlaneGeometry(1, 1), mat);
      quad.frustumCulled = false;
      stage.scene.add(quad);
      fit(host.clientWidth, host.clientHeight);
      img.style.visibility = 'hidden';
      section.addEventListener('pointerdown', onTap);
    },
    undefined,
    () => stage.destroy(),
  );
  return stage;
}

// --------------------------------------------------------------- 6. Vòng ảnh
/** Album xếp thành vòng tròn 3D. Dùng CSS3DRenderer nên ảnh ở tên miền nào cũng hiện được. */
export function mountAlbum(wrap: HTMLElement, sources: { src: string; alt: string }[], counter: HTMLElement | null): boolean {
  const total = sources.length;
  if (motionQuery.matches || total < 2) return false;
  const host = document.createElement('div');
  host.className = 'album3d';
  host.tabIndex = 0;
  host.setAttribute('role', 'group');
  host.setAttribute('aria-roledescription', 'vòng ảnh');
  host.setAttribute('aria-label', 'Album ảnh cưới, dùng phím mũi tên trái phải để xoay');
  const view = document.createElement('div');
  view.className = 'album3d-view';
  host.appendChild(view);
  const button = (label: string, icon: string, cls: string) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'album3d-btn ' + cls;
    b.setAttribute('aria-label', label);
    b.innerHTML = `<i class="fa-solid ${icon}" aria-hidden="true"></i>`;
    return b;
  };
  const controls = document.createElement('div');
  controls.className = 'album3d-controls';
  const prev = button('Ảnh trước', 'fa-chevron-left', '');
  const pause = button('Dừng tự xoay', 'fa-pause', '');
  const next = button('Ảnh sau', 'fa-chevron-right', '');
  controls.append(prev, pause, next);
  wrap.append(host, controls);

  const scene = new Scene();
  const camera = new PerspectiveCamera(34, 1, 1, 5000);
  const renderer = new CSS3DRenderer();
  view.appendChild(renderer.domElement);
  const ring = new Group();
  scene.add(ring);
  const n = total * Math.max(1, Math.ceil(7 / total)); // ít ảnh thì lặp lại cho đủ vòng
  const W = 220;
  const H = 330;
  const R = (W * 1.14) / (2 * Math.tan(Math.PI / n));
  const step = (Math.PI * 2) / n;
  const items = Array.from({ length: n }, (_, i) => {
    const p = sources[i % total];
    const el = document.createElement('div');
    el.className = 'album3d-item';
    const im = document.createElement('img');
    im.src = p.src;
    im.alt = i < total ? p.alt : '';
    im.draggable = false;
    el.appendChild(im);
    const obj = new CSS3DObject(el);
    obj.position.set(Math.sin(i * step) * R, 0, Math.cos(i * step) * R);
    obj.rotation.y = i * step;
    ring.add(obj);
    return el;
  });

  let angle = -Math.floor(total / 2) * step;
  let target = angle;
  let shown = -1;
  let auto = true;
  let frame = 0;
  let last = 0;
  let hold = 0;
  let drag: { x: number; a: number } | null = null;
  let velocity = 0;
  const snap = (v: number) => Math.round(v / step) * step;
  function setAuto(on: boolean) {
    auto = on;
    hold = 0;
    pause.setAttribute('aria-label', on ? 'Dừng tự xoay' : 'Tự xoay ảnh');
    pause.firstElementChild!.className = 'fa-solid ' + (on ? 'fa-pause' : 'fa-play');
  }
  function go(dir: number) {
    setAuto(false);
    target = snap(target) - dir * step;
  }
  function tick(now: number) {
    frame = requestAnimationFrame(tick);
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (auto && !drag) {
      hold += dt;
      if (hold > 3.2) {
        hold = 0;
        target = snap(target) - step;
      }
    }
    angle += (target - angle) * Math.min(1, dt * (drag ? 18 : 4.5));
    ring.rotation.y = angle;
    items.forEach((el, i) => {
      const f = Math.cos(angle + i * step);
      el.style.opacity = String(f > 0 ? 0.3 + 0.7 * f * f : 0.12);
    });
    const idx = (((Math.round(-angle / step) % total) + total) % total);
    if (idx !== shown) {
      shown = idx;
      if (counter) counter.textContent = `${idx + 1} / ${total}`;
    }
    renderer.render(scene, camera);
  }
  const io = new IntersectionObserver((e) => {
    cancelAnimationFrame(frame);
    if (!e[e.length - 1].isIntersecting) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  });
  io.observe(host);
  new ResizeObserver(() => {
    const w = host.clientWidth;
    const h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.position.set(0, 46, R + (H * 1.3) / (2 * Math.tan((17 * Math.PI) / 180)));
    camera.lookAt(0, 0, R * 0.6);
    camera.updateProjectionMatrix();
  }).observe(host);

  host.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    drag = { x: e.clientX, a: target };
    velocity = 0;
    host.setPointerCapture(e.pointerId);
  });
  host.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const before = target;
    target = drag.a + (e.clientX - drag.x) * (step / 150);
    velocity = target - before;
    if (Math.abs(e.clientX - drag.x) > 6 && auto) setAuto(false);
  });
  const end = () => {
    if (!drag) return;
    drag = null;
    target = snap(target + velocity * 6);
  };
  host.addEventListener('pointerup', end);
  host.addEventListener('pointercancel', end);
  host.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') go(1);
    else if (e.key === 'ArrowLeft') go(-1);
    else return;
    e.preventDefault();
  });
  prev.addEventListener('click', () => go(-1));
  next.addEventListener('click', () => go(1));
  pause.addEventListener('click', () => setAuto(!auto));
  motionQuery.addEventListener('change', () => motionQuery.matches && setAuto(false));
  return true;
}

// -------------------------------------------------------------- 7. Pháo hoa
/** Chạy một lần khi tới cuối thiệp; quả cuối nở thành chữ 囍. */
export function mountFireworks(footer: HTMLElement): void {
  if (motionQuery.matches) return;
  const onScroll = () => {
    if (window.scrollY < 200 || footer.getBoundingClientRect().bottom > window.innerHeight + 40) return;
    window.removeEventListener('scroll', onScroll);
    run();
  };
  window.addEventListener('scroll', onScroll, { passive: true });

  function run() {
    const host = document.createElement('div');
    host.className = 'fireworks3d';
    document.body.appendChild(host);
    let w = innerWidth;
    let h = innerHeight;
    const shells: { mat: ShaderMaterial; at: number; life: number }[] = [];
    const stage = createStage(host, {
      maxDpr: 1.5,
      tick(_dt, t) {
        let alive = false;
        for (const s of shells) {
          s.mat.uniforms.uAge.value = t - s.at;
          if (t < s.at + s.life) alive = true;
        }
        if (!alive) stage!.destroy();
      },
      onDestroy: () => host.remove(),
    });
    if (!stage) {
      host.remove();
      return;
    }
    w = host.clientWidth;
    h = host.clientHeight;
    const size = Math.min(w, h * 0.75);
    const hy = canvas2d(160, 160);
    drawHy(hy, 80, 84, 140, '#fff');
    const glyph = samplePixels(hy, 620);
    const palette = [new Color(1, 0.78, 0.42), new Color(1, 0.92, 0.76), new Color(1, 0.42, 0.38)];
    const add = (x: number, y: number, radius: number, at: number, color: Color, shape?: [number, number][]) => {
      const count = shape ? shape.length : 150;
      const dir = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        if (shape) dir.set([shape[i][0] / 80 - 1, 1 - shape[i][1] / 80, Math.random()], i * 3);
        else {
          const a = rnd(0, 6.28);
          const r = Math.sqrt(1 - rnd(-1, 1) ** 2) * rnd(0.85, 1);
          dir.set([Math.cos(a) * r, Math.sin(a) * r, Math.random()], i * 3);
        }
      }
      const geo = new BufferGeometry();
      geo.setAttribute('position', new BufferAttribute(dir, 3));
      const life = shape ? 3.6 : 2.4;
      const mat = new ShaderMaterial({
        transparent: true, depthTest: false, blending: AdditiveBlending,
        uniforms: {
          uAge: { value: -1 }, uLife: { value: life }, uAt: { value: new Vector2(x * w - w / 2, h / 2 - y * h) },
          uR: { value: radius }, uHalf: { value: new Vector2(w / 2, h / 2) }, uColor: { value: color },
          uDpr: { value: stage.renderer.getPixelRatio() }, uSize: { value: shape ? 3.2 : 4 }, uFall: { value: shape ? 0.03 : 0.16 },
        },
        vertexShader: `
          uniform float uAge, uLife, uR, uDpr, uSize, uFall; uniform vec2 uAt, uHalf; varying float vA;
          void main() {
            float rise = .7, t = uAge;
            vec2 p; float a;
            if (t < rise) { // quả pháo bay lên
              float k = clamp(t / rise, 0., 1.);
              p = vec2(uAt.x, mix(-uHalf.y, uAt.y, 1. - pow(1. - k, 2.2)) - position.z * 26. * (1. - k));
              a = step(0., t) * step(position.z, .16) * .8;
            } else {
              float b = t - rise, e = 1. - exp(-b * 3.2);
              p = uAt + position.xy * uR * e; p.y -= uR * uFall * b * b;
              float end = uLife - rise;
              a = (1. - smoothstep(end * .45, end, b)) * (.7 + .3 * sin(b * 14. + position.z * 60.));
            }
            vA = a;
            gl_Position = vec4(p / uHalf, 0., 1.);
            gl_PointSize = a <= 0. ? 0. : uSize * (.6 + position.z * .7) * uDpr;
          }`,
        fragmentShader: `
          uniform vec3 uColor; varying float vA;
          void main() { float d = length(gl_PointCoord - .5); gl_FragColor = vec4(uColor, vA * smoothstep(.5, .05, d)); }`,
      });
      const pts = new Points(geo, mat);
      pts.frustumCulled = false;
      stage.scene.add(pts);
      shells.push({ mat, at, life });
    };
    // Cách nhau ≥ 0,55s để không chớp quá 3 lần mỗi giây
    add(0.28, 0.3, size * 0.26, 0.1, palette[0]);
    add(0.74, 0.22, size * 0.28, 0.7, palette[2]);
    add(0.5, 0.36, size * 0.3, 1.3, palette[1]);
    add(0.2, 0.2, size * 0.24, 1.9, palette[2]);
    add(0.8, 0.38, size * 0.26, 2.5, palette[0]);
    add(0.5, 0.3, size * 0.3, 3.4, palette[0], glyph);
  }
}
