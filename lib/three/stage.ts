import { PerspectiveCamera, Scene, WebGLRenderer } from 'three';

export const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

export interface Stage {
  scene: Scene;
  camera: PerspectiveCamera;
  canvas: HTMLCanvasElement;
  renderer: WebGLRenderer;
  destroy(): void;
}

interface StageOptions {
  fov?: number;
  z?: number;
  maxDpr?: number;
  tick(dt: number, time: number): void;
  onResize?(w: number, h: number): void;
  onDestroy?(): void;
}

/**
 * Một cảnh WebGL gắn vào `host`: chỉ vẽ khi đang thấy, tự dọn GPU khi huỷ.
 * Trả về null nếu không có WebGL hoặc khách bật giảm chuyển động.
 */
export function createStage(host: HTMLElement, opts: StageOptions): Stage | null {
  if (motionQuery.matches) return null;
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
  } catch {
    return null;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, opts.maxDpr ?? 1.75));
  host.appendChild(canvas);

  const scene = new Scene();
  const camera = new PerspectiveCamera(opts.fov ?? 35, 1, 0.1, 60);
  camera.position.z = opts.z ?? 6;

  let frame = 0;
  let last = 0;
  let time = 0;
  let dead = false;
  function loop(now: number) {
    frame = requestAnimationFrame(loop);
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    time += dt;
    opts.tick(dt, time);
    if (!dead) renderer.render(scene, camera);
  }
  function resize() {
    const w = host.clientWidth;
    const h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    opts.onResize?.(w, h);
  }
  const io = new IntersectionObserver((entries) => {
    cancelAnimationFrame(frame);
    if (dead || !entries[entries.length - 1].isIntersecting) return;
    last = performance.now();
    frame = requestAnimationFrame(loop);
  });
  const ro = new ResizeObserver(resize);

  function destroy() {
    if (dead) return;
    dead = true;
    cancelAnimationFrame(frame);
    io.disconnect();
    ro.disconnect();
    motionQuery.removeEventListener('change', destroy);
    canvas.removeEventListener('webglcontextlost', destroy);
    scene.traverse((obj) => {
      const o = obj as any;
      o.geometry?.dispose();
      const mats = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
      for (const m of mats) {
        m.map?.dispose();
        m.bumpMap?.dispose();
        m.dispose();
      }
      if (o.isInstancedMesh) o.dispose();
    });
    renderer.dispose();
    renderer.forceContextLoss();
    canvas.remove();
    opts.onDestroy?.();
  }
  motionQuery.addEventListener('change', destroy);
  canvas.addEventListener('webglcontextlost', destroy);
  resize();
  // Chờ cảnh dựng xong mới bắt đầu vẽ
  queueMicrotask(() => {
    if (dead) return;
    resize();
    io.observe(host);
    ro.observe(host);
  });
  return { scene, camera, canvas, renderer, destroy };
}

/** Dựng cảnh khi cuộn tới gần, huỷ khi đi xa để không giữ nhiều WebGL context. */
export function mountNear<T extends { destroy(): void }>(host: HTMLElement, make: () => T | null): { current: T | null } {
  const ref: { current: T | null } = { current: null };
  new IntersectionObserver((entries) => {
    if (entries[entries.length - 1].isIntersecting) ref.current ??= make();
    else {
      ref.current?.destroy();
      ref.current = null;
    }
  }, { rootMargin: '600px' }).observe(host);
  return ref;
}

export function cssToken(name: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

export const rnd = (a: number, b: number) => a + Math.random() * (b - a);

/** Các điểm ngẫu nhiên nằm trong nét vẽ trên canvas 2D (toạ độ pixel). */
export function samplePixels(ctx: CanvasRenderingContext2D, max: number): [number, number][] {
  const { width, height } = ctx.canvas;
  const data = ctx.getImageData(0, 0, width, height).data;
  const all: [number, number][] = [];
  for (let y = 0; y < height; y += 2) {
    for (let x = 0; x < width; x += 2) if (data[(y * width + x) * 4 + 3] > 120) all.push([x, y]);
  }
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [all[i], all[j]] = [all[j], all[i]];
  }
  return all.slice(0, max);
}
