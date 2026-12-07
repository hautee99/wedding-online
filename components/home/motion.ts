/** Đường cong cubic-bezier giải theo từng khung hình (giống CSS), dùng cho các chuyển động chạy bằng requestAnimationFrame. */
export function bezier(x1: number, y1: number, x2: number, y2: number) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const X = (t: number) => ((ax * t + bx) * t + cx) * t;
  const Y = (t: number) => ((ay * t + by) * t + cy) * t;
  const dX = (t: number) => (3 * ax * t + 2 * bx) * t + cx;
  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 8; i++) {
      const e = X(t) - x;
      const d = dX(t);
      if (Math.abs(e) < 1e-5 || Math.abs(d) < 1e-6) break;
      t -= e / d;
    }
    if (t < 0 || t > 1 || Math.abs(X(t) - x) > 1e-3) {
      let lo = 0, hi = 1;
      t = x;
      for (let i = 0; i < 30; i++) {
        const v = X(t);
        if (Math.abs(v - x) < 1e-5) break;
        if (v < x) lo = t;
        else hi = t;
        t = (lo + hi) / 2;
      }
    }
    return Y(t);
  };
}

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

export const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Đổi chữ mềm: trôi lên và mờ đi, đổi nội dung, rồi nổi lên từ dưới. */
export function softSwap(el: HTMLElement | null, apply: () => void, out = 220, gap = 60, inn = 380) {
  if (!el) return;
  if (reducedMotion() || !el.animate) return apply();
  el.getAnimations().forEach((a) => a.cancel());
  const a = el.animate([{ translate: '0 0', opacity: 1 }, { translate: '0 -10px', opacity: 0 }], { duration: out, easing: 'cubic-bezier(.5,0,.75,0)', fill: 'forwards' });
  a.onfinish = () =>
    setTimeout(() => {
      apply();
      el.animate([{ translate: '0 14px', opacity: 0 }, { translate: '0 0', opacity: 1 }], { duration: inn, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'forwards' });
    }, gap);
}
