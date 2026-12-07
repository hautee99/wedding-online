'use client';

import { useEffect, useRef } from 'react';
import type { Featured } from './FeaturedArc';
import { clamp, reducedMotion } from './motion';
import s from './home.module.css';

const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

/**
 * Một tấm thiệp đi xuyên hai phần: khi cuộn, thẻ giữa của vòng cung bay xuống và nằm gọn vào màn hình
 * điện thoại ở phần "Khách mở thiệp sẽ thấy". Chỉ là lớp hình ảnh, không nhận chuột hay bàn phím.
 */
export default function Traveller({ f, travel }: { f: Featured; travel: { current: { p: number } } }) {
  const el = useRef<HTMLDivElement>(null);
  const named = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const box = el.current!;
    if (reducedMotion()) {
      travel.current.p = -1;
      return;
    }
    let raf = 0;
    const frame = () => {
      raf = requestAnimationFrame(frame);
      const sec = document.getElementById('ben-trong');
      const phone = sec?.querySelector<HTMLElement>('[data-phone]');
      const hero = document.getElementById('noi-bat');
      if (!sec || !phone || !hero) return;
      const vh = window.innerHeight;
      const top = sec.getBoundingClientRect().top;
      const p = clamp(1 - top / vh);
      travel.current.p = p;

      if (p <= 0 || p >= 1) {
        box.style.visibility = 'hidden';
        phone.style.setProperty('--bez', '1');
        phone.style.setProperty('--scr', '1');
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
      travel.current.p = 0;
    };
  }, [travel]);

  return (
    <div ref={el} className={s.traveller} aria-hidden="true">
      <img src={f.img} alt="" width={750} height={1624} />
      <img ref={named} src={f.named} alt="" width={750} height={1624} style={{ opacity: 0 }} />
    </div>
  );
}
