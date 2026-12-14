'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import Link from 'next/link';
import s from './home.module.css';

const LINKS = [
  { id: 'guest-view', label: 'Khách thấy gì' },
  { id: 'templates', label: 'Mẫu thiệp' },
  { id: 'how-it-works', label: 'Cách làm' },
  { id: 'faq', label: 'Hỏi đáp' },
];

/** Thanh trên cùng: menu dạng viên có vệt sáng trượt theo phần đang xem; trên điện thoại menu xuống đáy màn hình. */
export default function HomeNav({ admin }: { admin: boolean }) {
  const [active, setActive] = useState(-1);
  const [scrolled, setScrolled] = useState(false);
  const pill = useRef<HTMLDivElement>(null);
  const hl = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let raf = 0;
    const read = () => {
      raf = 0;
      const line = window.innerHeight * 0.35;
      let a = -1;
      LINKS.forEach((l, i) => {
        const el = document.getElementById(l.id);
        if (el && el.getBoundingClientRect().top <= line) a = i;
      });
      setActive(a);
      setScrolled(window.scrollY > 8);
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(read);
    };
    read();
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    return () => {
      window.removeEventListener('scroll', on);
      window.removeEventListener('resize', on);
      cancelAnimationFrame(raf);
    };
  }, []);

  useLayoutEffect(() => {
    const p = pill.current;
    const h = hl.current;
    if (!p || !h) return;
    const place = () => {
      const a = p.querySelectorAll('a')[active] as HTMLElement | undefined;
      if (!a) {
        h.style.opacity = '0';
        return;
      }
      h.style.opacity = '1';
      h.style.left = `${a.offsetLeft}px`;
      h.style.width = `${a.offsetWidth}px`;
    };
    place();
    const ro = new ResizeObserver(place);
    ro.observe(p);
    return () => ro.disconnect();
  }, [active]);

  const cta = admin ? (
    <Link href="/admin" className={s.navCta}>Quản lý thiệp</Link>
  ) : (
    <Link href="/tao-thiep" className={s.navCta}>Tạo thiệp nhanh</Link>
  );

  return (
    <header className={`${s.nav} ${scrolled ? s.navSolid : ''}`}>
      <Link href="/" className={s.brand}>
        <img src="/logo.svg" alt="" width={36} height={36} className={s.brandLogo} />
        <span className={s.brandText}>
          <b>Foreverlove</b>
          <small>Thiệp cưới online</small>
        </span>
      </Link>
      <nav aria-label="Chính">
        <div ref={pill} className={s.pill}>
          <span ref={hl} className={s.hl} aria-hidden="true" />
          {LINKS.map((l, i) => (
            <a key={l.id} href={`#${l.id}`} aria-current={i === active ? 'location' : undefined}>{l.label}</a>
          ))}
        </div>
      </nav>
      {cta}
    </header>
  );
}
