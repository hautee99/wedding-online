'use client';

import { useEffect, useRef, useState } from 'react';
import type { HomeTemplate } from '@/lib/homeTemplates';
import { bezier, clamp, reducedMotion } from './motion';
import s from './home.module.css';

export interface Featured {
  t: HomeTemplate;
  color: string;
  /** Ảnh hiện trên vòng thiệp (mặc định là ảnh bìa). */
  img: string;
  /** Ảnh bìa có tên khách thật, dùng ở phần "Khách mở thiệp sẽ thấy". */
  named: string;
  /** Ảnh chụp chính mẫu này cho ba bước sau trong điện thoại: ảnh cưới, giờ lễ, xác nhận (hoặc mã QR). */
  steps: [string, string, string];
  /** Mẫu không có phần xác nhận tham dự, bước cuối là mã QR mừng cưới. */
  qr: boolean;
}

/** Vị trí theo độ lệch |k| khỏi giữa: dx (theo bề rộng thiệp giữa), dy (theo chiều cao), tỉ lệ, nghiêng z, xoay y. */
const SLOTS = [
  [0, 0, 1, 0, 0],
  [1.02, 0.05, 0.78, 4, 16],
  [1.86, 0.1, 0.7, 8, 26],
  [2.62, 0.18, 0.64, 12, 34],
  [3.3, 0.27, 0.6, 15, 40],
];
const ASPECT = 750 / 1624;
const AUTO_MS = 3200;
const glide = bezier(0.25, 0.75, 0.2, 1);
const entrance = bezier(0.16, 1, 0.3, 1);

function slotAt(a: number) {
  const i = Math.min(3, Math.floor(Math.min(a, 4)));
  const f = Math.min(a, 4) - i;
  return SLOTS[i].map((v, n) => v + (SLOTS[i + 1][n] - v) * f);
}

export default function FeaturedArc({ items, onPick, onView, travel }: { items: Featured[]; onPick(i: number): void; onView(t: HomeTemplate, from: HTMLElement): void; travel: { current: { p: number } } }) {
  const N = items.length;
  const sec = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const revealEl = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLDivElement | null)[]>([]);
  const [idx, setIdx] = useState(0);
  const [auto, setAuto] = useState(true);
  const autoRef = useRef(true);
  const api = useRef<{ go(d: number): void; view(from: HTMLElement): void }>({ go() {}, view() {} });
  const cb = useRef({ onPick, onView, items });
  cb.current = { onPick, onView, items };

  useEffect(() => {
    const root = sec.current!;
    const st = stage.current!;
    const rv = revealEl.current!;
    const reduce = reducedMotion();
    if (reduce) {
      autoRef.current = false;
      setAuto(false);
    }

    let pos = reduce ? 0 : -2.6;
    let target = 0;
    let shown = 0;
    let tween: { from: number; to: number; start: number; dur: number; ease: (x: number) => number } | null = reduce
      ? null
      : { from: -2.6, to: 0, start: performance.now(), dur: 1700, ease: entrance };
    let reveal: { start: number; color: string; R: number; cx: number; cy: number } | null = null;
    let pending: ReturnType<typeof setTimeout> | null = null;
    let lastTouch = performance.now();
    let ratio = 1;
    let box = { w: 0, h: 0, W: 0, H: 0 };
    let drag: { id: number; x0: number; pos0: number; on: boolean; v: number; lx: number; lt: number } | null = null;

    root.style.setProperty('--flav', cb.current.items[0].color);
    let centre = 0;

    const measure = () => {
      const w = st.clientWidth;
      const h = st.clientHeight;
      const H = Math.min(h * 0.92, (w / (w < 820 ? 1.6 : 2.6)) / ASPECT);
      box = { w, h, W: H * ASPECT, H };
      st.style.setProperty('--cw', `${box.W}px`);
      st.style.setProperty('--ch', `${box.H}px`);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(st);
    const io = new IntersectionObserver(([e]) => (ratio = e.intersectionRatio), { threshold: [0, 0.5, 0.6, 1] });
    io.observe(root);

    const wrap = (k: number) => {
      let r = ((k % N) + N) % N;
      if (r > N / 2) r -= N;
      return r;
    };

    const finishReveal = () => {
      if (!reveal) return;
      root.style.setProperty('--flav', reveal.color);
      rv.style.background = 'transparent';
      rv.style.maskImage = rv.style.webkitMaskImage = '';
      reveal = null;
    };

    /** Màu nền của mẫu mới lan ra từ sau thẻ giữa. */
    const changed = (to: number) => {
      const it = cb.current.items[to];
      finishReveal();
      if (reduce) {
        root.style.setProperty('--flav', it.color);
        return;
      }
      const r = root.getBoundingClientRect();
      const sr = st.getBoundingClientRect();
      const cx = sr.left - r.left + sr.width / 2;
      const cy = sr.top - r.top + sr.height / 2;
      const far = Math.max(Math.hypot(cx, cy), Math.hypot(r.width - cx, cy), Math.hypot(cx, r.height - cy), Math.hypot(r.width - cx, r.height - cy));
      rv.style.background = it.color;
      reveal = { start: performance.now(), color: it.color, R: far * 1.45, cx, cy };
    };

    const goTo = (t: number, dur?: number) => {
      const now = performance.now();
      lastTouch = now;
      target = t;
      const next = ((Math.round(t) % N) + N) % N;
      const d = dur ?? 650 + 160 * Math.max(0, Math.abs(t - pos) - 1);
      if (reduce) {
        pos = t;
        tween = null;
      } else tween = { from: pos, to: t, start: now, dur: d, ease: glide };
      if (next !== shown) {
        shown = next;
        if (pending) clearTimeout(pending);
        pending = setTimeout(() => changed(next), reduce ? 0 : d * 0.12);
      }
    };

    api.current = {
      go: (d) => goTo(Math.round(target) + d),
      view: (from) => cb.current.onView(cb.current.items[centre].t, from),
    };

    // Kéo, vuốt, bấm trên vòng thiệp
    const down = (e: PointerEvent) => {
      if (e.button !== 0 || drag) return;
      drag = { id: e.pointerId, x0: e.clientX, pos0: pos, on: false, v: 0, lx: e.clientX, lt: e.timeStamp };
    };
    const move = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x0;
      if (!drag.on) {
        if (Math.abs(dx) <= 6) return;
        drag.on = true;
        tween = null;
        drag.pos0 = pos;
        drag.x0 = e.clientX - Math.sign(dx) * 6;
        st.setPointerCapture(e.pointerId);
        root.classList.add(s.dragging);
      }
      const slotPx = box.W * SLOTS[1][0];
      pos = drag.pos0 - dx / slotPx;
      const dt = Math.max(1, e.timeStamp - drag.lt);
      const v = -(e.clientX - drag.lx) / slotPx / dt;
      drag.v += (v - drag.v) * 0.4;
      drag.lx = e.clientX;
      drag.lt = e.timeStamp;
      lastTouch = performance.now();
    };
    const up = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      const d = drag;
      drag = null;
      root.classList.remove(s.dragging);
      if (d.on) {
        const to = Math.round(pos + clamp(d.v * 220, -2, 2));
        goTo(to, Math.max(380, 650 * Math.min(1, Math.abs(to - pos) + 0.35)));
        return;
      }
      if (e.type === 'pointercancel') return;
      const hit = (e.target as HTMLElement).closest<HTMLElement>('[data-i]');
      if (!hit) return;
      const k = Math.round(wrap(Number(hit.dataset.i) - pos));
      if (k === 0) cb.current.onView(cb.current.items[centre].t, hit);
      else goTo(Math.round(target) + k);
    };
    st.addEventListener('pointerdown', down);
    st.addEventListener('pointermove', move);
    st.addEventListener('pointerup', up);
    st.addEventListener('pointercancel', up);

    const key = (e: KeyboardEvent) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      if (ratio < 0.5 || (e.target as HTMLElement).closest('input, textarea, select, dialog')) return;
      e.preventDefault();
      goTo(Math.round(target) + (e.key === 'ArrowRight' ? 1 : -1));
    };
    window.addEventListener('keydown', key);

    let raf = 0;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (tween) {
        const p = clamp((now - tween.start) / tween.dur);
        pos = tween.from + (tween.to - tween.from) * tween.ease(p);
        if (p >= 1) {
          pos = tween.to;
          tween = null;
        }
      }
      if (reveal) {
        const p = clamp((now - reveal.start) / 420);
        const r = reveal.R * glide(p);
        const f = Math.max(60, 0.35 * r);
        const m = `radial-gradient(circle at ${reveal.cx}px ${reveal.cy}px, #000 ${Math.max(0, r - f)}px, transparent ${r}px)`;
        rv.style.maskImage = rv.style.webkitMaskImage = m;
        if (p >= 1) finishReveal();
      }
      if (autoRef.current && !drag && !tween && travel.current.p <= 0 && ratio >= 0.6 && !document.hidden && now - lastTouch > AUTO_MS) goTo(Math.round(target) + 1);

      // Tên và số luôn khớp với thẻ đang nằm giữa, kể cả khi đang kéo
      const mid = ((Math.round(tween && !drag ? tween.to : pos) % N) + N) % N;
      if (mid !== centre) {
        centre = mid;
        setIdx(mid);
        cb.current.onPick(mid);
      }

      const { w, h, W, H } = box;
      if (!W) return;
      const cx = w / 2;
      const cy = h / 2;
      cards.current.forEach((el, i) => {
        if (!el) return;
        const k = wrap(i - pos);
        const a = Math.abs(k);
        const sg = Math.sign(k);
        const [dx, dy, sc, rz, ry] = slotAt(a);
        let op = a <= 2.9 ? 1 : clamp(1 - (a - 2.9) / 0.5);
        // Thiệp giữa đang bay xuống điện thoại: ẩn bản gốc, các thiệp khác mờ dần
        const tp = travel.current.p;
        if (tp > 0) op = i === centre ? 0 : op * (1 - clamp(1.6 * tp));
        let y = cy + dy * H;
        let z = rz * sg;
        if (!reduce) {
          const b = Math.sin((now / 4600) * Math.PI * 2 + 1.37 * i);
          y -= (0.5 * b + 0.5) * 0.02 * H;
          z += 0.4 * b;
        }
        el.style.transform = `translate3d(${cx + sg * dx * W - W / 2}px, ${y - H / 2}px, ${-a * 40}px) rotateZ(${z}deg) rotateY(${ry * sg}deg) scale(${sc})`;
        el.style.opacity = String(op);
        el.style.visibility = op <= 0.01 ? 'hidden' : 'visible';
        el.style.zIndex = String(100 - Math.round(a * 10));
      });
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      if (pending) clearTimeout(pending);
      ro.disconnect();
      io.disconnect();
      st.removeEventListener('pointerdown', down);
      st.removeEventListener('pointermove', move);
      st.removeEventListener('pointerup', up);
      st.removeEventListener('pointercancel', up);
      window.removeEventListener('keydown', key);
    };
  }, [N]);

  const cur = items[idx];
  return (
    <section id="featured" ref={sec} className={s.hero} aria-roledescription="carousel" aria-label="Mẫu thiệp nổi bật">
      <div ref={revealEl} className={s.reveal} aria-hidden="true" />
      <div className={s.rings} aria-hidden="true" />
      <div className={s.heroHead}>
        <h1 id="hero-title">Thiệp cưới online,<br /> trọn&nbsp;vẹn như thiệp trao&nbsp;tay.</h1>
        <p className={s.sub}>Chọn mẫu, xem thử, báo giá. Ưng mẫu nào thì gửi ảnh cưới và thông tin lễ cưới 2 bạn cho chúng tôi, hoặc <a href="#contact">đặt thiết kế thiệp riêng</a> theo ý hai bạn.</p>
      </div>

      <div ref={stage} className={s.arc} aria-hidden="true">
        {items.map((f, i) => (
          <div key={f.t.id} ref={(el) => { cards.current[i] = el; }} className={s.arcCard} data-i={i}>
            <img src={f.img} alt={`Mẫu thiệp cưới online ${f.t.name}`} width={750} height={1624} draggable={false} fetchPriority={i === 0 ? 'high' : undefined} loading={i < 3 || i > N - 3 ? 'eager' : 'lazy'} />
          </div>
        ))}
      </div>

      <div className={s.heroFoot}>
        <p key={idx} className={s.heroName} aria-hidden="true">
          {cur.t.name}
          <span className={s.heroKind}>{cur.t.kind}</span>
        </p>
        <p className={s.srOnly} aria-live="polite">Mẫu {idx + 1} trên {N}: {cur.t.name}, {cur.t.kind}.</p>
        <div className={s.heroActs}>
          <button type="button" className={s.round} onClick={() => api.current.go(-1)} aria-label="Mẫu trước">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
          </button>
          <button type="button" className={s.dark} onClick={(e) => api.current.view(e.currentTarget)}>Xem thử mẫu này</button>
          <button type="button" className={s.round} onClick={() => api.current.go(1)} aria-label="Mẫu tiếp theo">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
          </button>
        </div>
      </div>

      <span key={`c${idx}`} className={s.count} aria-hidden="true">{String(idx + 1).padStart(2, '0')}</span>
      <button
        type="button"
        className={s.auto}
        aria-pressed={auto}
        onClick={() => {
          autoRef.current = !auto;
          setAuto(!auto);
        }}
      >
        <span className={s.autoRing} aria-hidden="true">
          {auto ? <svg viewBox="0 0 12 12"><rect x="2.5" y="2" width="2.4" height="8" rx="1" /><rect x="7.1" y="2" width="2.4" height="8" rx="1" /></svg> : <svg viewBox="0 0 12 12"><path d="M3.5 2.2v7.6L10 6z" /></svg>}
        </span>
        Tự chuyển
      </button>
    </section>
  );
}
