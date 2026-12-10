'use client';

import { useEffect, useMemo, useRef } from 'react';
import type { Featured } from './FeaturedArc';
import { clamp, reducedMotion } from './motion';
import { STEP_END } from './InsideScroll';
import type { StormState } from './storm3d';
import s from './home.module.css';

/** Số ngẫu nhiên có hạt giống: mỗi lần tải trang các mảnh bay ra theo cùng một kiểu. */
const rand = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const KINDS = ['heart'] as const;
/** Màu tim: một tông hồng đào. */
const HEARTS = [['#ff9db2', '#ff5f84']];
const N = 20;

const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

/**
 * Một tấm thiệp đi xuyên ba phần: khi cuộn, thẻ giữa của vòng cung bay xuống nằm gọn vào màn hình
 * điện thoại ở phần "Khách mở thiệp sẽ thấy", rồi rời điện thoại đáp đúng vào thẻ của mẫu đó trong
 * danh sách mẫu. Chỉ là lớp hình ảnh, không nhận chuột hay bàn phím.
 */
export default function Traveller({ f, travel }: { f: Featured; travel: { current: { p: number } } }) {
  const el = useRef<HTMLDivElement>(null);
  const named = useRef<HTMLImageElement>(null);
  const base = useRef<HTMLImageElement>(null);
  const cur = useRef<HTMLImageElement>(null);
  const cover = useRef<HTMLImageElement>(null);
  const back = useRef<HTMLDivElement>(null);
  const burst = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  // Một đợt 20 mảnh (cánh hoa, tim, chữ 囍) toả ra một lần khi thiệp xoay rời điện thoại
  const bits = useMemo(
    () => Array.from({ length: N }, (_, i) => ({
      a: rand(i + 1) * Math.PI * 2,
      ph: i / N + rand(i + 40) * 0.03,
      spin: (rand(i + 80) < 0.5 ? -1 : 1) * 360,
      size: 0.7 + rand(i + 120) * 0.7,
      kind: KINDS[Math.floor(rand(i + 160) * KINDS.length)],
    })),
    [],
  );

  useEffect(() => {
    const box = el.current!;
    if (reducedMotion()) {
      travel.current.p = -1;
      return;
    }
    let raf = 0;
    let landed: HTMLElement | null = null;
    // Cảnh 3D (three.js) chỉ tải khi người xem cuộn tới phần điện thoại; lỗi WebGL thì dùng bản phẳng
    let gl: { render: (st: StormState) => void; hide: () => void; dispose: () => void } | null = null;
    let glState: 'idle' | 'loading' | 'ready' | 'failed' = 'idle';
    let alive = true;
    const loadGl = () => {
      if (glState !== 'idle' || !canvas.current) return;
      glState = 'loading';
      import('./storm3d')
        .then((m) => {
          if (!alive) return;
          gl = m.createStorm3D(canvas.current!);
          glState = 'ready';
          // Chỉ ở bản dev: cho phép gọi vẽ trực tiếp để kiểm tra khi tab chạy nền
          if (process.env.NODE_ENV !== 'production') (window as unknown as { __storm3d?: unknown }).__storm3d = gl;
        })
        .catch((err) => {
          glState = 'failed';
          console.warn('Không dựng được cảnh 3D, dùng bản phẳng', err);
        });
    };
    /** Ảnh bìa của thẻ trong danh sách: ẩn khi tấm thiệp đang bay tới để chỉ còn một bản. */
    const hold = (img: HTMLElement | null) => {
      if (landed === img) return;
      if (landed) landed.style.visibility = '';
      landed = img;
      if (img) img.style.visibility = 'hidden';
    };
    const layer = (leg: 'ab' | 'c') => {
      base.current!.style.display = leg === 'ab' ? '' : 'none';
      named.current!.style.display = leg === 'ab' ? '' : 'none';
      cur.current!.style.display = leg === 'c' ? '' : 'none';
      cover.current!.style.display = leg === 'c' ? '' : 'none';
    };
    const spray = (q: number, cx: number, cy: number) => {
      const wrap = burst.current;
      if (!wrap) return;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const R = 0.55 * Math.hypot(vw, vh);
      const unit = 0.085 * Math.min(vw, vh);
      wrap.childNodes.forEach((node, i) => {
        const el = node as HTMLElement;
        const b = bits[i];
        const t = clamp((q - 0.45 * b.ph) / 0.55);
        if (q <= 0 || q >= 1 || t <= 0 || t >= 1) {
          el.style.opacity = '0';
          return;
        }
        const r = (0.06 + t ** 1.5 * 0.95) * R;
        const sc = (0.2 + 1.7 * t) * b.size;
        el.style.opacity = String(Math.sin(Math.PI * t) * clamp(5 * q) * clamp(6 * (1 - q)));
        el.style.transform = `translate(${cx + Math.cos(b.a) * r - unit / 2}px, ${cy + Math.sin(b.a) * r * 0.8 - unit / 2}px) rotate(${b.spin * t}deg) scale(${sc})`;
      });
    };
    const frame = () => {
      raf = requestAnimationFrame(frame);
      const sec = document.getElementById('guest-view');
      const phone = sec?.querySelector<HTMLElement>('[data-phone]');
      const hero = document.getElementById('featured');
      if (!sec || !phone || !hero) return;
      const vh = window.innerHeight;
      const top = sec.getBoundingClientRect().top;
      const p = clamp(1 - top / vh);
      travel.current.p = p;
      if (p > 0.3) loadGl();

      // Chặng 3: rời điện thoại, đáp vào thẻ của mẫu trong danh sách
      const list = document.getElementById('templates');
      const lt = list ? list.getBoundingClientRect().top : Infinity;
      const dest = list?.querySelector<HTMLElement>(`img[data-cover-of="${CSS.escape(f.t.id)}"]`);
      // Đáp xong đúng lúc thẻ hiện trọn trong màn hình
      const dr0 = dest?.getBoundingClientRect();
      const run = dr0 ? Math.max(0.3 * vh, dr0.bottom - lt + 24) : 0.7 * vh;
      const p3 = clamp((vh - lt) / run);
      const scr0 = phone.querySelector<HTMLElement>('[data-screen]');
      const on = scr0?.querySelector<HTMLImageElement>('img[data-k].' + s.on);
      // Cơn mưa hoa: cuối đoạn ghim, thiệp nhấc khỏi điện thoại, xoay chậm theo cuộn, cánh hoa toả ra
      const span = sec.offsetHeight - vh;
      const q = clamp((-top - span * STEP_END) / Math.max(1, span * (1 - STEP_END)));
      sec.style.setProperty('--q', String(q));
      if (p >= 1 && q > 0 && p3 <= 0 && on && scr0) {
        const sr = on.getBoundingClientRect();
        const rad = parseFloat(getComputedStyle(scr0).borderTopLeftRadius) || 30;
        const k = 1 + 0.14 * ease(clamp(q * 3));
        const w = sr.width * k;
        const h = sr.height * k;
        const cx = sr.left + sr.width / 2;
        const cy = sr.top + sr.height / 2 - 0.04 * vh * ease(clamp(q * 3));
        layer('c');
        const src = on.getAttribute('src') || '';
        if (cur.current!.getAttribute('src') !== src) cur.current!.setAttribute('src', src);
        cover.current!.style.opacity = String(clamp((q - 0.35) / 0.4));
        const ry = 720 * q;
        back.current!.style.display = Math.cos((ry * Math.PI) / 180) < 0 ? '' : 'none';
        const r0 = rad * (1 - clamp(q * 3));
        const rz = Math.sin(q * Math.PI * 2) * 4;
        if (gl) {
          box.style.visibility = 'hidden';
          spray(0, 0, 0);
          gl.render({ x: cx, y: cy, w, h, ry, rz, q, from: src, to: f.t.cover, toOpacity: ry >= 180 ? 1 : 0, photos: f.t.photos });
          // Đổi sang ảnh bìa lúc thiệp đang quay mặt sau, nên không thấy hai ảnh chồng mờ lên nhau
        } else {
          box.style.visibility = 'visible';
          box.style.width = `${w}px`;
          box.style.height = `${h}px`;
          box.style.borderRadius = `${r0 * 0.4}px ${r0 * 0.4}px ${r0}px ${r0}px`;
          box.style.transform = `translate(${cx - w / 2}px, ${cy - h / 2}px) perspective(1400px) rotateY(${ry}deg) rotate(${rz}deg)`;
          spray(q, cx, cy);
        }
        phone.style.setProperty('--scr', '0');
        phone.style.setProperty('--bez', String(1 - clamp(q * 4)));
        hold(dest || null);
        return;
      }
      gl?.hide();
      if (p >= 1 && p3 > 0 && p3 < 1 && dest && on && scr0) {
        const sr = on.getBoundingClientRect();
        const dr = dest.getBoundingClientRect();
        // Giữ điểm xuất phát ở chỗ điện thoại vừa ghim (danh sách nằm ngay sau phần điện thoại), để thiệp không trôi lên theo
        const lift = Math.max(0, vh - lt);
        const B = { x: sr.left + sr.width / 2, y: sr.top + sr.height / 2 + lift - 0.04 * vh, w: sr.width * 1.14, h: sr.height * 1.14, rad: 0 };
        const C = { x: dr.left + dr.width / 2, y: dr.top + dr.height / 2, w: dr.width, h: dr.height, rad: 3 };
        const e = ease(p3);
        const L = (a: number, b: number) => a + (b - a) * e;
        const w = L(B.w, C.w);
        const h = L(B.h, C.h);
        layer('c');
        const src = on.getAttribute('src') || '';
        if (cur.current!.getAttribute('src') !== src) cur.current!.setAttribute('src', src);
        cover.current!.style.opacity = '1';
        box.style.visibility = 'visible';
        box.style.width = `${w}px`;
        box.style.height = `${h}px`;
        box.style.borderRadius = `${L(0, C.rad)}px ${L(0, C.rad)}px ${L(B.rad, C.rad)}px ${L(B.rad, C.rad)}px`;
        // Đã xoay xong ở cơn mưa hoa: giờ chỉ lượn nghiêng nhẹ rồi đáp vào thẻ
        back.current!.style.display = 'none';
        const cx = L(B.x, C.x);
        const cy = L(B.y, C.y);
        box.style.transform = `translate(${cx - w / 2}px, ${cy - h / 2}px) rotate(${Math.sin(p3 * Math.PI) * -6}deg)`;
        spray(0, 0, 0);
        phone.style.setProperty('--bez', '0');
        phone.style.setProperty('--scr', '0');
        hold(dest);
        return;
      }
      hold(null);
      layer('ab');
      spray(0, 0, 0);

      if (p <= 0 || p >= 1) {
        box.style.visibility = 'hidden';
        // Thiệp đã rời điện thoại (cơn mưa hoa xong hoặc đã đáp vào danh sách) thì điện thoại ẩn
        const gone = p >= 1 && q > 0 && !!dest;
        phone.style.setProperty('--bez', gone ? '0' : '1');
        phone.style.setProperty('--scr', gone ? '0' : '1');
        return;
      }
      // Điểm đầu: thẻ giữa vòng cung (kích thước thật, không tính góc nghiêng)
      const cards = hero.querySelectorAll<HTMLElement>('[data-i]');
      let card: HTMLElement | null = null;
      let best = Infinity;
      const hr = hero.getBoundingClientRect();
      cards.forEach((c) => {
        const r = c.getBoundingClientRect();
        const d = Math.abs(r.left + r.width / 2 - (hr.left + hr.width / 2));
        if (r.width && d < best && c.offsetWidth * 0.9 < r.width) {
          best = d;
          card = c;
        }
      });
      if (!card) return;
      const cr = (card as HTMLElement).getBoundingClientRect();
      const A = { x: cr.left + cr.width / 2, y: cr.top + cr.height / 2, w: (card as HTMLElement).offsetWidth, h: (card as HTMLElement).offsetHeight, rad: 12 };
      // Điểm cuối: màn hình trong điện thoại
      // Điểm cuối: vùng nội dung trang dưới thanh trạng thái (ảnh đầu tiên trong điện thoại)
      const scr = phone.querySelector<HTMLElement>('[data-screen]');
      const shot = scr?.querySelector<HTMLElement>('img[data-k="0"]');
      if (!scr || !shot) return;
      const sr = shot.getBoundingClientRect();
      const B = { x: sr.left + sr.width / 2, y: sr.top + sr.height / 2, w: sr.width, h: sr.height, rad: parseFloat(getComputedStyle(scr).borderTopLeftRadius) || 30 };

      const e = ease(p);
      const L = (a: number, b: number) => a + (b - a) * e;
      const w = L(A.w, B.w);
      const h = L(A.h, B.h);
      box.style.visibility = 'visible';
      box.style.width = `${w}px`;
      box.style.height = `${h}px`;
      box.style.borderRadius = `${L(A.rad, 0)}px ${L(A.rad, 0)}px ${L(A.rad, B.rad)}px ${L(A.rad, B.rad)}px`;
      box.style.transform = `translate(${L(A.x, B.x) - w / 2}px, ${L(A.y, B.y) - h / 2}px) rotate(${Math.sin(p * Math.PI) * -6}deg)`;
      named.current!.style.opacity = String(clamp((p - 0.6) / 0.35));
      phone.style.setProperty('--bez', String(clamp((p - 0.55) / 0.4)));
      phone.style.setProperty('--scr', String(clamp((p - 0.8) / 0.2)));
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      alive = false;
      gl?.dispose();
      hold(null);
      spray(0, 0, 0);
      travel.current.p = 0;
    };
  }, [travel, f.t.id, bits]);

  return (
    <>
    <canvas ref={canvas} className={s.storm3d} aria-hidden="true" />
    <div ref={burst} className={s.burst} aria-hidden="true" style={{ '--flav': f.color } as React.CSSProperties}>
      {bits.map((b, i) => (
        <span key={i} className={s[`b_${b.kind}`]}>
          {(
            <svg viewBox="0 0 24 22">
              <defs>
                <linearGradient id={`hg${i}`} x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor={HEARTS[0][0]} />
                  <stop offset="1" stopColor={HEARTS[0][1]} />
                </linearGradient>
              </defs>
              <path d="M12 21C5 15.6 1 11.9 1 7.2 1 3.8 3.6 1 6.9 1c2.1 0 3.9 1.1 5.1 2.8C13.2 2.1 15 1 17.1 1 20.4 1 23 3.8 23 7.2c0 4.7-4 8.4-11 13.8z" fill={`url(#hg${i})`} />
              <path d="M6.5 4.2c-1.7.3-2.8 1.7-2.9 3.4" stroke="rgb(255 255 255 / .7)" strokeWidth="1.4" fill="none" strokeLinecap="round" />
            </svg>
          )}
        </span>
      ))}
    </div>
    <div ref={el} className={s.traveller} aria-hidden="true">
      <img ref={base} src={f.img} alt="" width={750} height={1624} />
      <img ref={named} src={f.named} alt="" width={750} height={1624} style={{ opacity: 0 }} />
      <img ref={cur} alt="" width={750} height={1624} style={{ display: 'none' }} />
      <img ref={cover} src={f.t.cover} alt="" width={750} height={1624} style={{ display: 'none', opacity: 0 }} />
      {/* Mặt sau thiệp khi xoay: ảnh bìa mẫu, lật ngược để đọc đúng chiều */}
      <div ref={back} className={s.travBack} style={{ display: 'none' }}><img src={f.t.cover} alt="" width={750} height={1624} /></div>
    </div>
    </>
  );
}
